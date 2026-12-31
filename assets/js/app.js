const CATALOG_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQyDG7nYL0wG5O1I4Y7ktZVhR1JfefxCAp7coHEK4hfGJYK3a5pc4c9s49dHqPKRDZ9VVuQH2-OXs64/pub?gid=0&single=true&output=csv";

const FORMSUBMIT_ACTION = "https://formsubmit.co/lic.alejandraforgione@gmail.com";

const FALLBACK_ITEMS = [
  {
    id: "fig-01",
    titulo: "Busto Hulk",
    categoria: "Figuras 3D",
    precio: "20.00",
    moneda: "USD",
    estado: "Disponible",
    activo: true,
    notas: "Edición de prueba local."
  },
  {
    id: "fig-02",
    titulo: "Batimobil Version Personalizada",
    categoria: "Figuras 3D",
    precio: "12.00",
    moneda: "USD",
    estado: "Disponible",
    activo: true,
    notas: "Edición de prueba local."
  },
  {
    id: "fig-03",
    titulo: "Porta-incienso Buda",
    categoria: "Figuras 3D",
    precio: "8.00",
    moneda: "USD",
    estado: "Disponible",
    activo: true,
    notas: "Edición de prueba local."
  }
];

const state = { items: [], filter: "all", selectedItem: null };

const CATEGORY_LABELS = {
  all: "Todo",
  figuras: "Figuras 3D",
  stl: "Archivos STL",
  merch: "Merch"
};

function normalizeDriveUrl(url) {
  const clean = String(url || "").trim();
  if (!clean || clean.includes("/folders/")) return "";
  if (clean.startsWith("./") || clean.startsWith("../") || clean.includes("thumbnail?id=")) {
    return clean;
  }
  const match = clean.match(/\/d\/([a-zA-Z0-9_-]+)/) || clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1200` : clean;
}

function parseCsv(text) {
  const clean = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (ch === '"' && quoted && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim().toLowerCase());
  return rows.slice(1).map((cells) => {
    const item = {};
    headers.forEach((h, idx) => {
      if (h !== "enlace_descarga_privado") item[h] = (cells[idx] ?? "").trim();
    });
    item.descripcion_limpia =
      item.notas || item.descripcion || item.detalle || item.detalles || "";
    const active = String(item.activo ?? "TRUE").trim().toUpperCase();
    item.activo = !["FALSE", "FALSO", "0", "NO", "INACTIVO"].includes(active);
    item.imagen_url = normalizeDriveUrl(item.imagen_drive_url || item.imagen_url || "");
    return item;
  });
}

function categoryKey(value) {
  const v = String(value || "").toLowerCase();
  if (v.includes("figura") || v.includes("3d")) return "figuras";
  if (v.includes("stl") || v.includes("digital")) return "stl";
  if (v.includes("merch") || v.includes("gorra") || v.includes("ropa")) return "merch";
  return v || "all";
}

function formatPrice(item) {
  const price = String(item.precio || "").trim();
  const currency = String(item.moneda || "USD").trim();
  if (!price) return "Consultar";
  return /^\$|^€|^Bs/i.test(price) ? price : `$${price} ${currency}`;
}

function escapeHtml(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fetchWithTimeout(url, ms = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { cache: "no-store", signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}

async function loadItems() {
  const localData = Array.isArray(window.CATALOG_DATA)
    ? window.CATALOG_DATA.filter((i) => i.activo !== false)
    : [];

  if (CATALOG_CSV_URL) {
    try {
      const sep = CATALOG_CSV_URL.includes("?") ? "&" : "?";
      const res = await fetchWithTimeout(`${CATALOG_CSV_URL}${sep}_cb=${Date.now()}`, 3000);
      if (res.ok) {
        const active = parseCsv(await res.text()).filter((i) => i.activo);
        if (active.length) return active;
      }
    } catch {
      // Continúa a respaldos locales
    }
  }

  try {
    const res = await fetchWithTimeout(`./data/catalog.json?_cb=${Date.now()}`, 2000);
    if (res.ok) {
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.items;
      if (Array.isArray(list) && list.length) {
        return list.filter((i) => i.activo !== false);
      }
    }
  } catch {
    // Continúa a FALLBACK_ITEMS
  }

  return localData.length ? localData : FALLBACK_ITEMS;
}

function openDetail(item) {
  state.selectedItem = item;
  const modal = document.getElementById("product-detail-modal");
  if (!modal) return;

  const metaParts = [item.coleccion, item.categoria, item.id].filter(Boolean);
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("detail-meta", metaParts.join(" · ") || "Bodega Studio");
  setText("detail-status", item.estado || "Disponible");
  setText("detail-price", formatPrice(item));
  setText("detail-title", item.titulo || item.id || "Pieza");
  setText("detail-notes", item.descripcion_limpia || "");

  const media = document.getElementById("detail-media");
  if (media) {
    media.innerHTML = item.imagen_url
      ? `<img src="${escapeHtml(item.imagen_url)}" alt="${escapeHtml(item.titulo || "")}" class="w-full h-full object-cover">`
      : `<div class="w-full h-full flex items-center justify-center text-xs text-[#666666]">Imagen pendiente</div>`;
  }

  const specsEl = document.getElementById("detail-specs");
  if (specsEl) {
    const specs = [
      ["Colección", item.coleccion],
      ["Material / Formato", item.material_o_formato],
      ["Medidas / Talla", item.medidas_o_talla],
      ["Stock", item.stock]
    ].filter(([, val]) => val !== undefined && val !== "");

    specsEl.innerHTML = specs
      .map(
        ([k, val]) =>
          `<div class="flex justify-between gap-3"><dt class="text-[#666666]">${escapeHtml(k)}</dt><dd class="font-medium text-right">${escapeHtml(val)}</dd></div>`
      )
      .join("");
  }

  modal.classList.add("open");
}

function openOrderModal(modelName = "") {
  closeModals();
  const modelInput = document.getElementById("order-model");
  if (modelInput && modelName) modelInput.value = modelName;
  document.getElementById("order-modal")?.classList.add("open");
}

function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.remove("open"));
}

function render() {
  const grid = document.getElementById("catalog-grid");
  const heading = document.getElementById("catalog-heading");
  const count = document.getElementById("catalog-count");
  if (!grid) return;

  const list =
    state.filter === "all"
      ? state.items
      : state.items.filter((item) => categoryKey(item.categoria) === state.filter);

  if (heading) heading.textContent = CATEGORY_LABELS[state.filter] || "Todo";
  if (count) count.textContent = `${list.length} ${list.length === 1 ? "pieza" : "piezas"}`;

  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full gallery-card p-8 text-center text-xs text-[#666666]">Sin piezas activas en esta categoría.</div>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (item, idx) => `
      <article class="gallery-card rounded-lg overflow-hidden bg-white border border-[#E5E5E5] flex flex-col">
        <button type="button" data-idx="${idx}" class="aspect-[4/3] w-full bg-[#EFEFEF] overflow-hidden text-left">
          ${
            item.imagen_url
              ? `<img src="${escapeHtml(item.imagen_url)}" alt="${escapeHtml(item.titulo || "")}" loading="lazy" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\\'w-full h-full flex items-center justify-center text-xs text-[#666666]\\'>Imagen pendiente</div>';">`
              : `<div class="w-full h-full flex items-center justify-center text-xs text-[#666666]">Imagen pendiente</div>`
          }
        </button>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <p class="text-[11px] text-[#666666]">${escapeHtml(item.categoria || "Catálogo")}</p>
            <h3 class="text-sm font-semibold mt-0.5">${escapeHtml(item.titulo || item.id || "Pieza")}</h3>
          </div>
          <div class="pt-2.5 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
            <span class="text-sm font-semibold">${escapeHtml(formatPrice(item))}</span>
            <div class="flex gap-1.5">
              <button type="button" data-idx="${idx}" class="btn-gallery-secondary px-2.5 py-1.5 rounded text-xs">Ver</button>
              <button type="button" data-order-idx="${idx}" class="btn-gallery-primary px-2.5 py-1.5 rounded text-xs">Pedir</button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-idx]").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(list[Number(btn.dataset.idx)]));
  });

  grid.querySelectorAll("[data-order-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = list[Number(btn.dataset.orderIdx)];
      openOrderModal(item ? item.titulo || item.id || "" : "");
    });
  });
}

function setFilter(key) {
  state.filter = key;
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === key);
  });
  render();
}

function setupForm() {
  const form = document.getElementById("order-form");
  if (!form) return;
  if (!form.getAttribute("action")) {
    form.setAttribute("action", FORMSUBMIT_ACTION);
    form.setAttribute("method", "POST");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  // Solo filtros usan preventDefault; enlaces externos (Patreon, etc.) funcionan normal
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      setFilter(btn.dataset.filter || "all");
    });
  });

  document.getElementById("btn-open-order")?.addEventListener("click", () => openOrderModal());
  document.getElementById("hero-order-btn")?.addEventListener("click", () => openOrderModal());
  document.getElementById("footer-open-order")?.addEventListener("click", () => openOrderModal());

  document.getElementById("detail-request-btn")?.addEventListener("click", () => {
    const item = state.selectedItem;
    openOrderModal(item ? item.titulo || item.id || "" : "");
  });

  document.querySelectorAll(".close-modal-btn, .modal-backdrop-area").forEach((el) => {
    el.addEventListener("click", closeModals);
  });

  setupForm();

  // Pinta respaldo inmediato para que nunca se quede en "Cargando catálogo..."
  state.items = FALLBACK_ITEMS;
  render();

  try {
    const loaded = await loadItems();
    if (Array.isArray(loaded) && loaded.length) {
      state.items = loaded;
      render();
    }
  } catch {
    // Mantiene FALLBACK_ITEMS
  }
});
