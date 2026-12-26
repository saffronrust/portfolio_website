---
title: "Kindle Voyage E-Ink Desk Dashboard"
summary: "Lightweight Windows-hosted E-Ink desk dashboard for a repurposed Kindle Voyage (1448×1072, 300 PPI) featuring PC telemetry, live SMTC media with dithered cover art, localized weather, Gmail alerts, and smart auto-sleep."
category: "Embedded & Tools"
year: "2026"
order: 10
featured: false
repoUrl: "https://github.com/saffronrust/kindle-dashboard"
icon: "default"
tags:
  - "Python"
  - "Pillow"
  - "E-Ink"
  - "Windows SMTC"
  - "KUAL"
highlights:
  - "1448×1072 (300 PPI) 16-level grayscale renderer in Light & Dark themes with CJK typography"
  - "Live PC telemetry (CPU, GPU via nvidia-smi, RAM, network Mbps/ping) with Gaming Mode peak-temp tracking"
  - "Zero-API-key Spotify/YouTube/Chrome media panel via Windows SMTC with Floyd-Steinberg dithered album art"
  - "Smart 20-byte /api/version poller, Kindle battery readout, Gmail unread swap, and lock/shutdown auto-sleep"
---

## Overview

**Kindle Voyage E-Ink Desk Dashboard** repurposes a **Kindle Voyage (`NM460GZ`, 1448 × 1072 landscape, 300 PPI)** as a quiet, glanceable second screen beside a Windows monitor.

Instead of pushing heavy web apps onto an aging E-Ink browser, a lightweight Python server on the Windows host collects telemetry, renders crisp 16-level grayscale PNG frames with Pillow, and serves them over the local network to a tiny shell client on the Kindle.

## Key Features

- **1448 × 1072 Light & Dark E-Ink Renderer (`renderer.py`):** Tuned for 300 PPI pure black-and-white / 16-level grayscale output, selectable straight from the Kindle's KUAL menu, with built-in Japanese, Chinese, and Korean (CJK) typography via Windows' Yu Gothic / Malgun Gothic fonts.
- **Clock, Date & Localized Weather:** Giant 12-hour clock (`--24h` optional), date, and live weather pill (temperature, condition, humidity) powered by Open-Meteo with zero API keys — pinned via `weather_config.json` so VPNs never shift your city.
- **Live Media via Windows SMTC:** Pulls track title, artist, album, playback status, interpolated progress bar, and 16-level **Floyd-Steinberg dithered** cover art from Spotify, YouTube, Chrome, or any Windows Media Control session — no Spotify API keys or OAuth needed.
- **Gmail Unread Alerts & Idle Swap:** Polls read-only IMAP over SSL every 60 seconds (local `gmail_config.json`, gitignored). Shows an unread badge in the top bar and swaps the media card to a 3-email inbox preview whenever nothing is playing.
- **PC Telemetry & Gaming Mode:** Real-time CPU (load, temp, package wattage, clock via LibreHardwareMonitor), GPU (load, temp, wattage, VRAM via `nvidia-smi`), RAM, and network (`↓/↑ Mbps`, ping latency, session RX/TX). Automatically flags **Gaming Mode** (GPU load ≥ 35% or power ≥ 65 W) and tracks session peak CPU/GPU temperatures.
- **Mute & Battery Badges:** Live `MIC MUTED` and `VOL MUTED` pills via Windows Core Audio (`pycaw`), plus the Kindle's own battery percentage, `CHG`, and `LOW` (≤ 20%) indicators.

## Smart Refresh & Auto-Sleep

To avoid unnecessary E-Ink flashes and battery drain, the Kindle client polls a lightweight 20-byte `GET /api/version` endpoint every **3 seconds** and only fetches/redraws `GET /dashboard.png` when meaningful state changes (minute tick, track change, new email, mute toggle, or load/temp shift).

When the host PC locks (`Win+L`) or shuts down, the server signals via `X-Kindle-Sleep` so the Kindle automatically sleeps and wakes back up when the PC returns.

## Architecture & Deployment

- **Host (`server.py`, `collectors.py`, `renderer.py`):** Launches visibly with `start.bat` or invisibly at login via `start_silent.vbs` (`pythonw.exe` in `shell:startup`), with `restart_server.bat` and `remove_autostart.bat` helpers.
- **Kindle Client (Jailbroken — Recommended):** Drop-in **KUAL** extension (`kindle/extensions/desk-dashboard/`) for one-tap Light/Dark fullscreen mode on jailbroken Kindles (e.g., WinterBreak + Hotfix + MRPI + KUAL), plus a standalone SSH script (`kindle/dashboard.sh`).
- **Quick Preview (No Jailbreak):** Visit `http://<PC_IP>:8080/kindle` in the Kindle Experimental Browser (with `~ds` to disable sleep), or preview inside a Kindle bezel on desktop at `http://localhost:8080/`.

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /` or `/preview` | Live PC browser preview inside a Kindle bezel |
| `GET /dashboard.png` | Rendered `1448×1072` grayscale PNG (`?rotate=270&theme=dark&bat=82&chg=0`) |
| `GET /api/version` | Lightweight change-detection hash + `X-Kindle-Sleep` header |
| `GET /api/state` | Current telemetry, weather, media, audio, and Gmail state as JSON |
| `GET /kindle` | Preloaded auto-swapping browser view for non-jailbroken Kindles |
