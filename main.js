const { app, BrowserWindow, ipcMain, shell, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn, execSync } = require('child_process');

app.setPath('userData', path.join(app.getPath('appData'), 'DocToolsUserData'));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('lang', 'pt-BR');

let mainWindow;

const instaladorAtualizadoPath = "Z:\\Temporario\\DocTools\\DocTools.exe";
const flagAtualizacaoPath = path.join(app.getPath('userData'), 'atualizacao_pendente.json');

function obterVersaoDoExecutavel(filePath) {
  try {
    const command = `powershell -Command "(Get-Item \\"${filePath}\\").VersionInfo.ProductVersion"`;
    return execSync(command).toString().trim();
  } catch (error) {
    console.error('Erro ao obter versão do instalador:', error);
    return null;
  }
}

function compararVersoes(v1, v2) {
  const a = v1.split('.').map(Number);
  const b = v2.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const num1 = a[i] || 0;
    const num2 = b[i] || 0;
    if (num1 > num2) return 1;
    if (num1 < num2) return -1;
  }
  return 0;
}

function checarAtualizacaoDisponivel() {
  if (!fs.existsSync(instaladorAtualizadoPath)) return null;

  const versaoAtual = app.getVersion();
  const versaoInstalador = obterVersaoDoExecutavel(instaladorAtualizadoPath);
  if (!versaoInstalador) return null;

  if (fs.existsSync(flagAtualizacaoPath)) {
    try {
      const flag = JSON.parse(fs.readFileSync(flagAtualizacaoPath, 'utf8'));
      if (flag.versaoAtualizada === versaoInstalador) {
        console.log("Atualização já solicitada anteriormente.");
        return null;
      }
    } catch (e) {
      console.warn("Erro ao ler flag de atualização:", e);
    }
  }

  if (compararVersoes(versaoInstalador, versaoAtual) > 0) {
    return versaoInstalador;
  }

  return null;
}

function executarAtualizacao(versaoInstalador) {
  fs.writeFileSync(flagAtualizacaoPath, JSON.stringify({ versaoAtualizada: versaoInstalador }));

  const batPath = path.join(os.tmpdir(), 'atualizador_doc_tools.bat');
  const batContent = `
@echo off
timeout /t 3 >nul
taskkill /IM DocTools.exe /F >nul 2>&1
start "" "${instaladorAtualizadoPath}"
  `;
  fs.writeFileSync(batPath, batContent, 'utf8');

  spawn('cmd.exe', ['/c', batPath], {
    detached: true,
    stdio: 'ignore'
  }).unref();

  app.quit();
}

async function createWindow() {
  const splash = new BrowserWindow({
    width: 300,
    height: 400,
    frame: false,
    alwaysOnTop: false,
    resizable: false,
    show: true,
  });

  splash.loadFile(path.join(__dirname, 'splash.html'));

  const appCachePath = path.join(app.getPath('userData'), 'Cache');
  try {
    if (fs.existsSync(appCachePath)) {
      fs.rmSync(appCachePath, { recursive: true, force: true });
    }
  } catch (error) {
    console.error("Erro ao limpar o cache:", error);
  }

  app.commandLine.appendSwitch('disable-http-cache');
  app.commandLine.appendSwitch('disable-gpu-memory-buffer-compositor-resources');
  app.commandLine.appendSwitch('disable-gpu');
  app.commandLine.appendSwitch('disable-software-rasterizer');
  app.commandLine.appendSwitch('disable-extensions');

  mainWindow = new BrowserWindow({
    width: 600,
    height: 775,
    icon: path.join(__dirname, 'icon.ico'),
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webgl: false,
      backgroundThrottling: false,
      spellcheck: true,
    },
  });

  try {
    await mainWindow.loadFile(path.join(__dirname, 'DocTools.html'));
  } catch (err) {
    console.error("Erro ao carregar HTML:", err);
    splash.close();
    return;
  }

  setTimeout(() => {
    splash.close();
    mainWindow.show();
    console.log("Janela principal exibida.");
  }, 500);

  mainWindow.on('closed', () => {
    mainWindow = null;
    console.log("Janela fechada.");
  });

  mainWindow.webContents.on('new-window', (event, url) => {
    event.preventDefault();
    console.log(`Bloqueando abertura de nova janela: ${url}`);
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url !== mainWindow.webContents.getURL()) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    const isReload =
      input.type === 'keyDown' &&
      (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r') || (input.meta && input.key.toLowerCase() === 'r'));
    if (isReload) {
      event.preventDefault();
      mainWindow.reload();
    }
  });

  mainWindow.webContents.on('context-menu', (event, params) => {
    const menu = [];

    if (params.misspelledWord && params.dictionarySuggestions.length > 0) {
      for (const suggestion of params.dictionarySuggestions) {
        menu.push({
          label: suggestion,
          click: () => {
            mainWindow.webContents.replaceMisspelling(suggestion);
          }
        });
      }
      menu.push({ type: 'separator' });
    }

    menu.push(
      ...[
        { label: 'Copiar', role: 'copy', enabled: params.editFlags.canCopy },
        { label: 'Colar', role: 'paste', enabled: params.editFlags.canPaste },
        { label: 'Cortar', role: 'cut', enabled: params.editFlags.canCut },
        { type: 'separator' },
        { label: 'Selecionar tudo', role: 'selectAll' }
      ]
    );

    Menu.buildFromTemplate(menu).popup();
  });

  setInterval(() => {
    const memoryUsage = process.memoryUsage();
    console.log('Uso de memória:', `RSS: ${Math.round(memoryUsage.rss / 1024 / 1024)}MB`);
  }, 60000);
}

// Inicialização
app.whenReady().then(() => {
  console.log("App iniciado.");

  try {
    if (fs.existsSync(flagAtualizacaoPath)) {
      const flag = JSON.parse(fs.readFileSync(flagAtualizacaoPath, 'utf8'));
      if (flag.versaoAtualizada === app.getVersion()) {
        fs.unlinkSync(flagAtualizacaoPath);
        console.log("Flag de atualização removida.");
      }
    }
  } catch (e) {
    console.warn("Erro ao limpar flag de atualização:", e);
  }

  const novaVersao = checarAtualizacaoDisponivel();

  if (novaVersao) {
    dialog.showMessageBox({
      type: 'info',
      buttons: ['Atualizar agora', 'Cancelar'],
      defaultId: 0,
      cancelId: 1,
      title: 'Atualização disponível',
      message: `Uma nova versão ${novaVersao} do DocTools está disponível.`,
      detail: 'Deseja instalar a atualização agora?',
    }).then(result => {
      if (result.response === 0) {
        executarAtualizacao(novaVersao);
      } else {
        createWindow();
      }
    });
  } else {
    createWindow();
  }
});

// Controle de janela
ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
