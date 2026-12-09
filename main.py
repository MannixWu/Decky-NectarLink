import asyncio
import hashlib
import json
import os
import pwd
import shutil
import signal
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

import decky

# Decky's bundled Python has no compiled-in system CA path; point urllib at the OS bundle.
if not os.environ.get("SSL_CERT_FILE"):
    for _ca in ("/etc/ssl/certs/ca-certificates.crt", "/etc/ssl/cert.pem"):
        if os.path.exists(_ca):
            os.environ["SSL_CERT_FILE"] = _ca
            break

GITHUB_REPO = "thtbee/nectarlink"
USER_AGENT = "decky-nectarlink/0.1.0"
APP_DATA_DIR = Path.home() / ".local/share/Nectarlink"
SETTINGS_FILE = APP_DATA_DIR / "desktop-settings.json"
TOKEN_FILE = APP_DATA_DIR / "api-token.json"
DEFAULT_API_PORT = 53320
RECEIVED_FALLBACK = Path.home() / "Downloads/Nectarlink"
CLIP_PID_FILE = Path("/tmp/decky-nectarlink-x11clip.pid")
SC_PID_FILE = Path("/tmp/decky-nectarlink-screencast.pid")


def _read_json(path: Path, default=None):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    os.replace(tmp, path)


class Plugin:
    async def _main(self):
        self.loop = asyncio.get_event_loop()
        self.runtime = Path(decky.DECKY_PLUGIN_RUNTIME_DIR)
        self.runtime.mkdir(parents=True, exist_ok=True)
        self.settings_path = self.runtime / "settings.json"
        self._clip_file = self.runtime / "clipboard.txt"
        self.settings = _read_json(self.settings_path, {}) or {}
        self.settings.setdefault("autostart", True)
        self.settings.setdefault("app_path", "")
        self.settings.setdefault("paused", False)
        self.settings.setdefault("host_mode", "always")
        self.settings.setdefault("lang", "auto")
        self._save_settings()

        self._pid = None
        self._external = False
        self._stopping = False
        self._install_task = None
        self._watchdog = None
        self._clip_task = None
        self._last_start_attempt = 0.0
        self._last_activity = time.monotonic()
        self._cpu_prev = None

        decky.logger.info("NectarLink plugin loaded (runtime=%s)", self.runtime)
        self._watchdog = asyncio.create_task(self._watch_loop())
        self._clip_task = asyncio.create_task(self._clip_loop())
        if (
            self.settings.get("host_mode") == "always"
            and self.settings.get("autostart")
            and not self.settings.get("paused")
        ):
            asyncio.create_task(self._ensure_started())

    async def _unload(self):
        self._stopping = True
        if self._watchdog:
            self._watchdog.cancel()
        if self._clip_task:
            self._clip_task.cancel()
        pid = self._clip_helper_pid()
        if pid:
            try:
                os.kill(pid, signal.SIGTERM)
            except Exception:
                pass
        if self._install_task:
            self._install_task.cancel()
        await asyncio.to_thread(self._stop_host_sync)

    async def _uninstall(self):
        await self._unload()

    # ---------------- settings ----------------

    def _save_settings(self):
        _write_json(self.settings_path, self.settings)

    # ---------------- app location ----------------

    def _resolve_app(self):
        """Return (executable Path, version str) or (None, '')."""
        override = (self.settings.get("app_path") or "").strip()
        candidates = []
        if override:
            candidates.append(Path(override))
        candidates.append(self.runtime / "app" / "AppRun")
        candidates.append(Path("/usr/bin/nectarlink-desktop"))
        candidates.append(Path("/usr/lib/nectarlink/nectarlink-desktop"))
        for c in candidates:
            if c.exists():
                version = ""
                verfile = c.parent / "VERSION" if c.name == "AppRun" else Path()
                if verfile and verfile.exists():
                    version = verfile.read_text(encoding="utf-8").strip()
                return c, version
        found = shutil.which("nectarlink-desktop")
        if found:
            return Path(found), ""
        return None, ""

    def _app_env(self, cmd: Path):
        env = dict(os.environ)
        env["QT_QPA_PLATFORM"] = "offscreen"
        env["QT_QUICK_BACKEND"] = "software"
        env["QT_LOGGING_RULES"] = "qt.qpa.*=false"
        env.pop("DISPLAY", None)
        # gamescope's Xwayland refuses XGetImage, so screen share must go
        # through the Wayland portal; point the host at the session bus/socket.
        env["XDG_RUNTIME_DIR"] = "/run/user/1000"
        env["DBUS_SESSION_BUS_ADDRESS"] = "unix:path=/run/user/1000/bus"
        try:
            gs = Path("/run/user/1000/gamescope-environment").read_bytes()
            for kv in gs.replace(b"\n", b"\0").split(b"\0"):
                k, _, v = kv.partition(b"=")
                if k == b"GAMESCOPE_WAYLAND_DISPLAY" and v:
                    env["WAYLAND_DISPLAY"] = v.decode()
        except OSError:
            env.pop("WAYLAND_DISPLAY", None)
        lib = cmd.parent / "lib"
        if lib.is_dir():
            plugin_dir = cmd.parent / "plugins"
            qml = cmd.parent / "qml"
            env["LD_LIBRARY_PATH"] = str(lib) + (
                ":" + env["LD_LIBRARY_PATH"] if env.get("LD_LIBRARY_PATH") else ""
            )
            if plugin_dir.is_dir():
                env["QT_PLUGIN_PATH"] = str(plugin_dir)
            if qml.is_dir():
                env["QML2_IMPORT_PATH"] = str(qml)
        return env

    def _enable_local_api(self):
        data = _read_json(SETTINGS_FILE, {}) or {}
        changed = False
        if data.get("localApiEnabled") is not True:
            data["localApiEnabled"] = True
            changed = True
        port = data.get("localApiPort")
        if not isinstance(port, int) or not (1 <= port <= 65535):
            data["localApiPort"] = DEFAULT_API_PORT
            changed = True
        if changed:
            _write_json(SETTINGS_FILE, data)
            decky.logger.info("Enabled NectarLink local API in %s", SETTINGS_FILE)

    # ---------------- host process ----------------

    def _pidfile(self) -> Path:
        return self.runtime / "host.pid"

    def _read_pid(self):
        try:
            return int(self._pidfile().read_text().strip())
        except Exception:
            return None

    @staticmethod
    def _pid_alive(pid) -> bool:
        if not pid:
            return False
        try:
            os.kill(pid, 0)
        except OSError:
            return False
        try:
            cmdline = Path(f"/proc/{pid}/cmdline").read_bytes().decode("utf-8", "replace")
        except Exception:
            return False
        return "nectarlink" in cmdline

    def _api_info(self):
        info = _read_json(TOKEN_FILE)
        if not isinstance(info, dict):
            return None
        try:
            port = int(info.get("port"))
            token = str(info.get("token") or "")
        except Exception:
            return None
        if not (1 <= port <= 65535) or not token:
            return None
        return {"port": port, "token": token}

    def _api_ok(self) -> bool:
        info = self._api_info()
        if not info:
            return False
        try:
            req = urllib.request.Request(
                f"http://127.0.0.1:{info['port']}/v1/devices",
                headers={
                    "Authorization": f"Bearer {info['token']}",
                    "User-Agent": USER_AGENT,
                },
            )
            with urllib.request.urlopen(req, timeout=3) as resp:
                return resp.status == 200
        except Exception:
            return False

    def _adopt_or_none(self):
        pid = self._read_pid()
        if self._pid_alive(pid):
            self._pid = pid
            self._external = False
            return True
        return False

    def _start_host_sync(self) -> dict:
        if self._api_ok():
            if self._pid is None and not self._adopt_or_none():
                self._external = True
            return {"ok": True, "already": True, "external": self._external}
        cmd, _ = self._resolve_app()
        if cmd is None:
            return {"ok": False, "error": "not_installed"}
        self._enable_local_api()
        log_path = self.runtime / "nectarlink.log"
        try:
            if log_path.exists() and log_path.stat().st_size > 2 * 1024 * 1024:
                log_path.unlink()
        except Exception:
            pass
        logf = open(log_path, "ab")
        try:
            proc = subprocess.Popen(
                [str(cmd)],
                cwd=str(cmd.parent),
                env=self._app_env(cmd),
                stdin=subprocess.DEVNULL,
                stdout=logf,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )
        finally:
            logf.close()
        self._pid = proc.pid
        self._external = False
        try:
            self._pidfile().write_text(str(proc.pid), encoding="utf-8")
        except Exception:
            pass
        for _ in range(40):
            time.sleep(0.5)
            if self._api_ok():
                decky.logger.info("NectarLink host is up (pid=%s)", proc.pid)
                return {"ok": True, "already": False, "external": False}
            if proc.poll() is not None:
                tail = self._log_tail(20)
                return {"ok": False, "error": f"host_exited_{proc.returncode}", "log": tail}
        return {"ok": False, "error": "api_timeout", "log": self._log_tail(20)}

    async def _ensure_started(self):
        try:
            result = await asyncio.to_thread(self._start_host_sync)
            if not result.get("ok"):
                decky.logger.warning("NectarLink host did not start: %s", result)
            await decky.emit("nl_state", await asyncio.to_thread(self._state_sync))
        except Exception as e:
            decky.logger.exception("NectarLink start failed: %s", e)

    def _stop_host_sync(self) -> dict:
        if self._api_ok() and self._pid is None and not self._adopt_or_none():
            return {"ok": True, "external": True}
        pid = self._pid or self._read_pid()
        if not self._pid_alive(pid):
            self._pid = None
            try:
                self._pidfile().unlink()
            except Exception:
                pass
            return {"ok": True, "already": True}
        try:
            os.killpg(os.getpgid(pid), signal.SIGTERM)
        except Exception:
            try:
                os.kill(pid, signal.SIGTERM)
            except Exception:
                pass
        for _ in range(20):
            if not self._pid_alive(pid):
                break
            time.sleep(0.25)
        if self._pid_alive(pid):
            try:
                os.killpg(os.getpgid(pid), signal.SIGKILL)
            except Exception:
                pass
        self._pid = None
        try:
            self._pidfile().unlink()
        except Exception:
            pass
        return {"ok": True}

    async def _watch_loop(self):
        while not self._stopping:
            await asyncio.sleep(5)
            try:
                if self.settings.get("paused"):
                    continue
                if self.settings.get("host_mode") == "ondemand":
                    if await asyncio.to_thread(self._api_ok):
                        await asyncio.to_thread(self._ensure_screencast_keepalive)
                        # Open panel polls get_state every 6s; QAM unmounts on close
                        # without notifying us, so activity staleness is the only signal.
                        if (
                            time.monotonic() - self._last_activity > 60
                            and not await asyncio.to_thread(self._host_busy)
                        ):
                            decky.logger.info("NectarLink on-demand idle, stopping host")
                            await asyncio.to_thread(self._stop_host_sync)
                    continue
                if not self.settings.get("autostart"):
                    continue
                if await asyncio.to_thread(self._api_ok):
                    await asyncio.to_thread(self._ensure_screencast_keepalive)
                    continue
                if time.monotonic() - self._last_start_attempt < 15:
                    continue
                self._last_start_attempt = time.monotonic()
                decky.logger.info("NectarLink host is down, restarting")
                await asyncio.to_thread(self._start_host_sync)
            except asyncio.CancelledError:
                raise
            except Exception as e:
                decky.logger.warning("NectarLink watchdog: %s", e)

    def _host_busy(self) -> bool:
        # Mirroring/transfers keep the host CPU busy; idle stop must wait for them.
        pid = self._pid or self._read_pid()
        if not self._pid_alive(pid):
            self._cpu_prev = None
            return False
        try:
            fields = Path(f"/proc/{pid}/stat").read_text().rsplit(")", 1)[1].split()
            ticks = int(fields[11]) + int(fields[12])
        except Exception:
            return False
        now = time.monotonic()
        prev = self._cpu_prev
        self._cpu_prev = (now, ticks)
        if not prev or now <= prev[0]:
            return False
        return (ticks - prev[1]) / 100.0 / (now - prev[0]) > 0.10

    # ---------------- API client ----------------

    def _api(self, method: str, path: str, body=None, timeout: float = 15.0, activity: bool = True):
        if activity:
            self._last_activity = time.monotonic()
        info = self._api_info()
        if not info:
            return {"ok": False, "error": "api_offline"}
        data = json.dumps(body).encode("utf-8") if body is not None else None
        headers = {
            "Authorization": f"Bearer {info['token']}",
            "User-Agent": USER_AGENT,
        }
        if data is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            f"http://127.0.0.1:{info['port']}{path}",
            data=data,
            method=method,
            headers=headers,
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8") or "{}")
        except urllib.error.HTTPError as e:
            try:
                return json.loads(e.read().decode("utf-8"))
            except Exception:
                return {"ok": False, "error": f"http_{e.code}"}
        except Exception as e:
            return {"ok": False, "error": "unreachable", "detail": str(e)}

    # ---------------- state ----------------

    def _state_sync(self):
        cmd, version = self._resolve_app()
        running = self._api_ok()
        return {
            "installed": cmd is not None,
            "running": running,
            "external": bool(running and self._external),
            "autostart": bool(self.settings.get("autostart")),
            "paused": bool(self.settings.get("paused")),
            "hostMode": self.settings.get("host_mode", "always"),
            "lang": self.settings.get("lang", "auto"),
            "version": version,
            "appPath": str(cmd) if cmd else "",
            "dataDir": str(APP_DATA_DIR),
            "logPath": str(self.runtime / "nectarlink.log"),
        }

    def _log_tail(self, lines: int = 40):
        try:
            text = (self.runtime / "nectarlink.log").read_text(encoding="utf-8", errors="replace")
            return "\n".join(text.splitlines()[-lines:])
        except Exception:
            return ""

    # ---------------- public methods ----------------

    async def get_state(self):
        self._last_activity = time.monotonic()
        return await asyncio.to_thread(self._state_sync)

    async def start_service(self):
        self.settings["paused"] = False
        self._save_settings()
        return await asyncio.to_thread(self._start_host_sync)

    async def stop_service(self):
        self.settings["paused"] = True
        self._save_settings()
        return await asyncio.to_thread(self._stop_host_sync)

    async def set_autostart(self, enabled: bool):
        self.settings["autostart"] = bool(enabled)
        if enabled:
            self.settings["paused"] = False
        self._save_settings()
        if enabled:
            asyncio.create_task(self._ensure_started())
        return {"ok": True, "autostart": self.settings["autostart"]}

    async def set_host_mode(self, mode: str):
        mode = "ondemand" if mode == "ondemand" else "always"
        self.settings["host_mode"] = mode
        self._save_settings()
        if mode == "always" and not self.settings.get("paused"):
            asyncio.create_task(self._ensure_started())
        return {"ok": True, "hostMode": mode}

    async def set_lang(self, lang: str):
        lang = lang if lang in ("auto", "zh", "en") else "auto"
        self.settings["lang"] = lang
        self._save_settings()
        return {"ok": True, "lang": lang}

    async def open_url(self, url: str):
        if not url.startswith(("http://", "https://")):
            return {"ok": False, "error": "bad_url"}

        def run():
            target = url
            if Path("/run/user/1000/gamescope-environment").exists():
                target = "steam://openurl/" + url
            try:
                subprocess.Popen(
                    ["xdg-open", target],
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    start_new_session=True,
                )
                return {"ok": True}
            except Exception as e:
                return {"ok": False, "error": str(e)}

        return await asyncio.to_thread(run)

    async def panel_opened(self):
        self._last_activity = time.monotonic()
        if self.settings.get("host_mode") == "ondemand" and not self.settings.get("paused"):
            asyncio.create_task(self._ensure_started())
        return {"ok": True}

    async def panel_closed(self):
        self._last_activity = time.monotonic()
        return {"ok": True}

    async def list_devices(self):
        return await asyncio.to_thread(self._api, "GET", "/v1/devices")

    async def send_files(self, device: str, paths):
        if not isinstance(paths, list) or not paths:
            return {"ok": False, "error": "no_files"}
        missing = [p for p in paths if not Path(p).is_file()]
        if missing:
            return {"ok": False, "error": "missing_files", "paths": missing}
        body = {"paths": paths}
        if device:
            body["device"] = device
        return await asyncio.to_thread(self._api, "POST", "/v1/send", body, 60.0)

    def _latest_screenshot(self):
        newest = None
        best = -1.0
        seen = set()
        roots = [
            Path.home() / ".local/share/Steam/userdata",
            Path.home() / ".steam/steam/userdata",
            Path.home() / ".steam/root/userdata",
        ]
        for root in roots:
            for d in root.glob("*/760/remote/*/screenshots"):
                rd = d.resolve()
                if rd in seen:
                    continue
                seen.add(rd)
                for f in d.iterdir():
                    if f.is_file() and f.suffix.lower() in (".jpg", ".jpeg", ".png"):
                        m = f.stat().st_mtime
                        if m > best:
                            best, newest = m, f
        return newest

    async def send_screenshot(self, device: str):
        shot = await asyncio.to_thread(self._latest_screenshot)
        if shot is None:
            return {"ok": False, "error": "no_screenshot"}
        result = await self.send_files(device, [str(shot)])
        result["name"] = shot.name
        return result

    async def push_clipboard(self, device: str, text: str):
        if not text:
            return {"ok": False, "error": "empty"}
        body = {"text": text}
        if device:
            body["device"] = device
        return await asyncio.to_thread(self._api, "POST", "/v1/clipboard", body, 20.0)

    async def send_local_clipboard(self, device: str):
        text = await asyncio.to_thread(self._get_system_clipboard)
        if not text:
            return {"ok": False, "error": "empty"}
        r = await asyncio.to_thread(self._api, "POST", "/v1/clipboard", {"text": text, "device": device}, 20.0)
        r["text"] = text
        return r

    def _get_system_clipboard(self) -> str:
        helper = Path(__file__).parent / "x11clip.py"
        try:
            p = subprocess.run(
                self._clip_cmd(helper, ["--read", ":0"]),
                capture_output=True, timeout=5, env=self._x11_env(),
            )
            return p.stdout.decode("utf-8", "replace")
        except Exception:
            return ""

    def _x11_env(self):
        env = dict(os.environ)
        env["DISPLAY"] = ":0"
        for auth in ("/run/pressure-vessel/Xauthority", "/home/deck/.Xauthority"):
            if Path(auth).exists():
                env["XAUTHORITY"] = auth
                break
        return env

    def _clip_cmd(self, helper: Path, args):
        cmd = ["python3", str(helper)] + args
        if os.geteuid() == 0:
            try:
                uid = os.stat("/run/user/1000").st_uid
                user = pwd.getpwuid(uid).pw_name
            except Exception:
                user = "deck"
            cmd = ["runuser", "-u", user, "--"] + cmd
        return cmd

    async def get_clipboard(self):
        return await asyncio.to_thread(self._api, "GET", "/v1/clipboard")

    async def get_received_clips(self):
        return {"ok": True, "clips": self.settings.get("receivedClips", [])}

    async def write_clipboard(self, text: str):
        if not text:
            return {"ok": False, "error": "empty"}
        wrote = await asyncio.to_thread(self._set_system_clipboard, text)
        return {"ok": wrote, "error": "" if wrote else "no_clipboard_service"}

    def _set_system_clipboard(self, text: str) -> bool:
        # The headless host is offscreen, so a deck-owned helper holds the X11
        # CLIPBOARD and serves whatever we write here. Works in game mode
        # (Xwayland) and desktop.
        try:
            tmp = self._clip_file.with_suffix(".tmp")
            tmp.write_text(text, encoding="utf-8")
            os.replace(tmp, self._clip_file)
        except Exception:
            return False
        return self._ensure_clip_helper()

    def _clip_helper_pid(self):
        try:
            pid = int(CLIP_PID_FILE.read_text())
            with open(f"/proc/{pid}/cmdline", "rb") as f:
                if b"x11clip" not in f.read():
                    return None
            os.kill(pid, 0)
            return pid
        except Exception:
            return None

    def _ensure_screencast_keepalive(self):
        # Closing the last portal ScreenCast session segfaults gamescope-xwm
        # (vulkan teardown) and restarts Steam, so hold an idle session open
        # for as long as the game-mode session lives. Never kill on unload.
        if not Path("/run/user/1000/gamescope-environment").exists():
            return
        try:
            pid = int(SC_PID_FILE.read_text())
            with open(f"/proc/{pid}/cmdline", "rb") as f:
                if b"screencast_keepalive" in f.read():
                    os.kill(pid, 0)
                    return
        except Exception:
            pass
        script = Path(__file__).parent / "screencast_keepalive.py"
        env = dict(os.environ)
        env["XDG_RUNTIME_DIR"] = "/run/user/1000"
        env["DBUS_SESSION_BUS_ADDRESS"] = "unix:path=/run/user/1000/bus"
        try:
            logf = open(self.runtime / "screencast.log", "ab")
            subprocess.Popen(
                ["python3", str(script), str(SC_PID_FILE)],
                stdout=logf, stderr=subprocess.STDOUT,
                env=env, start_new_session=True,
            )
            logf.close()
        except Exception:
            pass

    def _ensure_clip_helper(self) -> bool:
        if self._clip_helper_pid():
            return True
        helper = Path(__file__).parent / "x11clip.py"
        try:
            subprocess.Popen(
                self._clip_cmd(helper, [str(self._clip_file), ":0", str(CLIP_PID_FILE)]),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                env=self._x11_env(),
            )
        except Exception:
            return False
        for _ in range(20):
            time.sleep(0.1)
            if self._clip_helper_pid():
                return True
        return False

    async def _clip_loop(self):
        while not self._stopping:
            await asyncio.sleep(3)
            try:
                if self.settings.get("paused"):
                    continue
                r = await asyncio.to_thread(
                    self._api, "GET", "/v1/clipboard", None, 5.0, False
                )
                if not r.get("ok"):
                    continue
                hist = r.get("history") or []
                top = hist[0] if hist else None
                if not top or not top.get("incoming") or top.get("kind") != "text":
                    continue
                key = f"{top.get('id')}|{top.get('timestamp')}"
                if "lastClipKey" not in self.settings:
                    self.settings["lastClipKey"] = key
                    self._save_settings()
                    continue
                if key == self.settings.get("lastClipKey"):
                    continue
                self.settings["lastClipKey"] = key
                text = r.get("text") or top.get("preview") or ""
                if not text:
                    self._save_settings()
                    continue
                clips = self.settings.get("receivedClips", [])
                clips.insert(0, {
                    "id": top.get("id"),
                    "text": text,
                    "device": top.get("deviceName", ""),
                    "ts": top.get("timestamp", 0),
                })
                self.settings["receivedClips"] = clips[:10]
                self._save_settings()
                wrote = await asyncio.to_thread(self._set_system_clipboard, text)
                decky.logger.info("Received clipboard from %s (written=%s)", top.get("deviceName"), wrote)
                await decky.emit("nl_clip", {
                    "device": top.get("deviceName", ""),
                    "written": wrote,
                    "preview": text[:80],
                })
            except asyncio.CancelledError:
                raise
            except Exception as e:
                decky.logger.warning("NectarLink clip loop: %s", e)

    async def ring(self, device: str, on: bool = True):
        return await asyncio.to_thread(
            self._api, "POST", "/v1/ring", {"device": device, "on": bool(on)}, 20.0
        )

    async def get_timeline(self, limit: int = 20):
        return await asyncio.to_thread(self._api, "GET", f"/v1/timeline?limit={int(limit)}")

    async def open_received_folder(self):
        def run():
            folder = RECEIVED_FALLBACK
            data = self._api("GET", "/v1/timeline?limit=50")
            for item in data.get("items", []):
                target = item.get("target") or ""
                if item.get("kind") == "file" and target:
                    folder = Path(target.splitlines()[0]).parent
                    break
            try:
                folder.mkdir(parents=True, exist_ok=True)
                launcher = self.runtime / "open-folder.sh"
                launcher.write_text(
                    "#!/bin/sh\nunset LD_LIBRARY_PATH LD_PRELOAD\nexec /usr/bin/dolphin \"$@\"\n"
                )
                launcher.chmod(0o755)
                return {"ok": True, "path": str(folder), "launcher": str(launcher)}
            except Exception as e:
                return {"ok": False, "error": str(e), "path": str(folder)}

        return await asyncio.to_thread(run)

    async def open_folder_direct(self, path: str):
        def run():
            folder = Path(path)
            if not folder.is_dir():
                return {"ok": False, "error": "not_a_dir"}
            if shutil.which("dolphin"):
                cmd, env = ["dolphin", str(folder)], self._x11_env()
                # Steam runtime libstdc++ is too old for KDE libs.
                env.pop("LD_LIBRARY_PATH", None)
                env.pop("LD_PRELOAD", None)
            else:
                cmd, env = ["xdg-open", str(folder)], None
            try:
                subprocess.Popen(
                    cmd,
                    env=env,
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    start_new_session=True,
                )
                return {"ok": True, "path": str(folder)}
            except Exception as e:
                return {"ok": False, "error": str(e)}

        return await asyncio.to_thread(run)

    async def get_log(self):
        return {"ok": True, "log": await asyncio.to_thread(self._log_tail, 80)}

    async def list_dir(self, path: str = ""):
        def run():
            p = Path(path).expanduser() if path else Path.home()
            try:
                p = p.resolve()
            except Exception:
                pass
            if not p.is_dir():
                p = Path.home()
            entries = []
            try:
                for child in p.iterdir():
                    name = child.name
                    if name.startswith("."):
                        continue
                    try:
                        is_dir = child.is_dir()
                        size = 0 if is_dir else child.stat().st_size
                    except OSError:
                        continue
                    if not is_dir and not child.is_file():
                        continue
                    entries.append(
                        {"name": name, "path": str(child), "isDir": is_dir, "size": size}
                    )
            except PermissionError:
                return {"ok": False, "error": "permission_denied", "path": str(p)}
            entries.sort(key=lambda e: (not e["isDir"], e["name"].lower()))
            parent = str(p.parent) if p != p.parent else ""
            return {"ok": True, "path": str(p), "parent": parent, "entries": entries}

        return await asyncio.to_thread(run)

    async def set_app_path(self, path: str):
        p = (path or "").strip()
        if p and not Path(p).exists():
            return {"ok": False, "error": "not_found"}
        self.settings["app_path"] = p
        self._save_settings()
        return {"ok": True, "appPath": p}

    # ---------------- install / update ----------------

    async def install_app(self):
        if self._install_task and not self._install_task.done():
            return {"started": False, "error": "busy"}
        self._install_task = asyncio.create_task(self._install_task_run())
        return {"started": True}

    async def check_update(self):
        def run():
            current = self._resolve_app()[1]
            latest = self._latest_release()
            if not latest:
                return {"ok": False, "error": "release_lookup_failed"}
            return {
                "ok": True,
                "current": current,
                "latest": latest["version"],
                "updateAvailable": bool(latest["version"] and latest["version"] != current),
            }

        return await asyncio.to_thread(run)

    def _latest_release(self):
        req = urllib.request.Request(
            f"https://api.github.com/repos/{GITHUB_REPO}/releases/latest",
            headers={"User-Agent": USER_AGENT, "Accept": "application/vnd.github+json"},
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        assets = {a["name"]: a["browser_download_url"] for a in data.get("assets", [])}
        appimage = next((n for n in assets if n.endswith("-x86_64.AppImage")), None)
        if not appimage:
            return None
        return {
            "version": str(data.get("tag_name") or "").lstrip("v"),
            "appimage": appimage,
            "appimage_url": assets[appimage],
            "sums_url": assets.get("SHA256SUMS.txt"),
        }

    async def _install_task_run(self):
        stage = "lookup"
        try:
            await decky.emit("nl_install", {"phase": "lookup"})
            latest = await asyncio.to_thread(self._latest_release)
            if not latest:
                raise RuntimeError("release_lookup_failed")

            tmpdir = self.runtime / "tmp-install"
            shutil.rmtree(tmpdir, ignore_errors=True)
            tmpdir.mkdir(parents=True, exist_ok=True)
            target = tmpdir / latest["appimage"]
            stage = "download"
            await self._download(latest["appimage_url"], target)

            stage = "verify"
            await decky.emit("nl_install", {"phase": "verify"})
            if latest.get("sums_url"):
                await asyncio.to_thread(
                    self._verify_sha256, target, latest["sums_url"], latest["appimage"]
                )

            stage = "extract"
            await decky.emit("nl_install", {"phase": "extract"})
            os.chmod(target, 0o755)
            proc = await asyncio.create_subprocess_exec(
                str(target),
                "--appimage-extract",
                cwd=str(tmpdir),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
            )
            _, err = await proc.communicate()
            if proc.returncode != 0:
                raise RuntimeError(
                    "extract_failed: " + err.decode("utf-8", "replace")[-400:]
                )
            extracted = tmpdir / "squashfs-root"
            if not (extracted / "AppRun").exists():
                raise RuntimeError("extract_incomplete")

            stage = "activate"
            await decky.emit("nl_install", {"phase": "activate"})
            await asyncio.to_thread(self._stop_host_sync)
            app_dir = self.runtime / "app"
            old = self.runtime / "app.old"
            shutil.rmtree(old, ignore_errors=True)
            if app_dir.exists():
                app_dir.rename(old)
            extracted.rename(app_dir)
            shutil.rmtree(old, ignore_errors=True)
            (app_dir / "VERSION").write_text(latest["version"], encoding="utf-8")
            shutil.rmtree(tmpdir, ignore_errors=True)

            self.settings["app_path"] = ""
            self._save_settings()
            await decky.emit(
                "nl_install", {"phase": "done", "version": latest["version"]}
            )
            if self.settings.get("autostart"):
                asyncio.create_task(self._ensure_started())
        except asyncio.CancelledError:
            raise
        except Exception as e:
            decky.logger.exception("NectarLink install failed at %s", stage)
            await decky.emit("nl_install", {"phase": "error", "stage": stage, "message": str(e)})

    async def _download(self, url: str, dest: Path):
        def run():
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as f:
                total = int(resp.headers.get("Content-Length") or 0)
                read = 0
                last_emit = 0.0
                while True:
                    chunk = resp.read(1024 * 256)
                    if not chunk:
                        break
                    f.write(chunk)
                    read += len(chunk)
                    now = time.monotonic()
                    if now - last_emit > 0.4:
                        last_emit = now
                        fut = asyncio.run_coroutine_threadsafe(
                            decky.emit(
                                "nl_install",
                                {
                                    "phase": "download",
                                    "received": read,
                                    "total": total,
                                },
                            ),
                            self.loop,
                        )
                        fut.result(timeout=5)

        await asyncio.to_thread(run)

    @staticmethod
    def _verify_sha256(file: Path, sums_url: str, filename: str):
        req = urllib.request.Request(sums_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=20) as resp:
            text = resp.read().decode("utf-8", "replace")
        expected = None
        for line in text.splitlines():
            parts = line.split()
            if len(parts) == 2 and parts[1].lstrip("*") == filename:
                expected = parts[0].lower()
                break
        if not expected:
            raise RuntimeError("checksum_missing")
        h = hashlib.sha256()
        with open(file, "rb") as f:
            for chunk in iter(lambda: f.read(1024 * 1024), b""):
                h.update(chunk)
        if h.hexdigest() != expected:
            raise RuntimeError("checksum_mismatch")
