export type Lang = "zh" | "en";
export type LangChoice = "auto" | Lang;

const STR = {
  device: { zh: "设备", en: "Device" },
  devices: { zh: "设备", en: "Devices" },
  devices_n: { zh: "设备（{n}）", en: "Devices ({n})" },
  unnamed_device: { zh: "未命名设备", en: "Unnamed device" },
  no_devices_hint: { zh: "还没有已配对的设备。见下方“首次配对”。", en: "No paired devices yet. See “First-time pairing” below." },
  link_lan: { zh: "局域网", en: "LAN" },
  link_usb: { zh: "USB", en: "USB" },
  link_usbnet: { zh: "USB 网络", en: "USB network" },
  link_relay: { zh: "中继", en: "Relay" },
  link_bluetooth: { zh: "蓝牙", en: "Bluetooth" },
  link_connecting: { zh: "连接中", en: "Connecting" },
  link_offline: { zh: "离线", en: "Offline" },
  err_api_offline: { zh: "服务未运行或本地 API 未就绪", en: "Service not running or local API not ready" },
  err_no_device: { zh: "没有已配对的设备", en: "No paired devices" },
  err_unknown_device: { zh: "找不到该设备", en: "Device not found" },
  err_timeout: { zh: "请求超时", en: "Request timed out" },
  err_unreachable: { zh: "无法连接本地服务", en: "Cannot reach local service" },
  err_not_installed: { zh: "尚未安装 NectarLink", en: "NectarLink is not installed" },
  err_no_files: { zh: "没有选择文件", en: "No files selected" },
  err_missing_files: { zh: "文件不存在", en: "Files not found" },
  err_no_screenshot: { zh: "没有找到 Steam 截图", en: "No Steam screenshot found" },
  err_permission_denied: { zh: "没有访问权限", en: "Permission denied" },
  err_empty: { zh: "内容为空", en: "Empty content" },
  err_no_clipboard_service: { zh: "当前模式没有系统剪贴板服务（请切到桌面模式）", en: "No system clipboard service in this mode (switch to desktop mode)" },
  clip_received_written: { zh: "收到剪贴板（已写入本机）", en: "Clipboard received (written to system)" },
  clip_received: { zh: "收到剪贴板", en: "Clipboard received" },
  clip_empty: { zh: "(空)", en: "(empty)" },
  clip_from: { zh: "来自 {device} 的剪贴板", en: "Clipboard from {device}" },
  clip_written: { zh: "已写入剪贴板", en: "Written to clipboard" },
  clip_written_body: { zh: "现在可以粘贴了", en: "You can paste now" },
  clip_write_failed: { zh: "写入失败", en: "Write failed" },
  clip_write_failed_body: { zh: "游戏模式没有系统剪贴板，请切到桌面模式重试", en: "No system clipboard in game mode; switch to desktop mode and retry" },
  clip_write_btn: { zh: "写入本机剪贴板", en: "Write to system clipboard" },
  close: { zh: "关闭", en: "Close" },
  dir_open_failed: { zh: "无法打开目录", en: "Cannot open directory" },
  loading: { zh: "读取中…", en: "Loading…" },
  empty_dir: { zh: "空目录", en: "Empty directory" },
  send_selected: { zh: "发送选中（{n}）", en: "Send selected ({n})" },
  cancel: { zh: "取消", en: "Cancel" },
  sent: { zh: "已发送", en: "Sent" },
  sent_files: { zh: "{n} 个文件 → {device}", en: "{n} file(s) → {device}" },
  send_failed: { zh: "发送失败", en: "Send failed" },
  not_installed: { zh: "尚未安装", en: "Not installed" },
  not_installed_body: { zh: "先下载并安装 NectarLink", en: "Download and install NectarLink first" },
  cannot_launch: { zh: "无法启动", en: "Cannot launch" },
  no_steamclient: { zh: "SteamClient 接口不可用，请用桌面模式备用方案", en: "SteamClient API unavailable; use the desktop-mode fallback" },
  stop_failed: { zh: "停止后台失败", en: "Failed to stop service" },
  launch_failed: { zh: "启动失败", en: "Launch failed" },
  pairing_shortcut_name: { zh: "NectarLink 配对", en: "NectarLink Pairing" },
  pairing_shortcut_timeout: { zh: "创建临时快捷方式超时，请用桌面模式备用方案", en: "Timed out creating temporary shortcut; use the desktop-mode fallback" },
  pairing_closed: { zh: "配对窗口已关闭", en: "Pairing window closed" },
  pairing_closed_body: { zh: "后台服务已恢复", en: "Background service restored" },
  pairing_started: { zh: "配对界面已启动", en: "Pairing UI launched" },
  pairing_started_body: { zh: "扫码完成后关闭窗口，后台自动恢复", en: "Close the window after scanning; the service resumes automatically" },
  folder_open_failed: { zh: "无法打开文件夹", en: "Cannot open folder" },
  folder_shortcut_name: { zh: "NectarLink 接收文件夹", en: "NectarLink Received Files" },
  folder_shortcut_timeout: { zh: "创建临时快捷方式超时", en: "Timed out creating temporary shortcut" },
  refreshed: { zh: "已刷新", en: "Refreshed" },
  refreshed_body: { zh: "设备与接收列表已更新", en: "Devices and received list updated" },
  send_files_btn: { zh: "发送文件", en: "Send files" },
  send_clip_btn: { zh: "发剪贴板", en: "Send clipboard" },
  send_screenshot_btn: { zh: "发截图", en: "Send screenshot" },
  ring: { zh: "响铃", en: "Ring" },
  stop_ring: { zh: "停铃", en: "Stop ring" },
  clip_sent: { zh: "已发送剪贴板", en: "Clipboard sent" },
  screenshot_sent: { zh: "已发送截图", en: "Screenshot sent" },
  action_failed: { zh: "操作失败", en: "Action failed" },
  ring_stopped: { zh: "已停止响铃", en: "Ring stopped" },
  ringing: { zh: "正在响铃", en: "Ringing" },
  recent_title: { zh: "最近接收", en: "Recently received" },
  open_received_folder: { zh: "打开接收文件夹", en: "Open received folder" },
  no_received: { zh: "暂无接收记录", en: "Nothing received yet" },
  service_not_running: { zh: "服务未运行", en: "Service not running" },
  service_title: { zh: "服务", en: "Service" },
  running_external: { zh: "后台服务运行中（外部启动）", en: "Service running (started externally)" },
  running: { zh: "后台服务运行中", en: "Service running" },
  paused_pairing: { zh: "后台服务已暂停（配对模式）", en: "Service paused (pairing mode)" },
  not_running: { zh: "后台服务未运行", en: "Service not running" },
  downloading: { zh: "正在下载 {p}%", en: "Downloading {p}%" },
  installing: { zh: "正在安装…", en: "Installing…" },
  install_btn: { zh: "下载并安装 NectarLink（约 66 MB）", en: "Download & install NectarLink (~66 MB)" },
  install_start_failed: { zh: "无法开始安装", en: "Cannot start install" },
  update_start_failed: { zh: "无法开始升级", en: "Cannot start update" },
  update_btn: { zh: "升级到 v{latest}（当前 v{current}）", en: "Update to v{latest} (current v{current})" },
  installed_toast: { zh: "NectarLink 已安装", en: "NectarLink installed" },
  version_body: { zh: "版本 {v}", en: "Version {v}" },
  install_failed: { zh: "安装失败", en: "Install failed" },
  stop_service: { zh: "停止后台服务", en: "Stop service" },
  start_service: { zh: "启动后台服务", en: "Start service" },
  autostart: { zh: "随插件自动启动", en: "Autostart with plugin" },
  keep_background: { zh: "后台常驻", en: "Keep running in background" },
  ondemand_note: {
    zh: "按需模式：关闭面板约 60 秒后自动停止后台（投屏/传输进行中会延后），设备届时显示离线；打开面板或操作时自动启动。",
    en: "On-demand: the service stops ~60s after the panel closes (delayed while mirroring/transferring). Devices show offline until you open the panel or act again.",
  },
  pairing_title: { zh: "首次配对", en: "First-time pairing" },
  pairing_step1: { zh: "① 点下方按钮，直接打开配对界面（自动暂停后台）", en: "① Tap below to open the pairing UI (service pauses automatically)" },
  pairing_step2: { zh: "② 用设备上的 NectarLink 扫二维码", en: "② Scan the QR code with NectarLink on your device" },
  pairing_step3: { zh: "③ 关闭配对窗口，后台服务自动恢复", en: "③ Close the pairing window; the service resumes automatically" },
  pairing_btn: { zh: "启动配对界面", en: "Launch pairing UI" },
  pairing_fallback: { zh: "备用：桌面模式运行 ~/homebrew/data/NectarLink/app/AppRun 配对", en: "Fallback: run ~/homebrew/data/NectarLink/app/AppRun in desktop mode to pair" },
  language_title: { zh: "语言", en: "Language" },
  link_github: { zh: "项目地址", en: "Project repository" },
  link_bilibili: { zh: "B 站主页", en: "Bilibili page" },
  contact_author: { zh: "联系作者", en: "Contact the author" },
  lang_auto: { zh: "跟随系统", en: "System default" },
  lang_zh: { zh: "中文", en: "中文" },
  lang_en: { zh: "English", en: "English" },
} as const;

export type StrKey = keyof typeof STR;

function detectNav(): Lang {
  const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
  return /zh|chinese/i.test(nav) ? "zh" : "en";
}

export async function detectSystem(): Promise<Lang> {
  try {
    const l = await (window as any).SteamClient?.Settings?.GetCurrentLanguage?.();
    if (typeof l === "string" && l) return /zh|chinese/i.test(l) ? "zh" : "en";
  } catch {
    /* fall back to navigator */
  }
  return detectNav();
}

let current: Lang = detectNav();
const subs = new Set<() => void>();

export function getLang(): Lang {
  return current;
}

export function setLang(l: Lang) {
  if (l === current) return;
  current = l;
  subs.forEach((f) => f());
}

export function onLangChange(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

export function t(key: StrKey, vars?: Record<string, string | number>): string {
  const entry = (STR as Record<string, Record<Lang, string>>)[key];
  if (!entry) return key;
  let s: string = entry[current];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}