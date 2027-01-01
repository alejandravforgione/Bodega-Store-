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
    } catch {}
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
  } catch {}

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

  modal.hidden = false;
  modal.classList.remove("hidden");
  modal.classList.add("flex", "open");
  modal.style.setProperty("display", "flex", "important");
  modal.style.setProperty("opacity", "1", "important");
  modal.style.setProperty("pointer-events", "auto", "important");
}

function openOrderModal(modelName = "") {
  closeModals();
  const modelInput = document.getElementById("order-model");
  if (modelInput && modelName) modelInput.value = modelName;
  const modal = document.getElementById("order-modal");
  if (!modal) return;
  modal.hidden = false;
  modal.classList.remove("hidden");
  modal.classList.add("flex", "open");
  modal.style.setProperty("display", "flex", "important");
  modal.style.setProperty("opacity", "1", "important");
  modal.style.setProperty("pointer-events", "auto", "important");
}

function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.classList.remove("open", "flex");
    m.classList.add("hidden");
    m.hidden = true;
    m.style.removeProperty("display");
    m.style.removeProperty("opacity");
    m.style.removeProperty("pointer-events");
  });
}
