# AISim WhiteHat — Companion App

Menubar (tray) app for quick access to scan and dashboard. Inspired by OpenClaw Companion App.

## Features

- **Quick Scan** — Scan current directory from menubar
- **Directory Select** — Choose any directory to scan
- **Dashboard Link** — Quick access to web dashboard
- **Cross-platform** — macOS, Windows, Linux

## Run in Development

```bash
cd app
npm install
npm start
```

## Build

Build for your platform:

```bash
# macOS
npm run build:mac
# → dist/AISim WhiteHat-1.0.0.dmg

# Windows
npm run build:win
# → dist/ NSIS installer and portable

# Linux
npm run build:linux
# → dist/ AppImage
```

## Assets

Place in `assets/`:

| File | Size | Description |
|------|------|-------------|
| `tray.png` | 16×16 or 32×32 | Menubar icon (required) |
| `icon.icns` | 512×512 | macOS app icon |
| `icon.ico` | 256×256 | Windows app icon |
| `icon.png` | 512×512 | Linux app icon |

### Creating Icons

```bash
# From a 512x512 PNG source:

# macOS icns
mkdir icon.iconset
sips -z 16 16 icon.png --out icon.iconset/icon_16x16.png
sips -z 32 32 icon.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32 icon.png --out icon.iconset/icon_32x32.png
sips -z 64 64 icon.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128 icon.png --out icon.iconset/icon_128x128.png
sips -z 256 256 icon.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256 icon.png --out icon.iconset/icon_256x256.png
sips -z 512 512 icon.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512 icon.png --out icon.iconset/icon_512x512.png
iconutil -c icns icon.iconset

# Windows ico (requires ImageMagick)
convert icon.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico

# Tray icon
sips -z 32 32 icon.png --out tray.png
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl+Shift+S` | Quick scan current directory |
| `Cmd/Ctrl+Q` | Quit |
| Double-click tray | Open dashboard |

## Menu Items

1. **Quick Scan (Current Directory)** — Runs `whitehat scan` in terminal
2. **Scan Directory...** — Opens directory picker, then scans
3. **Open Dashboard** — Opens web dashboard
4. **Upload & Scan** — Opens web scan interface
5. **View Agents** — Opens agents documentation
6. **Documentation** — Opens docs
7. **Open whitehack.aisim.app** — Opens main website
8. **About** — Shows version and info
9. **Quit** — Exits the app

## Requirements

- **WhiteHat CLI** — For local scanning (optional)
  ```bash
  curl -fsSL https://whitehack.aisim.app/install.sh | bash
  ```

Without the CLI, local scan options will redirect to the web interface.

## License

MIT
