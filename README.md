# TerminalFinancieroPro

Plan Financiero y Simulador DCA.

## ¿Qué es TerminalFinancieroPro?

**TerminalFinancieroPro** es una herramienta financiera personal de escritorio diseñada para gestionar flujos de caja, simular compras mediante ahorros progresivos (DCA) y mantener un control estricto de tu portafolio de inversión. Está construida usando **Electron**, permitiendo persistencia de datos local de manera segura y actualizaciones automáticas.

### Características Principales

* **Consola Central (Dashboard):** 
  * **Gestión de Quincenas:** Registra tu flujo bruto quincenal y liquídalo descontando gastos fijos para calcular el capital libre real.
  * **Balance de Portafolio:** Visualiza de forma interactiva la distribución de tus activos en ETFs, Oro, Criptomonedas y Dólares (USD).
  * **Seguimiento Histórico:** Gráficos que trazan la curva de depósitos totales y crecimiento del patrimonio a través del tiempo.
  * **Simulador de Objetivos:** Añade metas financieras (ej. compras grandes) y el sistema calculará automáticamente la viabilidad y cuántas quincenas necesitas sacrificar de tu capital libre para alcanzarlas sin endeudarte.
  * **Visualizador de Mercado:** Integración en tiempo real con TradingView para revisar activos financieros clave.
  * **Control Fiscal y de Riesgo:** Monitor del fondo de emergencia y barra de seguimiento del umbral fiscal tributario (DIAN) para no pasarse del tope legal.
* **Módulo de Gastos Variables:**
  * Registro rápido de egresos organizados por etiquetas/categorías.
  * Visualización del consumo mediante gráficos de barras para diagnosticar rápidamente fugas de capital en la quincena actual.
* **Personalización y Accesibilidad:**
  * Soporte nativo para modo Oscuro y Claro.
  * Selector dinámico del color de acento de toda la interfaz gráfica.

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
