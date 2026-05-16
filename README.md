# TerminalFinancieroPro

Plan Financiero y Simulador DCA.

## Manual de Instalación

Existen dos formas de instalar y usar **TerminalFinancieroPro**: descargando el instalador para usar la aplicación directamente o instalando desde el código fuente para desarrollo.

### Opción 1: Instalación para Usuarios (Recomendado)

Si solo deseas usar la aplicación para gestionar tu plan financiero, sigue estos pasos:

1. Ve a la sección de [Releases del repositorio en GitHub](https://github.com/Karel2710/TerminalFinancieroPro/releases).
2. Busca la versión más reciente disponible.
3. Descarga el archivo de instalación para Windows (el archivo termina en `.exe`, por ejemplo `TerminalFinancieroPro-Setup-1.1.1.exe`).
4. Haz doble clic en el archivo descargado para iniciar la instalación.
5. Sigue las breves instrucciones del asistente.
6. ¡Listo! Ya puedes abrir y usar la aplicación. La aplicación cuenta con actualizaciones automáticas, por lo que te mantendrás siempre en la última versión.

### Opción 2: Instalación para Desarrolladores

Si deseas explorar el código, modificarlo o probarlo localmente:

**Requisitos previos:**
* Tener [Node.js](https://nodejs.org/) instalado.
* Tener Git instalado.

**Pasos:**
1. Clona el repositorio en tu equipo:
   ```bash
   git clone https://github.com/Karel2710/TerminalFinancieroPro.git
   ```
2. Accede a la carpeta del proyecto:
   ```bash
   cd TerminalFinancieroPro
   ```
3. Instala las dependencias necesarias:
   ```bash
   npm install
   ```
4. Ejecuta la aplicación en modo desarrollo:
   ```bash
   npm start
   ```

### Empaquetado (Build)

Para generar un nuevo instalador para Windows después de realizar cambios, ejecuta el siguiente comando:
```bash
npm run build
```
El nuevo instalador `.exe` será generado y lo podrás encontrar en la carpeta `dist/`.
