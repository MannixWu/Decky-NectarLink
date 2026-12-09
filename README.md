# Decky NectarLink

[English](README.en.md)

Steam Deck / SteamOS 上的 [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) 插件，为 [NectarLink](https://github.com/thtbee/nectarlink) 提供轻量 Quick Access 面板：不跑完整客户端，只在后台托管 NectarLink 主机进程，面板负责配对、发送与接收管理。

NectarLink 原项目：[thtbee/nectarlink](https://github.com/thtbee/nectarlink)。本仓库只是它的 Decky 插件 companion，不包含 NectarLink 本体代码；主机核心由插件内下载自原项目 Releases。

## 功能

- 设备列表：在线状态、连接方式（局域网/USB/中继/蓝牙）、电量
- 发送文件（内置文件浏览器）、发送本机剪贴板、发送最新 Steam 截图、响铃找设备
- 接收历史：最近接收的文件与剪贴板；收到剪贴板弹通知并可查看/写入本机
- 一键打开接收文件夹（游戏模式经临时 Steam 快捷方式启动 Dolphin）
- 首次配对：游戏模式内直接启动配对界面（临时快捷方式，自动暂停/恢复后台）
- 后台管理：启动/停止、随插件自启、**按需模式**（关面板约 60 秒后自动停后台，投屏/传输进行中延后；开面板自动恢复）
- 投屏保活：保持 portal 会话，避免退出投屏时 gamescope 崩溃
- 中英国际化：默认跟随 Steam 客户端语言，面板底部可手动切换
- 主机核心自升级：面板内检查并安装新版 NectarLink（来源为原项目 Releases）

## 安装

1. 安装 Decky Loader。
2. 从 [Releases](https://github.com/MannixWu/Decky-NectarLink/releases) 下载 `decky-nectarlink.zip`。
3. Decky 设置 → 从 ZIP 安装插件（或解压到 `~/homebrew/plugins/NectarLink`）。
4. 重启插件加载器后，QAM 中出现 NectarLink；首次使用点"下载并安装 NectarLink"获取主机核心（约 66 MB）。

## 使用

- 首次配对：面板"首次配对"→ 启动配对界面 → 手机 NectarLink 扫码 → 关闭窗口后后台自动恢复。
- 按需模式：设置中关闭"后台常驻"。关闭面板约 60 秒后主机停止（手机显示离线），打开面板或操作时自动启动；投屏/传输进行中会延后停止。
- 数据目录：`~/homebrew/data/NectarLink`（设置、日志、主机核心、接收文件夹入口脚本）。

## 已知限制

- 游戏模式不绘制鼠标指针：投屏时手机侧看不到 Deck 的指针（SteamOS 限制）。
- 游戏模式没有完整的系统剪贴板服务，写入本机剪贴板可能失败（桌面模式正常）。
- 投屏由手机端发起；插件仅负责保活与退出保护。

## 构建

```sh
npm install
npm run build      # tsc --noEmit && rollup -c
```

产物 `dist/index.js` 与 `main.py`、`plugin.json` 等打包为 `decky-nectarlink.zip` 即为可安装插件包。

## 测试设备

- Steam Deck（SteamOS 3 holo，游戏模式与桌面模式均测）
- Redmi K60 Ultra（Android，NectarLink 手机端）
- Windows PC（NectarLink 桌面端，局域网连接）

## 链接

- NectarLink 原项目 / Upstream: <https://github.com/thtbee/nectarlink>
- 本插件仓库 / This plugin: <https://github.com/MannixWu/Decky-NectarLink>
- 作者 B 站 / Author's Bilibili: <https://space.bilibili.com/129385800>