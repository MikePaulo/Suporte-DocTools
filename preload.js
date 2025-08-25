const { contextBridge, clipboard, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

contextBridge.exposeInMainWorld('electronAPI', {
  copyHTML: (html) => clipboard.write({ html }),
  copyImageFromDataURL: (dataURL) => {
    const image = nativeImage.createFromDataURL(dataURL);
    clipboard.writeImage(image);
  },
  convertImageToBase64: (relativePath) => {
    try {
      const imagePath = path.join(__dirname, relativePath);
      const ext = path.extname(imagePath).substring(1);
      const fileData = fs.readFileSync(imagePath);
      const base64 = fileData.toString('base64');
      return `data:image/${ext};base64,${base64}`;
    } catch (e) {
      console.error("Erro ao converter imagem:", e);
      return null;
    }
  }
});

document.getElementById('min-btn').addEventListener('click', () => {
  window.electron.ipcRenderer.send('minimize-window');
});


document.getElementById('close-btn').addEventListener('click', () => {
  window.electron.ipcRenderer.send('close-window');
});