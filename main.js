const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

// Ruta segura en Windows (usualmente en AppData) para no requerir permisos de administrador
const dataPath = path.join(app.getPath('userData'), 'plan_karel_2026.json');

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        title: "Plan Financiero 2026/2027",
        autoHideMenuBar: true,
        webPreferences: {
            // Aquí conectamos el puente de seguridad que acabas de crear
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    win.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();

    // Buscar actualizaciones silenciosamente en segundo plano
    autoUpdater.checkForUpdatesAndNotify();

    // Escuchar eventos del actualizador para saber qué está pasando
    autoUpdater.on('checking-for-update', () => {
        console.log('Buscando actualizaciones...');
    });

    autoUpdater.on('update-available', (info) => {
        dialog.showMessageBox({
            type: 'info',
            title: 'Actualización detectada',
            message: `¡Se encontró la versión ${info.version}! Descargando en segundo plano...`
        });
    });

    autoUpdater.on('update-not-available', (info) => {
        console.log('Tienes la versión más reciente.');
    });

    autoUpdater.on('error', (err) => {
        dialog.showErrorBox('Error en el actualizador', err == null ? "Desconocido" : (err.stack || err).toString());
    });

    autoUpdater.on('update-downloaded', (info) => {
        dialog.showMessageBox({
            type: 'info',
            title: 'Actualización lista',
            message: 'La descarga ha terminado. La aplicación se reiniciará ahora para aplicar los cambios.'
        }).then(() => {
            autoUpdater.quitAndInstall(); // Esto fuerza el reinicio y la instalación
        });
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// --- LÓGICA DE PERSISTENCIA (BACKEND) ---

// Escucha cuando el HTML pide GUARDAR
ipcMain.handle('guardar-datos', (event, data) => {
    try {
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
        return { success: true, message: 'Datos guardados correctamente.' };
    } catch (error) {
        console.error("Error al guardar:", error);
        return { success: false, error: error.message };
    }
});

// Escucha cuando el HTML pide CARGAR al abrir la app
ipcMain.handle('cargar-datos', () => {
    try {
        if (fs.existsSync(dataPath)) {
            const rawData = fs.readFileSync(dataPath);
            return JSON.parse(rawData);
        }
        return null; // Retorna null si es la primera vez que abres la app
    } catch (error) {
        console.error("Error al leer:", error);
        return null;
    }
});

// Escucha el botón de Buscar Parches
ipcMain.handle('buscar-actualizacion', () => {
    autoUpdater.checkForUpdatesAndNotify();
    return true;
});