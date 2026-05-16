const { contextBridge, ipcRenderer } = require('electron');

// Exponemos una API segura y controlada a tu index.html
contextBridge.exposeInMainWorld('sistemaFinanciero', {
    guardar: (datos) => ipcRenderer.invoke('guardar-datos', datos),
    cargar: () => ipcRenderer.invoke('cargar-datos'),
    consultarMercado: () => ipcRenderer.invoke('obtener-precios'),
    buscarActualizacion: () => ipcRenderer.invoke('buscar-actualizacion')
});