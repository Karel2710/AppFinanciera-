// ============================================
// TERMINAL FINANCIERO PRO - Lógica Principal
// renderer.js (separado desde v1.1.4)
// ============================================

// --- STATE CORE CONFIGURATION ---
const estadoInicial = {
  quincenaActual: 0,
  ingresosAcumulados: 0,
  transporteAcumulado: 0,
  fondoEmergencia: 0,
  inversiones: { acciones: 0, oro: 0, crypto: 0, usd: 0 },
  historialPatrimonio: [0],
  metas: [{ id: 1, nombre: "Equipamiento Línea Blanca", precio: 3330000 }],
  gastosQuincena: [],
  metaSeleccionadaId: null,
  ajustes: { colorAcento: '#D4AF37', tema: 'dark', volatilidadDesfase: 1.0 }
};

let estado = JSON.parse(JSON.stringify(estadoInicial));
const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
let charts = {};

// --- NAVEGACIÓN ENTRE PESTAÑAS ---
function cambiarVista(vistaId) {
  document.querySelectorAll('.view-content').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  document.getElementById(vistaId).classList.add('active');

  const activeBtn = vistaId === 'dashboard-view' 
    ? document.getElementById('btn-tab-dash') 
    : document.getElementById('btn-tab-gastos');
  if (activeBtn) activeBtn.classList.add('active');

  setTimeout(() => {
    if (vistaId === 'dashboard-view') {
      inicializarGraficoTV(document.getElementById('select-mercado').value);
      if (charts.historico) charts.historico.resize();
      if (charts.distribucion) charts.distribucion.resize();
    } else if (vistaId === 'gastos-view' && charts.gastos) {
      charts.gastos.resize();
      renderizarGraficoGastos();
    }
  }, 50);
}

// --- CARGA Y PERSISTENCIA ---
window.addEventListener('DOMContentLoaded', async () => {
  try {
    if (window.sistemaFinanciero) {
      const guardado = await window.sistemaFinanciero.cargar();
      if (guardado) {
        estado = { ...estadoInicial, ...guardado };
        if (!estado.gastosQuincena) estado.gastosQuincena = [];
        if (!estado.ajustes.volatilidadDesfase) estado.ajustes.volatilidadDesfase = 1.0;
      }
    }
  } catch (e) { console.error("Error cargando datos:", e); }

  aplicarTema(estado.ajustes.tema);
  inicializarGraficosJS();
  actualizarUI();
});

// --- CONFIGURACIÓN (MODAL) ---
const modal = document.getElementById('settings-modal');

document.getElementById('btn-open-settings').addEventListener('click', () => modal.classList.add('active'));
document.getElementById('btn-close-settings').addEventListener('click', () => modal.classList.remove('active'));

document.getElementById('select-theme').addEventListener('change', async (e) => {
  estado.ajustes.tema = e.target.value;
  aplicarTema(estado.ajustes.tema);
  Object.keys(charts).forEach(key => charts[key].destroy());
  inicializarGraficosJS();
  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

document.getElementById('input-accent-color').addEventListener('input', (e) => {
  estado.ajustes.colorAcento = e.target.value;
  document.documentElement.style.setProperty('--gold', e.target.value);
  if (charts.historico) { charts.historico.data.datasets[0].borderColor = e.target.value; charts.historico.update(); }
  if (charts.distribucion) { charts.distribucion.data.datasets[0].backgroundColor[1] = e.target.value; charts.distribucion.update(); }
});

document.getElementById('input-accent-color').addEventListener('change', async () => {
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

function aplicarTema(tema) {
  document.getElementById('select-theme').value = tema;
  if (tema === 'light') document.body.classList.add('light-mode');
  else document.body.classList.remove('light-mode');

  document.documentElement.style.setProperty('--gold', estado.ajustes.colorAcento);
  document.getElementById('input-accent-color').value = estado.ajustes.colorAcento;
  inicializarGraficoTV(document.getElementById('select-mercado').value);
}

document.getElementById('btn-check-updates').addEventListener('click', async () => {
  const btn = document.getElementById('btn-check-updates');
  btn.innerText = "Buscando...";
  if (window.sistemaFinanciero && window.sistemaFinanciero.buscarActualizacion) {
    await window.sistemaFinanciero.buscarActualizacion();
  }
  setTimeout(() => { btn.innerText = "Buscar Parches"; }, 2000);
});

// --- GASTOS VARIABLES ---
document.getElementById('btn-add-gasto').addEventListener('click', async () => {
  const tag = document.getElementById('gasto-tag').value.trim();
  const monto = parseFloat(document.getElementById('gasto-monto').value) || 0;

  if (!tag || monto <= 0) return alert("Ingresa un tag y monto válidos.");

  estado.gastosQuincena.push({ id: Date.now(), tag, monto });
  document.getElementById('gasto-tag').value = '';
  document.getElementById('gasto-monto').value = '';

  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

function eliminarGasto(id) {
  estado.gastosQuincena = estado.gastosQuincena.filter(g => g.id !== id);
  actualizarUI();
  setTimeout(async () => {
    if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
  }, 10);
}

// --- METAS ---
document.getElementById('btn-add-meta').addEventListener('click', async () => {
  const nombre = document.getElementById('meta-nombre').value.trim();
  const precio = parseFloat(document.getElementById('meta-precio').value) || 0;

  if (!nombre || precio <= 0) return alert("Asigna parámetros correctos.");

  estado.metas.push({ id: Date.now(), nombre, precio });
  document.getElementById('meta-nombre').value = '';
  document.getElementById('meta-precio').value = '';

  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

function quitarMeta(id, e) {
  e.stopPropagation();
  estado.metas = estado.metas.filter(m => m.id !== id);
  if (estado.metaSeleccionadaId === id) estado.metaSeleccionadaId = null;
  actualizarUI();
  setTimeout(async () => {
    if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
  }, 10);
}

function seleccionarMeta(id) {
  estado.metaSeleccionadaId = (estado.metaSeleccionadaId === id) ? null : id;
  actualizarUI();
}

// --- SIMULADOR DE METAS ---
function procesarCalculadoraMeta(capitalLibreBase) {
  const calcContainer = document.getElementById('calc-meta-content');
  if (!estado.metaSeleccionadaId) {
    calcContainer.innerHTML = `<p style="color: var(--gray);">Haz clic sobre una meta de la lista para calcular opciones temporales de ahorro.</p>`;
    return;
  }

  const meta = estado.metas.find(m => m.id === estado.metaSeleccionadaId);
  if (!meta) { estado.metaSeleccionadaId = null; return; }

  const baseAhorro = capitalLibreBase > 0 ? capitalLibreBase : 1058022;
  const qDefecto = Math.ceil(meta.precio / baseAhorro);

  calcContainer.innerHTML = `
    <div style="font-weight:bold; color:var(--white);">🎯 ${meta.nombre}</div>
    <div style="font-size:0.75rem; color:var(--gold-light);">Valor: ${formatter.format(meta.precio)}</div>
    
    <div style="margin-top:5px;">
      <label class="metric-title" style="font-size:0.65rem;">Ajustar Plazo Deseado:</label>
      <div class="flex-between" style="gap:10px;">
        <input type="range" id="range-plazo" min="1" max="48" value="${qDefecto}" style="width:70%; accent-color:var(--gold);">
        <span id="label-plazo" style="font-weight:bold; color:var(--gold);">${qDefecto} Qs</span>
      </div>
    </div>
    <div id="resultado-simulador" style="margin-top:6px; padding:8px; background:rgba(0,0,0,0.1); border-radius:8px; border:1px solid var(--glass-border); font-size:0.7rem; line-height:1.4;"></div>
  `;

  const slider = document.getElementById('range-plazo');
  const label = document.getElementById('label-plazo');
  const resBox = document.getElementById('resultado-simulador');

  function recalcularImpactoSlider(qs) {
    label.innerText = `${qs} Qs`;
    const cuota = meta.precio / qs;
    const pct = (cuota / baseAhorro) * 100;

    if (cuota > baseAhorro) {
      resBox.innerHTML = `<span style="color:var(--red)">⚠️ Plazo inviable. Exige ${formatter.format(cuota)} quincenales.</span>`;
    } else {
      resBox.innerHTML = `
        • Retención por Q: <strong>${formatter.format(cuota)}</strong><br>
        • Absorbe el <strong>${pct.toFixed(1)}%</strong> del excedente.<br>
        • Capital remanente: <strong>${formatter.format(baseAhorro - cuota)}</strong>
      `;
    }
  }

  slider.addEventListener('input', (e) => recalcularImpactoSlider(parseInt(e.target.value)));
  recalcularImpactoSlider(qDefecto);
}

// --- GRÁFICO DE GASTOS ---
function renderizarGraficoGastos() {
  if (!charts.gastos) return;

  const agrupados = {};
  estado.gastosQuincena.forEach(g => {
    const etiqueta = g.tag.toUpperCase();
    agrupados[etiqueta] = (agrupados[etiqueta] || 0) + g.monto;
  });

  charts.gastos.data.labels = Object.keys(agrupados);
  charts.gastos.data.datasets[0].data = Object.values(agrupados);
  charts.gastos.update();
}

// --- INICIALIZAR CHARTS ---
function inicializarGraficosJS() {
  const esClaro = estado.ajustes.tema === 'light';
  const gridColor = esClaro ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
  Chart.defaults.color = esClaro ? '#64748B' : '#94A3B8';

  // Histórico
  const ctxHist = document.getElementById('chart-historico').getContext('2d');
  charts.historico = new Chart(ctxHist, {
    type: 'line',
    data: {
      labels: estado.historialPatrimonio.map((_, i) => `Q${i}`),
      datasets: [{
        data: estado.historialPatrimonio,
        borderColor: estado.ajustes.colorAcento,
        backgroundColor: 'rgba(212,175,55,0.01)',
        borderWidth: 2,
        pointRadius: 1,
        fill: true,
        tension: 0.2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { grid: { color: gridColor } }, x: { grid: { display: false } } }
    }
  });

  // Distribución
  const ctxDist = document.getElementById('chart-distribucion').getContext('2d');
  charts.distribucion = new Chart(ctxDist, {
    type: 'doughnut',
    data: {
      labels: ['ETFs', 'Oro', 'Crypto', 'USD'],
      datasets: [{
        data: [25, 25, 25, 25],
        backgroundColor: ['#3B82F6', estado.ajustes.colorAcento, '#EF4444', '#10B981'],
        borderWidth: 0
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } }
  });

  // Gastos
  const ctxGastos = document.getElementById('chart-gastos').getContext('2d');
  charts.gastos = new Chart(ctxGastos, {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Egresos', data: [], backgroundColor: 'rgba(239, 68, 68, 0.65)', borderRadius: 6 }] },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { color: gridColor }, beginAtZero: true }, y: { grid: { display: false } } }
    }
  });
}

// --- ACTUALIZAR UI ---
function actualizarUI() {
  const montoInput = parseFloat(document.getElementById('input-monto').value) || 0;
  const totalGastosVariables = estado.gastosQuincena.reduce((acc, curr) => acc + curr.monto, 0);
  const capitalLibre = montoInput - 791978 - totalGastosVariables;

  const baseAportes = estado.inversiones.acciones + estado.inversiones.oro + estado.inversiones.crypto + estado.inversiones.usd;
  const valuacion = baseAportes * estado.ajustes.volatilidadDesfase;

  document.getElementById('ui-quincena').innerText = estado.quincenaActual;
  document.getElementById('ui-capital-total').innerText = formatter.format(valuacion);
  document.getElementById('ui-emergencia').innerText = formatter.format(estado.fondoEmergencia);
  document.getElementById('ui-transporte').innerText = formatter.format(estado.transporteAcumulado);

  document.getElementById('ui-p-acc').innerText = formatter.format(estado.inversiones.acciones);
  document.getElementById('ui-p-oro').innerText = formatter.format(estado.inversiones.oro);
  document.getElementById('ui-p-cry').innerText = formatter.format(estado.inversiones.crypto);
  document.getElementById('ui-p-usd').innerText = formatter.format(estado.inversiones.usd);
  document.getElementById('ui-dian-actual').innerText = formatter.format(estado.ingresosAcumulados);

  const pctDian = Math.min((estado.ingresosAcumulados / 65000000) * 100, 100);
  document.getElementById('ui-dian-bar').style.width = pctDian + '%';

  // Instrucciones
  const proximaQ = estado.quincenaActual + 1;
  if (proximaQ <= 2) {
    document.getElementById('panel-instrucciones').innerHTML = `Fase Inicial: Capital reservado para compras logísticas.`;
  } else {
    if (capitalLibre > 0) {
      document.getElementById('panel-instrucciones').innerHTML = 
        `Logística + Fijos: -791.978<br>Gastos Variables: -${formatter.format(totalGastosVariables)}<br>Margen Neto: <span style="color:var(--green); font-weight:bold;">${formatter.format(capitalLibre)}</span>`;
    } else {
      document.getElementById('panel-instrucciones').innerHTML = `<span style="color:var(--red); font-weight:bold;">⚠️ Alerta: Gastos exceden el flujo libre.</span>`;
    }
  }

  // Lista gastos
  const gContainer = document.getElementById('lista-gastos');
  gContainer.innerHTML = estado.gastosQuincena.length === 0 
    ? `<span style="color:var(--gray)">Sin egresos registrados.</span>` 
    : '';

  estado.gastosQuincena.forEach(g => {
    gContainer.innerHTML += `
      <div class="gasto-item-row">
        <span><span class="gasto-tag-pill">${g.tag}</span>${formatter.format(g.monto)}</span>
        <span style="cursor:pointer;" onclick="eliminarGasto(${g.id})">🗑️</span>
      </div>`;
  });

  // Lista metas
  const mContainer = document.getElementById('lista-metas');
  mContainer.innerHTML = '';
  estado.metas.forEach(m => {
    const isSelected = estado.metaSeleccionadaId === m.id ? 'selected' : '';
    mContainer.innerHTML += `
      <div class="meta-item ${isSelected}" onclick="seleccionarMeta(${m.id})">
        <div class="flex-between">
          <strong>🎯 ${m.nombre}</strong>
          <span onclick="quitarMeta(${m.id}, event)">❌</span>
        </div>
        <div style="font-size:0.75rem; color:var(--gray); margin-top:2px;">Precio: ${formatter.format(m.precio)}</div>
      </div>`;
  });

  procesarCalculadoraMeta(capitalLibre);
  renderizarGraficoGastos();

  // Actualizar gráficos
  if (charts.historico && charts.distribucion) {
    charts.historico.data.labels = estado.historialPatrimonio.map((_, i) => `Q${i}`);
    charts.historico.data.datasets[0].data = estado.historialPatrimonio.map(v => v * estado.ajustes.volatilidadDesfase);
    charts.historico.update();

    if (baseAportes > 0) {
      charts.distribucion.data.datasets[0].data = [
        estado.inversiones.acciones, 
        estado.inversiones.oro, 
        estado.inversiones.crypto, 
        estado.inversiones.usd
      ];
      charts.distribucion.data.datasets[0].backgroundColor[1] = estado.ajustes.colorAcento;
    }
    charts.distribucion.update();
  }
}

// --- EVENTOS PRINCIPALES ---
document.getElementById('input-monto').addEventListener('input', actualizarUI);

document.getElementById('btn-procesar').addEventListener('click', async () => {
  const montoInput = parseFloat(document.getElementById('input-monto').value) || 0;
  if (montoInput <= 0) return alert("Asigna un monto válido.");

  estado.quincenaActual += 1;
  estado.ingresosAcumulados += montoInput;

  const totalGastos = estado.gastosQuincena.reduce((acc, curr) => acc + curr.monto, 0);

  if (estado.quincenaActual > 2) {
    estado.transporteAcumulado += 154478;
    const capitalLibre = montoInput - 791978 - totalGastos;

    if (capitalLibre > 0) {
      estado.fondoEmergencia += capitalLibre * 0.20;
      const inv = capitalLibre * 0.80;
      estado.inversiones.acciones += inv * 0.50;
      estado.inversiones.oro += inv * 0.30;
      estado.inversiones.crypto += inv * 0.10;
      estado.inversiones.usd += inv * 0.10;
    }
  }

  const totalAportado = estado.inversiones.acciones + estado.inversiones.oro + estado.inversiones.crypto + estado.inversiones.usd;
  estado.historialPatrimonio.push(totalAportado);
  estado.gastosQuincena = [];

  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

document.getElementById('btn-sincronizar').addEventListener('click', () => {
  estado.ajustes.volatilidadDesfase = 1 + (Math.random() * 0.16 - 0.06);
  actualizarUI();
});

document.getElementById('btn-rebalancear').addEventListener('click', async () => {
  const total = estado.inversiones.acciones + estado.inversiones.oro + estado.inversiones.crypto + estado.inversiones.usd;
  if (total <= 0 || !confirm("¿Forzar rebalanceo distributivo?")) return;

  estado.inversiones.acciones = total * 0.50;
  estado.inversiones.oro = total * 0.30;
  estado.inversiones.crypto = total * 0.10;
  estado.inversiones.usd = total * 0.10;
  estado.ajustes.volatilidadDesfase = 1.0;

  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

document.getElementById('btn-reiniciar').addEventListener('click', async () => {
  if (!confirm("¿Formatear todos los registros?")) return;
  estado = JSON.parse(JSON.stringify(estadoInicial));
  actualizarUI();
  if (window.sistemaFinanciero) await window.sistemaFinanciero.guardar(estado);
});

// --- TRADINGVIEW ---
function inicializarGraficoTV(simbolo) {
  const container = document.getElementById('tradingview_crypto');
  if (!container) return;
  container.innerHTML = '';

  if (typeof TradingView !== 'undefined') {
    new TradingView.widget({
      autosize: true,
      symbol: simbolo,
      interval: "D",
      timezone: "America/Bogota",
      theme: estado.ajustes.tema === 'light' ? 'light' : 'dark',
      style: "3",
      locale: "es",
      enable_publishing: false,
      backgroundColor: "rgba(0, 0, 0, 0)",
      gridColor: "rgba(255, 255, 255, 0.05)",
      hide_top_toolbar: true,
      hide_legend: true,
      save_image: false,
      container_id: "tradingview_crypto"
    });
  }
}

document.getElementById('select-mercado').addEventListener('change', (e) => {
  inicializarGraficoTV(e.target.value);
});