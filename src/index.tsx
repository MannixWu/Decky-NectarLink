import {
  ButtonItem,
  DialogBody,
  DialogButton,
  Dropdown,
  Focusable,
  ModalRoot,
  PanelSection,
  PanelSectionRow,
  ToggleField,
  showModal,
  staticClasses,
  useQuickAccessVisible,
} from "@decky/ui";
import {
  addEventListener,
  callable,
  definePlugin,
  removeEventListener,
  toaster,
} from "@decky/api";
import { useEffect, useReducer, useState } from "react";
import {
  FaArrowUp,
  FaBell,
  FaCamera,
  FaCheck,
  FaClipboard,
  FaFolder,
  FaFolderOpen,
  FaGithub,
  FaMobileAlt,
  FaPaperPlane,
  FaPlay,
  FaStop,
  FaSyncAlt,
} from "react-icons/fa";
import { FaBilibili } from "react-icons/fa6";
import { detectSystem, onLangChange, setLang, t, type LangChoice } from "./i18n";

const REPO_URL = "https://github.com/MannixWu/Decky-NectarLink";
const BILI_URL = "https://space.bilibili.com/129385800";

type Res = { ok: boolean; error?: string; [k: string]: any };

type State = {
  installed: boolean;
  running: boolean;
  external: boolean;
  autostart: boolean;
  paused: boolean;
  hostMode: string;
  lang: string;
  version: string;
  appPath: string;
  dataDir: string;
  logPath: string;
};

type Device = {
  id: string;
  name: string;
  platform: string;
  online: boolean;
  link: string;
  battery: { level: number; charging: boolean; fullInMinutes: number | null } | null;
  ringing: boolean;
};

type TimelineItem = {
  id: number;
  kind: string;
  direction: string;
  timestamp: number;
  title: string;
  detail: string;
  target: string;
  sizeBytes: number | null;
};

type Entry = { name: string; path: string; isDir: boolean; size: number };

type ReceivedClip = { id: string; text: string; device: string; ts: number };

type ClipEvent = { device: string; written: boolean; preview: string };

type DirListing = { ok: boolean; path?: string; parent?: string; entries?: Entry[]; error?: string };

type InstallEvent = {
  phase: string;
  received?: number;
  total?: number;
  version?: string;
  stage?: string;
  message?: string;
};

const getState = callable<[], State>("get_state");
const startService = callable<[], Res>("start_service");
const stopService = callable<[], Res>("stop_service");
const setAutostart = callable<[boolean], Res>("set_autostart");
const setHostMode = callable<[string], Res>("set_host_mode");
const setLangChoice = callable<[string], Res>("set_lang");
const openUrl = callable<[string], Res>("open_url");
const panelOpened = callable<[], Res>("panel_opened");
const panelClosed = callable<[], Res>("panel_closed");
const listDevices = callable<[], { ok: boolean; devices?: Device[]; error?: string }>("list_devices");
const sendFiles = callable<[string, string[]], Res>("send_files");
const sendLocalClipboard = callable<[string], Res>("send_local_clipboard");
const getReceivedClips = callable<[], { ok: boolean; clips?: ReceivedClip[] }>("get_received_clips");
const writeClipboard = callable<[string], Res>("write_clipboard");
const sendScreenshot = callable<[string], Res>("send_screenshot");
const ring = callable<[string, boolean], Res>("ring");
const getTimeline = callable<[number], { ok: boolean; items?: TimelineItem[] }>("get_timeline");
const installApp = callable<[], Res>("install_app");
const checkUpdate = callable<[], { ok: boolean; current?: string; latest?: string; updateAvailable?: boolean }>("check_update");
const openFolder = callable<[], Res>("open_received_folder");
const openFolderDirect = callable<[string], Res>("open_folder_direct");
const listDir = callable<[string], DirListing>("list_dir");

function fmtBytes(n?: number | null) {
  if (!n || n < 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function linkLabel(link: string) {
  switch (link) {
    case "lan":
      return t("link_lan");
    case "usb":
      return t("link_usb");
    case "usbnet":
      return t("link_usbnet");
    case "relay":
      return t("link_relay");
    case "bluetooth":
      return t("link_bluetooth");
    case "connecting":
      return t("link_connecting");
    case "offline":
      return t("link_offline");
    default:
      return link;
  }
}

function errText(r: Res): string {
  const e = r?.error || "unknown";
  const key = `err_${e}` as any;
  const translated = t(key);
  return translated === key ? e : translated;
}

function toast(title: string, body: string) {
  toaster.toast({ title, body });
}

addEventListener<[ClipEvent]>("nl_clip", (ev) => {
  toast(ev.written ? t("clip_received_written") : t("clip_received"), ev.preview || t("clip_empty"));
});

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 10,
        height: 10,
        borderRadius: "50%",
        marginRight: 8,
        background: ok ? "#59bf40" : "#8b8b8b",
      }}
    />
  );
}

function ClipModal({ clip, close }: { clip: ReceivedClip; close: () => void }) {
  return (
    <DialogBody style={{ width: 480, maxWidth: "90vw", boxSizing: "border-box", padding: 12 }}>
      <div style={{ width: "100%", boxSizing: "border-box" }}>
        <div style={{ marginBottom: 8 }}>{t("clip_from", { device: clip.device || t("device") })}</div>
        <div
          style={{
            maxHeight: "40vh",
            overflowY: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            fontSize: 13,
            background: "rgba(255,255,255,0.06)",
            borderRadius: 4,
            padding: 8,
          }}
        >
          {clip.text}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <DialogButton
            style={{ flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }}
            onClick={async () => {
              const r = await writeClipboard(clip.text);
              if (r.ok) toast(t("clip_written"), t("clip_written_body"));
              else toast(t("clip_write_failed"), t("clip_write_failed_body"));
            }}
          >
            {t("clip_write_btn")}
          </DialogButton>
          <DialogButton style={{ flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }} onClick={close}>
            {t("close")}
          </DialogButton>
        </div>
      </div>
    </DialogBody>
  );
}

function openClipModal(clip: ReceivedClip) {
  let modal: any;
  modal = showModal(
    <ModalRoot onCancel={() => modal?.Close()}>
      <ClipModal clip={clip} close={() => modal?.Close()} />
    </ModalRoot>,
  );
}

function FileBrowser({
  onSend,
  close,
}: {
  onSend: (paths: string[]) => void;
  close: () => void;
}) {
  const [path, setPath] = useState("/home/deck");
  const [parent, setParent] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  const load = async (p: string) => {
    setLoading(true);
    try {
      const r = await listDir(p);
      if (r.ok) {
        setPath(r.path || p);
        setParent(r.parent || "");
        setEntries(r.entries || []);
        setSelected({});
      } else {
        toast(t("dir_open_failed"), errText(r as Res));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(path);
  }, []);

  const count = Object.values(selected).filter(Boolean).length;

  return (
    <>
      <DialogBody style={{ width: 560, maxWidth: "92vw", boxSizing: "border-box", padding: 12 }}>
        <div style={{ width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Focusable style={{ flex: "0 0 auto" }}>
          <DialogButton style={{ width: 44, minWidth: 44, padding: "8px 0", justifyContent: "center" }} onClick={() => parent && load(parent)}>
            <FaArrowUp />
          </DialogButton>
        </Focusable>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontSize: 13,
            opacity: 0.85,
          }}
          title={path}
        >
          {path}
        </div>
      </div>
      <div style={{ maxHeight: "38vh", overflowY: "auto", boxSizing: "border-box", width: "100%", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6 }}>
        {loading && <div style={{ padding: 12, opacity: 0.7 }}>{t("loading")}</div>}
        {!loading && entries.length === 0 && <div style={{ padding: 12, opacity: 0.7 }}>{t("empty_dir")}</div>}
        {!loading &&
          entries.map((e) => {
            const isSel = !!selected[e.path];
            return (
              <Focusable
                key={e.path}
                onActivate={() => (e.isDir ? load(e.path) : setSelected((s) => ({ ...s, [e.path]: !s[e.path] })))}
                onClick={() => (e.isDir ? load(e.path) : setSelected((s) => ({ ...s, [e.path]: !s[e.path] })))}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 10px",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  background: isSel ? "rgba(89,191,64,0.18)" : "transparent",
                }}
              >
                <span style={{ width: 18, display: "inline-flex", justifyContent: "center", opacity: 0.9 }}>
                  {e.isDir ? <FaFolder /> : isSel ? <FaCheck /> : null}
                </span>
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 14 }}>
                  {e.name}
                </span>
                <span style={{ opacity: 0.65, fontSize: 12 }}>{e.isDir ? "" : fmtBytes(e.size)}</span>
              </Focusable>
            );
          })}
      </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <DialogButton
              style={{ flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }}
              disabled={count === 0}
              onClick={() => {
                const paths = Object.keys(selected).filter((k) => selected[k]);
                if (paths.length) {
                  onSend(paths);
                  close();
                }
              }}
            >
              {t("send_selected", { n: count })}
            </DialogButton>
            <DialogButton style={{ flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }} onClick={close}>{t("cancel")}</DialogButton>
          </div>
        </div>
      </DialogBody>
    </>
  );
}

function openFileBrowser(device: Device) {
  let modal: any;
  modal = showModal(
    <ModalRoot onCancel={() => modal?.Close()}>
      <FileBrowser
        close={() => modal?.Close()}
        onSend={(paths) => {
          sendFiles(device.id, paths).then((r) => {
            if (r.ok) toast(t("sent"), t("sent_files", { n: paths.length, device: device.name || t("device") }));
            else toast(t("send_failed"), errText(r));
          });
        }}
      />
    </ModalRoot>,
  );
}

async function launchPairingUI(appPath: string, refresh: () => void) {
  const SC = (window as any).SteamClient;
  const store = (window as any).appStore;
  if (!appPath) {
    toast(t("not_installed"), t("not_installed_body"));
    return;
  }
  if (!SC?.Apps || !store?.GetAppOverviewByAppID) {
    toast(t("cannot_launch"), t("no_steamclient"));
    return;
  }
  const stop = await stopService();
  if (!stop.ok) {
    toast(t("stop_failed"), errText(stop));
    return;
  }
  refresh();
  const name = t("pairing_shortcut_name");
  const appId = await SC.Apps.AddShortcut("nectarlink-pairing", "nectarlink-pairing", "", "");
  let overview: any = null;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 100));
    overview = store.GetAppOverviewByAppID(appId);
    if (overview?.display_name === name) break;
    SC.Apps.SetShortcutName(appId, name);
    SC.Apps.SetShortcutExe(appId, appPath);
    SC.Apps.SetShortcutStartDir(appId, appPath.replace(/\/[^/]+$/, ""));
    SC.Apps.SetShortcutLaunchOptions(appId, "");
  }
  if (overview?.display_name !== name) {
    SC.Apps.RemoveShortcut(appId);
    toast(t("launch_failed"), t("pairing_shortcut_timeout"));
    return;
  }
  let seenRunning = false;
  const sub = SC.GameSessions.RegisterForAppLifetimeNotifications((e: any) => {
    if (e.unAppID !== appId) return;
    if (e.bRunning) {
      seenRunning = true;
    } else if (seenRunning) {
      sub?.unregister();
      SC.Apps.RemoveShortcut(appId);
      startService().then(refresh);
      toast(t("pairing_closed"), t("pairing_closed_body"));
    }
  });
  try {
    SC.Apps.RunGame(overview.m_gameid, "", -1, 100);
  } catch (e) {
    sub?.unregister();
    SC.Apps.RemoveShortcut(appId);
    toast(t("launch_failed"), String(e));
    return;
  }
  toast(t("pairing_started"), t("pairing_started_body"));
}

async function launchFolderUI() {
  const r = await openFolder();
  if (!r.ok) {
    toast(t("folder_open_failed"), errText(r));
    return;
  }
  const SC = (window as any).SteamClient;
  const store = (window as any).appStore;
  if (!SC?.Apps || !store?.GetAppOverviewByAppID || !r.launcher) {
    const d = await openFolderDirect(r.path);
    if (!d.ok) toast(t("folder_open_failed"), errText(d));
    return;
  }
  const name = t("folder_shortcut_name");
  const appId = await SC.Apps.AddShortcut("nectarlink-folder", "nectarlink-folder", "", "");
  let overview: any = null;
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 100));
    overview = store.GetAppOverviewByAppID(appId);
    if (overview?.display_name === name) break;
    SC.Apps.SetShortcutName(appId, name);
    SC.Apps.SetShortcutExe(appId, r.launcher);
    SC.Apps.SetShortcutStartDir(appId, r.launcher.replace(/\/[^/]+$/, ""));
    SC.Apps.SetShortcutLaunchOptions(appId, `"${r.path}"`);
  }
  if (overview?.display_name !== name) {
    SC.Apps.RemoveShortcut(appId);
    toast(t("launch_failed"), t("folder_shortcut_timeout"));
    return;
  }
  let seenRunning = false;
  const sub = SC.GameSessions.RegisterForAppLifetimeNotifications((e: any) => {
    if (e.unAppID !== appId) return;
    if (e.bRunning) {
      seenRunning = true;
    } else if (seenRunning) {
      sub?.unregister();
      SC.Apps.RemoveShortcut(appId);
    }
  });
  try {
    SC.Apps.RunGame(overview.m_gameid, "", -1, 100);
  } catch (e) {
    sub?.unregister();
    SC.Apps.RemoveShortcut(appId);
    toast(t("launch_failed"), String(e));
  }
}

async function openExternal(url: string) {
  const SC = (window as any).SteamClient;
  if (SC?.URL?.ExecuteSteamURL) {
    SC.URL.ExecuteSteamURL("steam://openurl/" + url);
    return;
  }
  const r = await openUrl(url);
  if (!r.ok) toast(t("cannot_launch"), errText(r));
}

function Content() {
  const visible = useQuickAccessVisible();
  const [state, setState] = useState<State | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [clips, setClips] = useState<ReceivedClip[]>([]);
  const [installing, setInstalling] = useState<InstallEvent | null>(null);
  const [update, setUpdate] = useState<{ current: string; latest: string } | null>(null);
  const [, bumpLang] = useReducer((x: number) => x + 1, 0);

  useEffect(() => onLangChange(bumpLang), []);

  useEffect(() => {
    const choice = (state?.lang || "auto") as LangChoice;
    if (choice === "auto") detectSystem().then(setLang);
    else setLang(choice);
  }, [state?.lang]);

  const refreshState = async () => {
    try {
      setState(await getState());
    } catch {
      /* backend not ready yet */
    }
  };

  const refreshData = async () => {
    try {
      const d = await listDevices();
      if (d.ok) setDevices(d.devices || []);
      const tl = await getTimeline(20);
      if (tl.ok) setTimeline(tl.items || []);
      const c = await getReceivedClips();
      if (c.ok) setClips(c.clips || []);
    } catch {
      /* ignore */
    }
  };

  const refreshUpdate = async () => {
    try {
      const u = await checkUpdate();
      if (u.ok && u.updateAvailable && u.latest) {
        setUpdate({ current: u.current || "", latest: u.latest });
      } else {
        setUpdate(null);
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (visible) panelOpened();
    else panelClosed();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    refreshState();
    refreshData();
    const timer = setInterval(() => {
      refreshState();
      refreshData();
    }, 6000);
    return () => clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    refreshUpdate();
    const onInstall = (ev: InstallEvent) => {
      setInstalling(ev);
      if (ev.phase === "done") {
        toast(t("installed_toast"), ev.version ? t("version_body", { v: ev.version }) : "");
        setUpdate(null);
        refreshState();
        refreshUpdate();
      } else if (ev.phase === "error") {
        toast(t("install_failed"), ev.message || ev.stage || "");
      }
    };
    addEventListener<[InstallEvent]>("nl_install", onInstall);
    return () => {
      removeEventListener("nl_install", onInstall);
    };
  }, []);

  const running = !!state?.running;
  const installed = !!state?.installed;
  const installingNow =
    !!installing && ["lookup", "download", "verify", "extract", "activate"].includes(installing.phase);

  const incoming = timeline
    .filter((i) => i.kind === "file" && i.direction === "incoming")
    .slice(0, 5);

  return (
    <>
      {running && (
        <PanelSection
          title={
            (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                <span style={{ whiteSpace: "nowrap" }}>{devices.length ? t("devices_n", { n: devices.length }) : t("devices")}</span>
                <DialogButton
                  style={{
                    flex: "0 0 auto",
                    width: 30,
                    minWidth: 30,
                    padding: "6px 0",
                    justifyContent: "center",
                    fontSize: 13,
                  }}
                  onClick={async () => {
                    await Promise.all([refreshState(), refreshData()]);
                    toast(t("refreshed"), t("refreshed_body"));
                  }}
                >
                  <FaSyncAlt />
                </DialogButton>
              </div>
            ) as any
          }
        >
          {devices.length === 0 && (
            <PanelSectionRow>
              <div style={{ opacity: 0.7 }}>{t("no_devices_hint")}</div>
            </PanelSectionRow>
          )}
          {devices.map((d) => (
            <PanelSectionRow key={d.id}>
              <div style={{ width: "100%" }}>
                <Focusable style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>
                    <StatusDot ok={d.online} />
                    {d.name || t("unnamed_device")}
                  </span>
                  <span style={{ opacity: 0.75, fontSize: 12 }}>
                    {linkLabel(d.link)}
                    {d.battery ? ` · ${d.battery.level}%${d.battery.charging ? " ⚡" : ""}` : ""}
                  </span>
                </Focusable>
                <Focusable style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <DialogButton style={{ flex: 1, minWidth: 0, padding: "10px 8px" }} onClick={() => openFileBrowser(d)}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }}>
                      <FaPaperPlane /> {t("send_files_btn")}
                    </span>
                  </DialogButton>
                  <DialogButton
                    style={{ flex: 1, minWidth: 0, padding: "10px 8px" }}
                    onClick={async () => {
                      const r = await sendLocalClipboard(d.id);
                      if (r.ok) toast(t("clip_sent"), (r.text || "").slice(0, 80));
                      else toast(t("send_failed"), errText(r));
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }}>
                      <FaClipboard /> {t("send_clip_btn")}
                    </span>
                  </DialogButton>
                </Focusable>
                <Focusable style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <DialogButton
                    style={{ flex: 1, minWidth: 0, padding: "10px 8px" }}
                    onClick={async () => {
                      const r = await sendScreenshot(d.id);
                      if (r.ok) toast(t("screenshot_sent"), r.name || "");
                      else toast(t("send_failed"), errText(r));
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }}>
                      <FaCamera /> {t("send_screenshot_btn")}
                    </span>
                  </DialogButton>
                  <DialogButton
                    style={{ flex: 1, minWidth: 0, padding: "10px 8px" }}
                    onClick={async () => {
                      const r = await ring(d.id, !d.ringing);
                      if (!r.ok) toast(t("action_failed"), errText(r));
                      else toast(d.ringing ? t("ring_stopped") : t("ringing"), d.name || "");
                      refreshData();
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }}>
                      <FaBell /> {d.ringing ? t("stop_ring") : t("ring")}
                    </span>
                  </DialogButton>
                </Focusable>
              </div>
            </PanelSectionRow>
          ))}
        </PanelSection>
      )}

      <PanelSection title={t("recent_title")}>
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            onClick={async () => {
              await launchFolderUI();
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14 }}>
              <FaFolderOpen /> {t("open_received_folder")}
            </span>
          </ButtonItem>
        </PanelSectionRow>
        {incoming.length === 0 && clips.length === 0 && (
          <PanelSectionRow>
            <div style={{ opacity: 0.7 }}>{running ? t("no_received") : t("service_not_running")}</div>
          </PanelSectionRow>
        )}
        {clips.slice(0, 5).map((c) => (
          <PanelSectionRow key={`${c.id}|${c.ts}`}>
            <Focusable
              style={{ display: "flex", justifyContent: "space-between", gap: 8, width: "100%" }}
              onActivate={() => openClipModal(c)}
              onClick={() => openClipModal(c)}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                <FaClipboard /> {c.text.split("\n")[0]}
              </span>
              <span style={{ opacity: 0.7, flexShrink: 0, fontSize: 12 }}>{c.device || t("device")}</span>
            </Focusable>
          </PanelSectionRow>
        ))}
        {incoming.map((i) => (
          <PanelSectionRow key={i.id}>
            <Focusable style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {i.title}
              </span>
              <span style={{ opacity: 0.7, flexShrink: 0 }}>{fmtBytes(i.sizeBytes)}</span>
            </Focusable>
          </PanelSectionRow>
        ))}
      </PanelSection>

      <PanelSection title={t("service_title")}>
        <PanelSectionRow>
          <Focusable style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
            <div>
              <StatusDot ok={running} />
              {running ? (state?.external ? t("running_external") : t("running")) : state?.paused ? t("paused_pairing") : t("not_running")}
            </div>
            <div style={{ opacity: 0.7 }}>{state?.version ? `v${state.version}` : ""}</div>
          </Focusable>
        </PanelSectionRow>

        {installingNow && (
          <PanelSectionRow>
            <ButtonItem layout="below" onClick={() => {}}>
              {installing?.phase === "download" && installing.total
                ? t("downloading", { p: Math.round(((installing.received || 0) / installing.total) * 100) })
                : t("installing")}
            </ButtonItem>
          </PanelSectionRow>
        )}

        {!installed && !installingNow && (
          <PanelSectionRow>
            <ButtonItem
              layout="below"
              onClick={async () => {
                const r = await installApp();
                if (!r.started) toast(t("install_start_failed"), errText(r));
              }}
            >
              {t("install_btn")}
            </ButtonItem>
          </PanelSectionRow>
        )}

        {installed && update && !installingNow && (
          <PanelSectionRow>
            <ButtonItem
              layout="below"
              onClick={async () => {
                const r = await installApp();
                if (!r.started) toast(t("update_start_failed"), errText(r));
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaArrowUp /> {t("update_btn", { latest: update.latest, current: update.current || "?" })}
              </span>
            </ButtonItem>
          </PanelSectionRow>
        )}

        {installed && (
          <PanelSectionRow>
            <ButtonItem
              layout="below"
              onClick={async () => {
                const r = running ? await stopService() : await startService();
                if (!r.ok) toast(running ? t("stop_failed") : t("launch_failed"), errText(r));
                refreshState();
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {running ? <FaStop /> : <FaPlay />}
                {running ? t("stop_service") : t("start_service")}
              </span>
            </ButtonItem>
          </PanelSectionRow>
        )}

        {state?.hostMode !== "ondemand" && (
          <PanelSectionRow>
            <ToggleField
              label={t("autostart")}
              checked={!!state?.autostart}
              onChange={async (v: boolean) => {
                await setAutostart(v);
                refreshState();
              }}
            />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ToggleField
            label={t("keep_background")}
            checked={state?.hostMode !== "ondemand"}
            onChange={async (v: boolean) => {
              await setHostMode(v ? "always" : "ondemand");
              refreshState();
            }}
          />
        </PanelSectionRow>
        {state?.hostMode === "ondemand" && (
          <PanelSectionRow>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              {t("ondemand_note")}
            </div>
          </PanelSectionRow>
        )}
      </PanelSection>

      <PanelSection title={t("pairing_title")}>
        <PanelSectionRow>
          <div style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.85 }}>
            {t("pairing_step1")}
            <br />
            {t("pairing_step2")}
            <br />
            {t("pairing_step3")}
          </div>
        </PanelSectionRow>
        {installed && (
          <PanelSectionRow>
            <ButtonItem
              layout="below"
              onClick={() => launchPairingUI(state?.appPath || "", refreshState)}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaMobileAlt /> {t("pairing_btn")}
              </span>
            </ButtonItem>
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            {t("pairing_fallback")}
          </div>
        </PanelSectionRow>
      </PanelSection>

      <PanelSection title={t("language_title")}>
        <PanelSectionRow>
          <Dropdown
            rgOptions={[
              { data: "auto", label: t("lang_auto") },
              { data: "zh", label: t("lang_zh") },
              { data: "en", label: t("lang_en") },
            ]}
            selectedOption={state?.lang || "auto"}
            onChange={async (o) => {
              const v = o.data as LangChoice;
              await setLangChoice(v);
              if (v === "auto") setLang(await detectSystem());
              else setLang(v);
              refreshState();
            }}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>{t("contact_author")}</div>
            <div style={{ display: "flex", gap: 12 }}>
            <DialogButton
              style={{ width: 34, minWidth: 34, padding: "6px 0", justifyContent: "center" }}
              onClick={() => openExternal(REPO_URL)}
            >
              <span title={t("link_github")} style={{ display: "inline-flex" }}>
                <FaGithub />
              </span>
            </DialogButton>
            <DialogButton
              style={{ width: 34, minWidth: 34, padding: "6px 0", justifyContent: "center" }}
              onClick={() => openExternal(BILI_URL)}
            >
              <span title={t("link_bilibili")} style={{ display: "inline-flex" }}>
                <FaBilibili />
              </span>
            </DialogButton>
            </div>
          </div>
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

export default definePlugin(() => {
  return {
    name: "NectarLink",
    titleView: <div className={staticClasses.Title}>NectarLink</div>,
    content: <Content />,
    icon: <FaMobileAlt />,
    onDismount() {},
  };
});