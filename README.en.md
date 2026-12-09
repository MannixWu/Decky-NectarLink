# Decky NectarLink

[中文](README.md)

A [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) plugin for Steam Deck / SteamOS that provides a lightweight Quick Access panel for [NectarLink](https://github.com/thtbee/nectarlink): no full desktop client — the plugin hosts the NectarLink headless backend and handles pairing, sending and receive history from the QAM.

Upstream project: [thtbee/nectarlink](https://github.com/thtbee/nectarlink). This repository is only a Decky companion plugin and contains no NectarLink core code; the host binary is downloaded in-plugin from the upstream Releases.

## Features

- Device list: online status, link type (LAN/USB/relay/Bluetooth), battery
- Send files (built-in file browser), send local clipboard, send latest Steam screenshot, ring a device
- Receive history: recent files and clipboards; clipboard arrivals raise a toast and can be viewed / written locally
- One-tap open of the received folder (Dolphin via a temporary Steam shortcut in game mode)
- First-time pairing: launch the pairing UI inside game mode (temporary shortcut, service auto pause/resume)
- Service control: start/stop, autostart with plugin, **on-demand mode** (stops ~60s after the panel closes, delayed while mirroring/transferring; resumes when the panel opens)
- Screencast keepalive: holds the portal session so leaving a mirror does not crash gamescope
- zh/en i18n: follows the Steam client language by default, manual override at the panel bottom
- Host self-update: check and install new NectarLink versions from upstream Releases

## Install

1. Install Decky Loader.
2. Download `decky-nectarlink.zip` from [Releases](https://github.com/MannixWu/Decky-NectarLink/releases).
3. Decky settings → install plugin from ZIP (or extract to `~/homebrew/plugins/NectarLink`).
4. Restart the plugin loader; NectarLink appears in the QAM. On first use tap "Download & install NectarLink" to fetch the host core (~66 MB).

## Usage

- First-time pairing: panel "First-time pairing" → launch pairing UI → scan the QR with NectarLink on your phone → close the window and the service resumes.
- On-demand mode: turn off "Keep running in background". The host stops ~60s after the panel closes (phone shows offline) and starts again when you open the panel or act; mirroring/transfers delay the stop.
- Data directory: `~/homebrew/data/NectarLink` (settings, logs, host core, received-folder launcher script).

## Known limitations

- Game mode never draws a mouse cursor: the phone side cannot see the Deck pointer while mirroring (SteamOS limitation).
- Game mode lacks a full system clipboard service; writing to the local clipboard may fail (desktop mode works).
- Mirroring is initiated from the phone; the plugin only provides keepalive and exit protection.

## Build

```sh
npm install
npm run build      # tsc --noEmit && rollup -c
```

Bundle `dist/index.js` together with `main.py`, `plugin.json`, etc. into `decky-nectarlink.zip` — that is the installable plugin package.

## Tested devices

- Steam Deck (SteamOS 3 holo, both game mode and desktop mode)
- Redmi K60 Ultra (Android, NectarLink phone client)
- Windows PC (NectarLink desktop client, LAN link)

## Links

- Upstream NectarLink: <https://github.com/thtbee/nectarlink>
- This plugin: <https://github.com/MannixWu/Decky-NectarLink>
- Author's Bilibili: <https://space.bilibili.com/129385800>