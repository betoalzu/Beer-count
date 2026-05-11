const STORAGE_KEY = "beer-count-records-v1";

const BRANDS = [
  "Cruzcampo",
  "Aguila dorada",
  "Aguila sin Filtrar",
  "Victoria Malaga"
];

const WEEKDAYS = [
  "Lunes",
  "Martes",
  "Miercoles",
  "Jueves",
  "Viernes",
  "Sabado",
  "Domingo"
];

const MONTHS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

const state = {
  records: loadRecords(),
  charts: {
    months: null,
    brands: null,
    weekday: null
  }
};

const els = {
  tabs: Array.from(document.querySelectorAll(".tab-button")),
  views: {
    registro: document.getElementById("view-registro"),
    dashboard: document.getElementById("view-dashboard")
  },
  form: document.getElementById("beer-form"),
  date: document.getElementById("date"),
  brand: document.getElementById("brand"),
  size: document.getElementById("size"),
  units: document.getElementById("units"),
  table: document.getElementById("history-table"),
  tbody: document.querySelector("#history-table tbody"),
  emptyState: document.getElementById("empty-state"),
  clearAll: document.getElementById("clear-all"),
  repeatLast: document.getElementById("repeat-last"),
  kpiMonth: document.getElementById("kpi-month"),
  kpiMonthDetail: document.getElementById("kpi-month-detail"),
  kpiYear: document.getElementById("kpi-year"),
  kpiYearDetail: document.getElementById("kpi-year-detail")
};

init();

function init() {
  els.date.valueAsDate = new Date();

  els.tabs.forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  els.form.addEventListener("submit", onAddRecord);
  els.clearAll.addEventListener("click", onClearAll);
  els.repeatLast.addEventListener("click", onRepeatLast);

  switchView("registro");
  renderAll();
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: item.id || crypto.randomUUID(),
        date: typeof item.date === "string" ? item.date : new Date().toISOString().slice(0, 10),
        brand: BRANDS.includes(item.brand) ? item.brand : BRANDS[0],
        sizeMl: Number(item.sizeMl),
        units: Math.max(1, Number(item.units) || 1)
      }))
      .filter((item) => [222, 333, 500, 1000].includes(item.sizeMl));
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
}

function switchView(viewName) {
  els.tabs.forEach((button) => {
    const isActive = button.dataset.view === viewName;
    button.setAttribute("aria-selected", String(isActive));
    button.classList.toggle("bg-gradient-to-r", isActive);
    button.classList.toggle("from-[#e07a21]", isActive);
    button.classList.toggle("to-[#f2b348]", isActive);
    button.classList.toggle("text-white", isActive);
    button.classList.toggle("border-transparent", isActive);
    button.classList.toggle("-translate-y-px", isActive);
    button.classList.toggle("bg-amberbeer-100", !isActive);
    button.classList.toggle("text-amberbeer-900", !isActive);
  });

  Object.entries(els.views).forEach(([name, section]) => {
    section.classList.toggle("hidden", name !== viewName);
  });

  if (viewName === "dashboard") {
    renderDashboard();
  }
}

function onAddRecord(event) {
  event.preventDefault();

  const formData = new FormData(els.form);

  const date = String(formData.get("date") || "");
  const brand = String(formData.get("brand") || "");
  const sizeMl = Number(formData.get("size"));
  const units = Number(formData.get("units"));

  if (!date || !BRANDS.includes(brand) || ![222, 333, 500, 1000].includes(sizeMl) || !Number.isFinite(units) || units < 1) {
    return;
  }

  state.records.unshift({
    id: crypto.randomUUID(),
    date,
    brand,
    sizeMl,
    units: Math.floor(units)
  });

  saveRecords();
  renderAll();

  els.form.reset();
  els.date.valueAsDate = new Date();
  els.units.value = "1";
}

function onClearAll() {
  if (!state.records.length) return;

  const accepted = window.confirm("Se eliminaran todos los registros. Quieres continuar?");
  if (!accepted) return;

  state.records = [];
  saveRecords();
  renderAll();
}

function onRepeatLast() {
  const lastRecord = state.records[0];
  if (!lastRecord) return;

  state.records.unshift({
    id: crypto.randomUUID(),
    date: new Date().toISOString().slice(0, 10),
    brand: lastRecord.brand,
    sizeMl: lastRecord.sizeMl,
    units: lastRecord.units
  });

  saveRecords();
  renderAll();

  els.form.reset();
  els.date.valueAsDate = new Date();
  els.units.value = "1";
}

function renderAll() {
  updateRepeatLastButtonState();
  renderHistory();
  renderDashboard();
}

function updateRepeatLastButtonState() {
  els.repeatLast.disabled = state.records.length === 0;
}

function renderHistory() {
  els.tbody.innerHTML = "";

  if (!state.records.length) {
    els.table.hidden = true;
    els.emptyState.hidden = false;
    return;
  }

  state.records.forEach((record) => {
    const tr = document.createElement("tr");
    const totalMl = record.sizeMl * record.units;

    tr.innerHTML = `
      <td>${formatDate(record.date)}</td>
      <td>${record.brand}</td>
      <td>${record.sizeMl === 1000 ? "1 L" : `${record.sizeMl} ml`}</td>
      <td>${record.units}</td>
      <td>${totalMl}</td>
      <td><button class="table-delete" data-id="${record.id}">Borrar</button></td>
    `;

    els.tbody.appendChild(tr);
  });

  els.tbody.querySelectorAll(".table-delete").forEach((button) => {
    button.addEventListener("click", () => deleteRecord(button.dataset.id));
  });

  els.table.hidden = false;
  els.emptyState.hidden = true;
}

function deleteRecord(id) {
  state.records = state.records.filter((record) => record.id !== id);
  saveRecords();
  renderAll();
}

function renderDashboard() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const isDashboardVisible = !els.views.dashboard.classList.contains("hidden");

  const enriched = state.records.map((record) => {
    const dateObj = toDate(record.date);
    return {
      ...record,
      totalMl: record.sizeMl * record.units,
      year: dateObj.getFullYear(),
      month: dateObj.getMonth(),
      weekday: mapToMondayFirst(dateObj.getDay())
    };
  });

  const monthRecords = enriched.filter((record) => record.year === currentYear && record.month === currentMonth);
  const yearRecords = enriched.filter((record) => record.year === currentYear);

  const monthUnits = sum(monthRecords, "units");
  const monthMl = sum(monthRecords, "totalMl");
  const yearUnits = sum(yearRecords, "units");
  const yearMl = sum(yearRecords, "totalMl");

  els.kpiMonth.textContent = `${monthUnits} cervezas`;
  els.kpiMonthDetail.textContent = `${toLiters(monthMl)} litros / ${monthUnits} unidades`;
  els.kpiYear.textContent = `${yearUnits} cervezas`;
  els.kpiYearDetail.textContent = `${toLiters(yearMl)} litros / ${yearUnits} unidades`;

  if (!isDashboardVisible) {
    return;
  }

  const monthsData = MONTHS.map((_, idx) => sum(yearRecords.filter((record) => record.month === idx), "totalMl"));

  const brandData = BRANDS.map((brand) => sum(enriched.filter((record) => record.brand === brand), "units"));

  const weekdayData = WEEKDAYS.map((_, idx) => sum(enriched.filter((record) => record.weekday === idx), "units"));

  updateChart("months", "chart-months", {
    type: "bar",
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: "Litros",
          data: monthsData.map((ml) => Number((ml / 1000).toFixed(2))),
          borderRadius: 8,
          backgroundColor: "rgba(224, 122, 33, 0.75)",
          borderColor: "rgba(150, 66, 8, 1)",
          borderWidth: 1
        }
      ]
    },
    options: sharedChartOptions("Consumo mensual en litros")
  });

  updateChart("brands", "chart-brands", {
    type: "doughnut",
    data: {
      labels: BRANDS,
      datasets: [
        {
          label: "Unidades",
          data: brandData,
          backgroundColor: [
            "#d9791a",
            "#f2b84b",
            "#6f9d35",
            "#1f8d94"
          ],
          borderWidth: 0
        }
      ]
    },
    options: sharedChartOptions("Preferencia por marca")
  });

  updateChart("weekday", "chart-weekday", {
    type: "bar",
    data: {
      labels: WEEKDAYS,
      datasets: [
        {
          label: "Unidades",
          data: weekdayData,
          backgroundColor: "rgba(47, 107, 40, 0.7)",
          borderColor: "rgba(47, 107, 40, 0.95)",
          borderWidth: 1,
          borderRadius: 8
        }
      ]
    },
    options: sharedChartOptions("Consumo por dia")
  });
}

function updateChart(key, canvasId, config) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Keep canvas sizing tied to CSS wrapper to avoid cumulative inline resizing.
  canvas.style.width = "100%";
  canvas.style.height = "100%";

  if (state.charts[key]) {
    state.charts[key].data = config.data;
    state.charts[key].options = config.options;
    state.charts[key].update();
    return;
  }

  state.charts[key] = new Chart(canvas, config);
}

function sharedChartOptions(chartTitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#2a1d0f",
          font: {
            family: "Space Grotesk",
            size: 12
          }
        }
      },
      title: {
        display: false,
        text: chartTitle
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: "#2a1d0f",
          precision: 0
        },
        grid: {
          color: "rgba(42, 29, 15, 0.14)"
        }
      },
      x: {
        ticks: {
          color: "#2a1d0f"
        },
        grid: {
          color: "rgba(42, 29, 15, 0.08)"
        }
      }
    }
  };
}

function sum(items, key) {
  return items.reduce((acc, item) => acc + Number(item[key] || 0), 0);
}

function toLiters(totalMl) {
  return (totalMl / 1000).toFixed(2);
}

function toDate(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function mapToMondayFirst(jsWeekday) {
  return jsWeekday === 0 ? 6 : jsWeekday - 1;
}

function formatDate(isoDate) {
  const date = toDate(isoDate);
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}
