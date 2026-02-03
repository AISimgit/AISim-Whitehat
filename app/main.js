const { app, Tray, Menu, shell, BrowserWindow, nativeImage, dialog } = require("electron");
const path = require("path");
const { exec } = require("child_process");

const SITE_URL = "https://whitehat.aisim.app";
let tray = null;
let scanWindow = null;

function createTray() {
  // Create tray icon - use nativeImage for better cross-platform support
  const iconPath = path.join(__dirname, "assets", "tray.png");
  const icon = nativeImage.createFromPath(iconPath);

  // Resize for proper menubar display
  const resizedIcon = icon.resize({ width: 16, height: 16 });
  resizedIcon.setTemplateImage(true); // macOS template image support

  tray = new Tray(resizedIcon);
  tray.setToolTip("AISim WhiteHat — AI Agent Security");

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "AISim WhiteHat",
      enabled: false,
    },
    { type: "separator" },
    {
      label: "Quick Scan (Current Directory)",
      accelerator: "CmdOrCtrl+Shift+S",
      click: () => runLocalScan(),
    },
    {
      label: "Scan Directory...",
      click: () => selectAndScan(),
    },
    { type: "separator" },
    {
      label: "Open Dashboard",
      click: () => shell.openExternal(`${SITE_URL}/dashboard`),
    },
    {
      label: "Upload & Scan",
      click: () => shell.openExternal(`${SITE_URL}/scan`),
    },
    {
      label: "View Agents",
      click: () => shell.openExternal(`${SITE_URL}/agents`),
    },
    { type: "separator" },
    {
      label: "Documentation",
      click: () => shell.openExternal(`${SITE_URL}/docs`),
    },
    {
      label: "Open whitehat.aisim.app",
      click: () => shell.openExternal(SITE_URL),
    },
    { type: "separator" },
    {
      label: "About",
      click: () => showAbout(),
    },
    {
      label: "Quit",
      accelerator: "CmdOrCtrl+Q",
      click: () => app.quit(),
    },
  ]);

  tray.setContextMenu(contextMenu);

  // Click behavior
  tray.on("click", () => {
    tray.popUpContextMenu();
  });

  // Double-click opens dashboard
  tray.on("double-click", () => {
    shell.openExternal(`${SITE_URL}/dashboard`);
  });
}

function runLocalScan() {
  const cwd = process.cwd();

  // Check if whitehat CLI is installed
  exec("which whitehat || where whitehat", (error) => {
    if (error) {
      dialog.showMessageBox({
        type: "info",
        title: "Install CLI",
        message: "WhiteHat CLI not found",
        detail: "Install the CLI first:\n\ncurl -fsSL https://whitehat.aisim.app/install.sh | bash",
        buttons: ["Open Install Page", "Cancel"],
      }).then((result) => {
        if (result.response === 0) {
          shell.openExternal(`${SITE_URL}/docs/install`);
        }
      });
      return;
    }

    // Run scan in terminal
    const command = process.platform === "darwin"
      ? `osascript -e 'tell app "Terminal" to do script "cd ${cwd} && whitehat scan"'`
      : process.platform === "win32"
        ? `start cmd /k "cd ${cwd} && whitehat scan"`
        : `x-terminal-emulator -e "cd ${cwd} && whitehat scan"`;

    exec(command, (err) => {
      if (err) {
        dialog.showErrorBox("Scan Error", `Failed to start scan: ${err.message}`);
      }
    });
  });
}

function selectAndScan() {
  dialog.showOpenDialog({
    title: "Select Directory to Scan",
    properties: ["openDirectory"],
  }).then((result) => {
    if (!result.canceled && result.filePaths.length > 0) {
      const targetDir = result.filePaths[0];

      exec("which whitehat || where whitehat", (error) => {
        if (error) {
          shell.openExternal(`${SITE_URL}/scan`);
          return;
        }

        const command = process.platform === "darwin"
          ? `osascript -e 'tell app "Terminal" to do script "whitehat scan \\"${targetDir}\\""'`
          : process.platform === "win32"
            ? `start cmd /k "whitehat scan "${targetDir}""`
            : `x-terminal-emulator -e "whitehat scan '${targetDir}'"`;

        exec(command);
      });
    }
  });
}

function showAbout() {
  dialog.showMessageBox({
    type: "info",
    title: "About AISim WhiteHat",
    message: "AISim WhiteHat v1.0.0",
    detail: `AI Agent Security Platform

Prevent the next Moltbook.
Five agents. One scan.

Database Guardian • API Sentinel
Rate Limit Enforcer • Auth Validator
Secrets Scanner

https://whitehat.aisim.app`,
    buttons: ["OK", "Visit Website"],
  }).then((result) => {
    if (result.response === 1) {
      shell.openExternal(SITE_URL);
    }
  });
}

// App lifecycle
app.whenReady().then(() => {
  createTray();
});

// macOS: hide from dock when using tray-only
if (app.dock) {
  app.dock.hide();
}

app.on("window-all-closed", (e) => {
  e.preventDefault();
});

// Prevent app from quitting when all windows are closed
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    // Tray-only app, no window needed
  }
});
