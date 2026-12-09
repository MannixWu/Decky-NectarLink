const manifest = {"name":"NectarLink"};
const API_VERSION = 3;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;
const addEventListener = api.addEventListener;
const removeEventListener = api.removeEventListener;
const toaster = api.toaster;
const definePlugin = (fn) => {
    return (...args) => {
        return fn(...args);
    };
};

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var attr = props.attr,
      size = props.size,
      title = props.title,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaGithub (props) {
  return GenIcon({"attr":{"viewBox":"0 0 496 512"},"child":[{"tag":"path","attr":{"d":"M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"},"child":[]}]})(props);
}function FaSyncAlt (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M370.72 133.28C339.458 104.008 298.888 87.962 255.848 88c-77.458.068-144.328 53.178-162.791 126.85-1.344 5.363-6.122 9.15-11.651 9.15H24.103c-7.498 0-13.194-6.807-11.807-14.176C33.933 94.924 134.813 8 256 8c66.448 0 126.791 26.136 171.315 68.685L463.03 40.97C478.149 25.851 504 36.559 504 57.941V192c0 13.255-10.745 24-24 24H345.941c-21.382 0-32.09-25.851-16.971-40.971l41.75-41.749zM32 296h134.059c21.382 0 32.09 25.851 16.971 40.971l-41.75 41.75c31.262 29.273 71.835 45.319 114.876 45.28 77.418-.07 144.315-53.144 162.787-126.849 1.344-5.363 6.122-9.15 11.651-9.15h57.304c7.498 0 13.194 6.807 11.807 14.176C478.067 417.076 377.187 504 256 504c-66.448 0-126.791-26.136-171.315-68.685L48.97 471.03C33.851 486.149 8 475.441 8 454.059V320c0-13.255 10.745-24 24-24z"},"child":[]}]})(props);
}function FaStop (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M400 32H48C21.5 32 0 53.5 0 80v352c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V80c0-26.5-21.5-48-48-48z"},"child":[]}]})(props);
}function FaPlay (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M424.4 214.7L72.4 6.6C43.8-10.3 0 6.1 0 47.9V464c0 37.5 40.7 60.1 72.4 41.3l352-208c31.4-18.5 31.5-64.1 0-82.6z"},"child":[]}]})(props);
}function FaPaperPlane (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M476 3.2L12.5 270.6c-18.1 10.4-15.8 35.6 2.2 43.2L121 358.4l287.3-253.2c5.5-4.9 13.3 2.6 8.6 8.3L176 407v80.5c0 23.6 28.5 32.9 42.5 15.8L282 426l124.6 52.2c14.2 6 30.4-2.9 33-18.2l72-432C515 7.8 493.3-6.8 476 3.2z"},"child":[]}]})(props);
}function FaMobileAlt (props) {
  return GenIcon({"attr":{"viewBox":"0 0 320 512"},"child":[{"tag":"path","attr":{"d":"M272 0H48C21.5 0 0 21.5 0 48v416c0 26.5 21.5 48 48 48h224c26.5 0 48-21.5 48-48V48c0-26.5-21.5-48-48-48zM160 480c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32zm112-108c0 6.6-5.4 12-12 12H60c-6.6 0-12-5.4-12-12V60c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12v312z"},"child":[]}]})(props);
}function FaFolder (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M464 128H272l-64-64H48C21.49 64 0 85.49 0 112v288c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V176c0-26.51-21.49-48-48-48z"},"child":[]}]})(props);
}function FaFolderOpen (props) {
  return GenIcon({"attr":{"viewBox":"0 0 576 512"},"child":[{"tag":"path","attr":{"d":"M572.694 292.093L500.27 416.248A63.997 63.997 0 0 1 444.989 448H45.025c-18.523 0-30.064-20.093-20.731-36.093l72.424-124.155A64 64 0 0 1 152 256h399.964c18.523 0 30.064 20.093 20.73 36.093zM152 224h328v-48c0-26.51-21.49-48-48-48H272l-64-64H48C21.49 64 0 85.49 0 112v278.046l69.077-118.418C86.214 242.25 117.989 224 152 224z"},"child":[]}]})(props);
}function FaClipboard (props) {
  return GenIcon({"attr":{"viewBox":"0 0 384 512"},"child":[{"tag":"path","attr":{"d":"M384 112v352c0 26.51-21.49 48-48 48H48c-26.51 0-48-21.49-48-48V112c0-26.51 21.49-48 48-48h80c0-35.29 28.71-64 64-64s64 28.71 64 64h80c26.51 0 48 21.49 48 48zM192 40c-13.255 0-24 10.745-24 24s10.745 24 24 24 24-10.745 24-24-10.745-24-24-24m96 114v-20a6 6 0 0 0-6-6H102a6 6 0 0 0-6 6v20a6 6 0 0 0 6 6h180a6 6 0 0 0 6-6z"},"child":[]}]})(props);
}function FaCheck (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M173.898 439.404l-166.4-166.4c-9.997-9.997-9.997-26.206 0-36.204l36.203-36.204c9.997-9.998 26.207-9.998 36.204 0L192 312.69 432.095 72.596c9.997-9.997 26.207-9.997 36.204 0l36.203 36.204c9.997 9.997 9.997 26.206 0 36.204l-294.4 294.401c-9.998 9.997-26.207 9.997-36.204-.001z"},"child":[]}]})(props);
}function FaCamera (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M512 144v288c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V144c0-26.5 21.5-48 48-48h88l12.3-32.9c7-18.7 24.9-31.1 44.9-31.1h125.5c20 0 37.9 12.4 44.9 31.1L376 96h88c26.5 0 48 21.5 48 48zM376 288c0-66.2-53.8-120-120-120s-120 53.8-120 120 53.8 120 120 120 120-53.8 120-120zm-32 0c0 48.5-39.5 88-88 88s-88-39.5-88-88 39.5-88 88-88 88 39.5 88 88z"},"child":[]}]})(props);
}function FaBell (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M224 512c35.32 0 63.97-28.65 63.97-64H160.03c0 35.35 28.65 64 63.97 64zm215.39-149.71c-19.32-20.76-55.47-51.99-55.47-154.29 0-77.7-54.48-139.9-127.94-155.16V32c0-17.67-14.32-32-31.98-32s-31.98 14.33-31.98 32v20.84C118.56 68.1 64.08 130.3 64.08 208c0 102.3-36.15 133.53-55.47 154.29-6 6.45-8.66 14.16-8.61 21.71.11 16.4 12.98 32 32.1 32h383.8c19.12 0 32-15.6 32.1-32 .05-7.55-2.61-15.27-8.61-21.71z"},"child":[]}]})(props);
}function FaArrowUp (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M34.9 289.5l-22.2-22.2c-9.4-9.4-9.4-24.6 0-33.9L207 39c9.4-9.4 24.6-9.4 33.9 0l194.3 194.3c9.4 9.4 9.4 24.6 0 33.9L413 289.4c-9.5 9.5-25 9.3-34.3-.4L264 168.6V456c0 13.3-10.7 24-24 24h-32c-13.3 0-24-10.7-24-24V168.6L69.2 289.1c-9.3 9.8-24.8 10-34.3.4z"},"child":[]}]})(props);
}

// THIS FILE IS AUTO GENERATED
function FaBilibili (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M488.6 104.1C505.3 122.2 513 143.8 511.9 169.8V372.2C511.5 398.6 502.7 420.3 485.4 437.3C468.2 454.3 446.3 463.2 419.9 464H92.02C65.57 463.2 43.81 454.2 26.74 436.8C9.682 419.4 .7667 396.5 0 368.2V169.8C.7667 143.8 9.682 122.2 26.74 104.1C43.81 87.75 65.57 78.77 92.02 78H121.4L96.05 52.19C90.3 46.46 87.42 39.19 87.42 30.4C87.42 21.6 90.3 14.34 96.05 8.603C101.8 2.868 109.1 0 117.9 0C126.7 0 134 2.868 139.8 8.603L213.1 78H301.1L375.6 8.603C381.7 2.868 389.2 0 398 0C406.8 0 414.1 2.868 419.9 8.603C425.6 14.34 428.5 21.6 428.5 30.4C428.5 39.19 425.6 46.46 419.9 52.19L394.6 78L423.9 78C450.3 78.77 471.9 87.75 488.6 104.1H488.6zM449.8 173.8C449.4 164.2 446.1 156.4 439.1 150.3C433.9 144.2 425.1 140.9 416.4 140.5H96.05C86.46 140.9 78.6 144.2 72.47 150.3C66.33 156.4 63.07 164.2 62.69 173.8V368.2C62.69 377.4 65.95 385.2 72.47 391.7C78.99 398.2 86.85 401.5 96.05 401.5H416.4C425.6 401.5 433.4 398.2 439.7 391.7C446 385.2 449.4 377.4 449.8 368.2L449.8 173.8zM185.5 216.5C191.8 222.8 195.2 230.6 195.6 239.7V273C195.2 282.2 191.9 289.9 185.8 296.2C179.6 302.5 171.8 305.7 162.2 305.7C152.6 305.7 144.7 302.5 138.6 296.2C132.5 289.9 129.2 282.2 128.8 273V239.7C129.2 230.6 132.6 222.8 138.9 216.5C145.2 210.2 152.1 206.9 162.2 206.5C171.4 206.9 179.2 210.2 185.5 216.5H185.5zM377 216.5C383.3 222.8 386.7 230.6 387.1 239.7V273C386.7 282.2 383.4 289.9 377.3 296.2C371.2 302.5 363.3 305.7 353.7 305.7C344.1 305.7 336.3 302.5 330.1 296.2C323.1 289.9 320.7 282.2 320.4 273V239.7C320.7 230.6 324.1 222.8 330.4 216.5C336.7 210.2 344.5 206.9 353.7 206.5C362.9 206.9 370.7 210.2 377 216.5H377z"},"child":[]}]})(props);
}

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
};
function detectNav() {
    const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
    return /zh|chinese/i.test(nav) ? "zh" : "en";
}
async function detectSystem() {
    try {
        const l = await window.SteamClient?.Settings?.GetCurrentLanguage?.();
        if (typeof l === "string" && l)
            return /zh|chinese/i.test(l) ? "zh" : "en";
    }
    catch {
        /* fall back to navigator */
    }
    return detectNav();
}
let current = detectNav();
const subs = new Set();
function setLang(l) {
    if (l === current)
        return;
    current = l;
    subs.forEach((f) => f());
}
function onLangChange(f) {
    subs.add(f);
    return () => {
        subs.delete(f);
    };
}
function t(key, vars) {
    const entry = STR[key];
    if (!entry)
        return key;
    let s = entry[current];
    if (vars) {
        for (const [k, v] of Object.entries(vars))
            s = s.split(`{${k}}`).join(String(v));
    }
    return s;
}

const REPO_URL = "https://github.com/MannixWu/Decky-NectarLink";
const BILI_URL = "https://space.bilibili.com/129385800";
const getState = callable("get_state");
const startService = callable("start_service");
const stopService = callable("stop_service");
const setAutostart = callable("set_autostart");
const setHostMode = callable("set_host_mode");
const setLangChoice = callable("set_lang");
const openUrl = callable("open_url");
const panelOpened = callable("panel_opened");
const panelClosed = callable("panel_closed");
const listDevices = callable("list_devices");
const sendFiles = callable("send_files");
const sendLocalClipboard = callable("send_local_clipboard");
const getReceivedClips = callable("get_received_clips");
const writeClipboard = callable("write_clipboard");
const sendScreenshot = callable("send_screenshot");
const ring = callable("ring");
const getTimeline = callable("get_timeline");
const installApp = callable("install_app");
const checkUpdate = callable("check_update");
const openFolder = callable("open_received_folder");
const openFolderDirect = callable("open_folder_direct");
const listDir = callable("list_dir");
function fmtBytes(n) {
    if (!n || n < 0)
        return "";
    const units = ["B", "KB", "MB", "GB"];
    let v = n;
    let i = 0;
    while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
    }
    return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}
function linkLabel(link) {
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
function errText(r) {
    const e = r?.error || "unknown";
    const key = `err_${e}`;
    const translated = t(key);
    return translated === key ? e : translated;
}
function toast(title, body) {
    toaster.toast({ title, body });
}
addEventListener("nl_clip", (ev) => {
    toast(ev.written ? t("clip_received_written") : t("clip_received"), ev.preview || t("clip_empty"));
});
function StatusDot({ ok }) {
    return (SP_JSX.jsx("span", { style: {
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: "50%",
            marginRight: 8,
            background: ok ? "#59bf40" : "#8b8b8b",
        } }));
}
function ClipModal({ clip, close }) {
    return (SP_JSX.jsx(DFL.DialogBody, { style: { width: 480, maxWidth: "90vw", boxSizing: "border-box", padding: 12 }, children: SP_JSX.jsxs("div", { style: { width: "100%", boxSizing: "border-box" }, children: [SP_JSX.jsx("div", { style: { marginBottom: 8 }, children: t("clip_from", { device: clip.device || t("device") }) }), SP_JSX.jsx("div", { style: {
                        maxHeight: "40vh",
                        overflowY: "auto",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-all",
                        fontSize: 13,
                        background: "rgba(255,255,255,0.06)",
                        borderRadius: 4,
                        padding: 8,
                    }, children: clip.text }), SP_JSX.jsxs("div", { style: { display: "flex", gap: 8, marginTop: 12 }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }, onClick: async () => {
                                const r = await writeClipboard(clip.text);
                                if (r.ok)
                                    toast(t("clip_written"), t("clip_written_body"));
                                else
                                    toast(t("clip_write_failed"), t("clip_write_failed_body"));
                            }, children: t("clip_write_btn") }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }, onClick: close, children: t("close") })] })] }) }));
}
function openClipModal(clip) {
    let modal;
    modal = DFL.showModal(SP_JSX.jsx(DFL.ModalRoot, { onCancel: () => modal?.Close(), children: SP_JSX.jsx(ClipModal, { clip: clip, close: () => modal?.Close() }) }));
}
function FileBrowser({ onSend, close, }) {
    const [path, setPath] = SP_REACT.useState("/home/deck");
    const [parent, setParent] = SP_REACT.useState("");
    const [entries, setEntries] = SP_REACT.useState([]);
    const [selected, setSelected] = SP_REACT.useState({});
    const [loading, setLoading] = SP_REACT.useState(false);
    const load = async (p) => {
        setLoading(true);
        try {
            const r = await listDir(p);
            if (r.ok) {
                setPath(r.path || p);
                setParent(r.parent || "");
                setEntries(r.entries || []);
                setSelected({});
            }
            else {
                toast(t("dir_open_failed"), errText(r));
            }
        }
        finally {
            setLoading(false);
        }
    };
    SP_REACT.useEffect(() => {
        load(path);
    }, []);
    const count = Object.values(selected).filter(Boolean).length;
    return (SP_JSX.jsx(SP_JSX.Fragment, { children: SP_JSX.jsx(DFL.DialogBody, { style: { width: 560, maxWidth: "92vw", boxSizing: "border-box", padding: 12 }, children: SP_JSX.jsxs("div", { style: { width: "100%", boxSizing: "border-box" }, children: [SP_JSX.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [SP_JSX.jsx(DFL.Focusable, { style: { flex: "0 0 auto" }, children: SP_JSX.jsx(DFL.DialogButton, { style: { width: 44, minWidth: 44, padding: "8px 0", justifyContent: "center" }, onClick: () => parent && load(parent), children: SP_JSX.jsx(FaArrowUp, {}) }) }), SP_JSX.jsx("div", { style: {
                                    flex: 1,
                                    minWidth: 0,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    fontSize: 13,
                                    opacity: 0.85,
                                }, title: path, children: path })] }), SP_JSX.jsxs("div", { style: { maxHeight: "38vh", overflowY: "auto", boxSizing: "border-box", width: "100%", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6 }, children: [loading && SP_JSX.jsx("div", { style: { padding: 12, opacity: 0.7 }, children: t("loading") }), !loading && entries.length === 0 && SP_JSX.jsx("div", { style: { padding: 12, opacity: 0.7 }, children: t("empty_dir") }), !loading &&
                                entries.map((e) => {
                                    const isSel = !!selected[e.path];
                                    return (SP_JSX.jsxs(DFL.Focusable, { onActivate: () => (e.isDir ? load(e.path) : setSelected((s) => ({ ...s, [e.path]: !s[e.path] }))), onClick: () => (e.isDir ? load(e.path) : setSelected((s) => ({ ...s, [e.path]: !s[e.path] }))), style: {
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 8,
                                            padding: "6px 10px",
                                            borderBottom: "1px solid rgba(255,255,255,0.06)",
                                            background: isSel ? "rgba(89,191,64,0.18)" : "transparent",
                                        }, children: [SP_JSX.jsx("span", { style: { width: 18, display: "inline-flex", justifyContent: "center", opacity: 0.9 }, children: e.isDir ? SP_JSX.jsx(FaFolder, {}) : isSel ? SP_JSX.jsx(FaCheck, {}) : null }), SP_JSX.jsx("span", { style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 14 }, children: e.name }), SP_JSX.jsx("span", { style: { opacity: 0.65, fontSize: 12 }, children: e.isDir ? "" : fmtBytes(e.size) })] }, e.path));
                                })] }), SP_JSX.jsxs("div", { style: { display: "flex", gap: 8, marginTop: 12 }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }, disabled: count === 0, onClick: () => {
                                    const paths = Object.keys(selected).filter((k) => selected[k]);
                                    if (paths.length) {
                                        onSend(paths);
                                        close();
                                    }
                                }, children: t("send_selected", { n: count }) }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "8px 10px", fontSize: 14 }, onClick: close, children: t("cancel") })] })] }) }) }));
}
function openFileBrowser(device) {
    let modal;
    modal = DFL.showModal(SP_JSX.jsx(DFL.ModalRoot, { onCancel: () => modal?.Close(), children: SP_JSX.jsx(FileBrowser, { close: () => modal?.Close(), onSend: (paths) => {
                sendFiles(device.id, paths).then((r) => {
                    if (r.ok)
                        toast(t("sent"), t("sent_files", { n: paths.length, device: device.name || t("device") }));
                    else
                        toast(t("send_failed"), errText(r));
                });
            } }) }));
}
async function launchPairingUI(appPath, refresh) {
    const SC = window.SteamClient;
    const store = window.appStore;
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
    let overview = null;
    for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 100));
        overview = store.GetAppOverviewByAppID(appId);
        if (overview?.display_name === name)
            break;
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
    const sub = SC.GameSessions.RegisterForAppLifetimeNotifications((e) => {
        if (e.unAppID !== appId)
            return;
        if (e.bRunning) {
            seenRunning = true;
        }
        else if (seenRunning) {
            sub?.unregister();
            SC.Apps.RemoveShortcut(appId);
            startService().then(refresh);
            toast(t("pairing_closed"), t("pairing_closed_body"));
        }
    });
    try {
        SC.Apps.RunGame(overview.m_gameid, "", -1, 100);
    }
    catch (e) {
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
    const SC = window.SteamClient;
    const store = window.appStore;
    if (!SC?.Apps || !store?.GetAppOverviewByAppID || !r.launcher) {
        const d = await openFolderDirect(r.path);
        if (!d.ok)
            toast(t("folder_open_failed"), errText(d));
        return;
    }
    const name = t("folder_shortcut_name");
    const appId = await SC.Apps.AddShortcut("nectarlink-folder", "nectarlink-folder", "", "");
    let overview = null;
    for (let i = 0; i < 20; i++) {
        await new Promise((res) => setTimeout(res, 100));
        overview = store.GetAppOverviewByAppID(appId);
        if (overview?.display_name === name)
            break;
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
    const sub = SC.GameSessions.RegisterForAppLifetimeNotifications((e) => {
        if (e.unAppID !== appId)
            return;
        if (e.bRunning) {
            seenRunning = true;
        }
        else if (seenRunning) {
            sub?.unregister();
            SC.Apps.RemoveShortcut(appId);
        }
    });
    try {
        SC.Apps.RunGame(overview.m_gameid, "", -1, 100);
    }
    catch (e) {
        sub?.unregister();
        SC.Apps.RemoveShortcut(appId);
        toast(t("launch_failed"), String(e));
    }
}
async function openExternal(url) {
    const SC = window.SteamClient;
    if (SC?.URL?.ExecuteSteamURL) {
        SC.URL.ExecuteSteamURL("steam://openurl/" + url);
        return;
    }
    const r = await openUrl(url);
    if (!r.ok)
        toast(t("cannot_launch"), errText(r));
}
function Content() {
    const visible = DFL.useQuickAccessVisible();
    const [state, setState] = SP_REACT.useState(null);
    const [devices, setDevices] = SP_REACT.useState([]);
    const [timeline, setTimeline] = SP_REACT.useState([]);
    const [clips, setClips] = SP_REACT.useState([]);
    const [installing, setInstalling] = SP_REACT.useState(null);
    const [update, setUpdate] = SP_REACT.useState(null);
    const [, bumpLang] = SP_REACT.useReducer((x) => x + 1, 0);
    SP_REACT.useEffect(() => onLangChange(bumpLang), []);
    SP_REACT.useEffect(() => {
        const choice = (state?.lang || "auto");
        if (choice === "auto")
            detectSystem().then(setLang);
        else
            setLang(choice);
    }, [state?.lang]);
    const refreshState = async () => {
        try {
            setState(await getState());
        }
        catch {
            /* backend not ready yet */
        }
    };
    const refreshData = async () => {
        try {
            const d = await listDevices();
            if (d.ok)
                setDevices(d.devices || []);
            const tl = await getTimeline(20);
            if (tl.ok)
                setTimeline(tl.items || []);
            const c = await getReceivedClips();
            if (c.ok)
                setClips(c.clips || []);
        }
        catch {
            /* ignore */
        }
    };
    const refreshUpdate = async () => {
        try {
            const u = await checkUpdate();
            if (u.ok && u.updateAvailable && u.latest) {
                setUpdate({ current: u.current || "", latest: u.latest });
            }
            else {
                setUpdate(null);
            }
        }
        catch {
            /* ignore */
        }
    };
    SP_REACT.useEffect(() => {
        if (visible)
            panelOpened();
        else
            panelClosed();
    }, [visible]);
    SP_REACT.useEffect(() => {
        if (!visible)
            return;
        refreshState();
        refreshData();
        const timer = setInterval(() => {
            refreshState();
            refreshData();
        }, 6000);
        return () => clearInterval(timer);
    }, [visible]);
    SP_REACT.useEffect(() => {
        refreshUpdate();
        const onInstall = (ev) => {
            setInstalling(ev);
            if (ev.phase === "done") {
                toast(t("installed_toast"), ev.version ? t("version_body", { v: ev.version }) : "");
                setUpdate(null);
                refreshState();
                refreshUpdate();
            }
            else if (ev.phase === "error") {
                toast(t("install_failed"), ev.message || ev.stage || "");
            }
        };
        addEventListener("nl_install", onInstall);
        return () => {
            removeEventListener("nl_install", onInstall);
        };
    }, []);
    const running = !!state?.running;
    const installed = !!state?.installed;
    const installingNow = !!installing && ["lookup", "download", "verify", "extract", "activate"].includes(installing.phase);
    const incoming = timeline
        .filter((i) => i.kind === "file" && i.direction === "incoming")
        .slice(0, 5);
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [running && (SP_JSX.jsxs(DFL.PanelSection, { title: (SP_JSX.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }, children: [SP_JSX.jsx("span", { style: { whiteSpace: "nowrap" }, children: devices.length ? t("devices_n", { n: devices.length }) : t("devices") }), SP_JSX.jsx(DFL.DialogButton, { style: {
                                flex: "0 0 auto",
                                width: 30,
                                minWidth: 30,
                                padding: "6px 0",
                                justifyContent: "center",
                                fontSize: 13,
                            }, onClick: async () => {
                                await Promise.all([refreshState(), refreshData()]);
                                toast(t("refreshed"), t("refreshed_body"));
                            }, children: SP_JSX.jsx(FaSyncAlt, {}) })] })), children: [devices.length === 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { opacity: 0.7 }, children: t("no_devices_hint") }) })), devices.map((d) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs("div", { style: { width: "100%" }, children: [SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [SP_JSX.jsxs("span", { children: [SP_JSX.jsx(StatusDot, { ok: d.online }), d.name || t("unnamed_device")] }), SP_JSX.jsxs("span", { style: { opacity: 0.75, fontSize: 12 }, children: [linkLabel(d.link), d.battery ? ` · ${d.battery.level}%${d.battery.charging ? " ⚡" : ""}` : ""] })] }), SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", gap: 8, marginTop: 8 }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "10px 8px" }, onClick: () => openFileBrowser(d), children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }, children: [SP_JSX.jsx(FaPaperPlane, {}), " ", t("send_files_btn")] }) }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "10px 8px" }, onClick: async () => {
                                                const r = await sendLocalClipboard(d.id);
                                                if (r.ok)
                                                    toast(t("clip_sent"), (r.text || "").slice(0, 80));
                                                else
                                                    toast(t("send_failed"), errText(r));
                                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }, children: [SP_JSX.jsx(FaClipboard, {}), " ", t("send_clip_btn")] }) })] }), SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", gap: 8, marginTop: 8 }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "10px 8px" }, onClick: async () => {
                                                const r = await sendScreenshot(d.id);
                                                if (r.ok)
                                                    toast(t("screenshot_sent"), r.name || "");
                                                else
                                                    toast(t("send_failed"), errText(r));
                                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }, children: [SP_JSX.jsx(FaCamera, {}), " ", t("send_screenshot_btn")] }) }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "10px 8px" }, onClick: async () => {
                                                const r = await ring(d.id, !d.ringing);
                                                if (!r.ok)
                                                    toast(t("action_failed"), errText(r));
                                                else
                                                    toast(d.ringing ? t("ring_stopped") : t("ringing"), d.name || "");
                                                refreshData();
                                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13 }, children: [SP_JSX.jsx(FaBell, {}), " ", d.ringing ? t("stop_ring") : t("ring")] }) })] })] }) }, d.id)))] })), SP_JSX.jsxs(DFL.PanelSection, { title: t("recent_title"), children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: async () => {
                                await launchFolderUI();
                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14 }, children: [SP_JSX.jsx(FaFolderOpen, {}), " ", t("open_received_folder")] }) }) }), incoming.length === 0 && clips.length === 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { opacity: 0.7 }, children: running ? t("no_received") : t("service_not_running") }) })), clips.slice(0, 5).map((c) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", justifyContent: "space-between", gap: 8, width: "100%" }, onActivate: () => openClipModal(c), onClick: () => openClipModal(c), children: [SP_JSX.jsxs("span", { style: {
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 6,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }, children: [SP_JSX.jsx(FaClipboard, {}), " ", c.text.split("\n")[0]] }), SP_JSX.jsx("span", { style: { opacity: 0.7, flexShrink: 0, fontSize: 12 }, children: c.device || t("device") })] }) }, `${c.id}|${c.ts}`))), incoming.map((i) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", justifyContent: "space-between", gap: 8 }, children: [SP_JSX.jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: i.title }), SP_JSX.jsx("span", { style: { opacity: 0.7, flexShrink: 0 }, children: fmtBytes(i.sizeBytes) })] }) }, i.id)))] }), SP_JSX.jsxs(DFL.PanelSection, { title: t("service_title"), children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }, children: [SP_JSX.jsxs("div", { children: [SP_JSX.jsx(StatusDot, { ok: running }), running ? (state?.external ? t("running_external") : t("running")) : state?.paused ? t("paused_pairing") : t("not_running")] }), SP_JSX.jsx("div", { style: { opacity: 0.7 }, children: state?.version ? `v${state.version}` : "" })] }) }), installingNow && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => { }, children: installing?.phase === "download" && installing.total
                                ? t("downloading", { p: Math.round(((installing.received || 0) / installing.total) * 100) })
                                : t("installing") }) })), !installed && !installingNow && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: async () => {
                                const r = await installApp();
                                if (!r.started)
                                    toast(t("install_start_failed"), errText(r));
                            }, children: t("install_btn") }) })), installed && update && !installingNow && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: async () => {
                                const r = await installApp();
                                if (!r.started)
                                    toast(t("update_start_failed"), errText(r));
                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [SP_JSX.jsx(FaArrowUp, {}), " ", t("update_btn", { latest: update.latest, current: update.current || "?" })] }) }) })), installed && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: async () => {
                                const r = running ? await stopService() : await startService();
                                if (!r.ok)
                                    toast(running ? t("stop_failed") : t("launch_failed"), errText(r));
                                refreshState();
                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [running ? SP_JSX.jsx(FaStop, {}) : SP_JSX.jsx(FaPlay, {}), running ? t("stop_service") : t("start_service")] }) }) })), state?.hostMode !== "ondemand" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t("autostart"), checked: !!state?.autostart, onChange: async (v) => {
                                await setAutostart(v);
                                refreshState();
                            } }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ToggleField, { label: t("keep_background"), checked: state?.hostMode !== "ondemand", onChange: async (v) => {
                                await setHostMode(v ? "always" : "ondemand");
                                refreshState();
                            } }) }), state?.hostMode === "ondemand" && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { fontSize: 12, opacity: 0.6 }, children: t("ondemand_note") }) }))] }), SP_JSX.jsxs(DFL.PanelSection, { title: t("pairing_title"), children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs("div", { style: { fontSize: 13, lineHeight: 1.5, opacity: 0.85 }, children: [t("pairing_step1"), SP_JSX.jsx("br", {}), t("pairing_step2"), SP_JSX.jsx("br", {}), t("pairing_step3")] }) }), installed && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => launchPairingUI(state?.appPath || "", refreshState), children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [SP_JSX.jsx(FaMobileAlt, {}), " ", t("pairing_btn")] }) }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { fontSize: 12, opacity: 0.6 }, children: t("pairing_fallback") }) })] }), SP_JSX.jsxs(DFL.PanelSection, { title: t("language_title"), children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Dropdown, { rgOptions: [
                                { data: "auto", label: t("lang_auto") },
                                { data: "zh", label: t("lang_zh") },
                                { data: "en", label: t("lang_en") },
                            ], selectedOption: state?.lang || "auto", onChange: async (o) => {
                                const v = o.data;
                                await setLangChoice(v);
                                if (v === "auto")
                                    setLang(await detectSystem());
                                else
                                    setLang(v);
                                refreshState();
                            } }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }, children: [SP_JSX.jsx("div", { style: { fontSize: 12, opacity: 0.7 }, children: t("contact_author") }), SP_JSX.jsxs("div", { style: { display: "flex", gap: 12 }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { width: 34, minWidth: 34, padding: "6px 0", justifyContent: "center" }, onClick: () => openExternal(REPO_URL), children: SP_JSX.jsx("span", { title: t("link_github"), style: { display: "inline-flex" }, children: SP_JSX.jsx(FaGithub, {}) }) }), SP_JSX.jsx(DFL.DialogButton, { style: { width: 34, minWidth: 34, padding: "6px 0", justifyContent: "center" }, onClick: () => openExternal(BILI_URL), children: SP_JSX.jsx("span", { title: t("link_bilibili"), style: { display: "inline-flex" }, children: SP_JSX.jsx(FaBilibili, {}) }) })] })] }) })] })] }));
}
var index = definePlugin(() => {
    return {
        name: "NectarLink",
        titleView: SP_JSX.jsx("div", { className: DFL.staticClasses.Title, children: "NectarLink" }),
        content: SP_JSX.jsx(Content, {}),
        icon: SP_JSX.jsx(FaMobileAlt, {}),
        onDismount() { },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
