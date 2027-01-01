const CATALOG_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQyDG7nYL0wG5O1I4Y7ktZVhR1JfefxCAp7coHEK4hfGJYK3a5pc4c9s49dHqPKRDZ9VVuQH2-OXs64/pub?gid=0&single=true&output=csv";
const FORMSUBMIT_ACTION = "https://formsubmit.co/lic.alejandraforgione@gmail.com";

const state = { items: [], filter: "all" };

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (c === '"' && q && n === '"') { cell += '"'; i++; }
    else if (c === '"') q = !q;
    else if (c === "," && !q) { row.push(cell.trim()); cell = ""; }
    else if ((c === "\n" || c === "\r") && !q) {
      if (c === "\r" && n === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); }
  if (rows.length < 2) return [];
  const h = rows[0].map((x) => x.trim().toLowerCase());
  return rows.slice(1).map((r) => {
    const o = {};
    h.forEach((k, i) => { if (k !== "enlace_descarga_privado") o[k] = (r[i] ?? "").trim(); });
    o.activo = !["FALSE", "FALSO", "0", "NO", "INACTIVO"].includes(String(o.activo ?? "TRUE").toUpperCase());
    const m = (o.imagen_drive_url || o.imagen_url || "").match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/);
    const id = m ? (m[1] || m[2]) : "";
    o.imagen_url = id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1200` : (o.imagen_url || "");
    return o;
  }).filter((x) => x.activo);
}

function showSimpleBox(title, bodyHtml, modelName = "") {
  document.getElementById("simple-box")?.remove();
  const box = document.createElement("div");
  box.id = "simple-box";
  box.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;";
  box.innerHTML = `
    <div style="background:#fff;color:#111;max-width:480px;width:100%;border-radius:10px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:Inter,sans-serif;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
        <strong style="font-size:15px;">${title}</strong>
        <button id="simple-close" type="button" style="border:1px solid #d4d4d4;background:#fff;padding:4px 10px;border-radius:6px;cursor:pointer;">Cerrar</button>
      </div>
      <div>${bodyHtml}</div>
      ${modelName ? `<form action="${FORMSUBMIT_ACTION}" method="POST" style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
        <input type="hidden" name="pieza" value="${modelName.replace(/"/g, "&quot;")}">
        <input name="nombre" required placeholder="Tu nombre" style="border:1px solid #d4d4d4;padding:8px;border-radius:6px;">
        <input name="contacto" required placeholder="Email o WhatsApp" style="border:1px solid #d4d4d4;padding:8px;border-radius:6px;">
        <textarea name="mensaje" rows="2" placeholder="Detalles del pedido" style="border:1px solid #d4d4d4;padding:8px;border-radius:6px;"></textarea>
        <button type="submit" style="background:#111;color:#fff;border:0;padding:10px;border-radius:6px;cursor:pointer;font-weight:600;">Enviar pedido</button>
      </form>` : ""}
    </div>`;
  document.body.appendChild(box);
  box.addEventListener("click", (e) => { if (e.target === box || e.target.id === "simple-close") box.remove(); });
}

function render() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  const list = state.filter === "all" ? state.items : state.items.filter((i) => (i.categoria || "").toLowerCase().includes(state.filter));
  const count = document.getElementById("catalog-count");
  if (count) count.textContent = `${list.length} piezas`;
  grid.innerHTML = list.map((item, idx) => `
    <article class="gallery-card overflow-hidden flex flex-col">
      <div class="aspect-[4/3] bg-[#efefef] overflow-hidden">
        ${item.imagen_url ? `<img src="${item.imagen_url}" alt="${item.titulo || ""}" class="w-full h-full object-cover">` : ""}
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p class="text-xs text-[#666]">${item.categoria || "Catálogo"}</p>
          <h3 class="text-sm font-semibold">${item.titulo || item.id || "Pieza"}</h3>
        </div>
        <div class="pt-2 border-t border-[#e5e5e5] flex items-center justify-between gap-2">
          <span class="text-sm font-semibold">${item.precio ? `$${item.precio} ${item.moneda || "USD"}` : "Consultar"}</span>
          <div class="flex gap-1.5">
            <button type="button" data-ver="${idx}" class="btn-gallery-secondary px-2.5 py-1.5 rounded text-xs">Ver</button>
            <button type="button" data-pedir="${idx}" class="btn-gallery-primary px-2.5 py-1.5 rounded text-xs">Pedir</button>
          </div>
        </div>
      </div>
    </article>`).join("");

  grid.querySelectorAll("[data-ver]").forEach((b) => b.onclick = () => {
    const it = list[Number(b.dataset.ver)];
    showSimpleBox(it.titulo || "Detalle", `<p style="font-size:13px;color:#555;margin:0 0 8px;">${it.categoria || ""} · ${it.precio ? `$${it.precio} ${it.moneda || "USD"}` : "Consultar"}</p><p style="font-size:13px;margin:0;">${it.notas || it.descripcion || "Sin notas."}</p>`, it.titulo || it.id || "Pieza");
  });
  grid.querySelectorAll("[data-pedir]").forEach((b) => b.onclick = () => {
    const it = list[Number(b.dataset.pedir)];
    showSimpleBox("Pedir pieza", `<p style="font-size:13px;margin:0;">Pieza: <strong>${it.titulo || it.id || ""}</strong></p>`, it.titulo || it.id || "Pieza");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll("[data-filter]").forEach((b) => b.onclick = () => { state.filter = b.dataset.filter || "all"; render(); });
  document.querySelectorAll("#btn-open-order, #hero-order-btn, #footer-open-order").forEach((b) => {
    b.onclick = () => showSimpleBox("Hacer un pedido", "", "Pedido general");
  });
  try {
    const res = await fetch(`${CATALOG_CSV_URL}&_cb=${Date.now()}`, { cache: "no-store" });
    if (res.ok) state.items = parseCsv(await res.text());
  } catch {}
  render();
});
