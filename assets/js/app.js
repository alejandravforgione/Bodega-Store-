document.addEventListener("click", (e) => {
  const detailTrigger = e.target.closest("[data-idx]");
  if (detailTrigger && typeof state !== "undefined" && typeof openDetail === "function") {
    const idx = Number(detailTrigger.dataset.idx);
    const item = Array.isArray(state.items) ? state.items[idx] : null;
    if (item) {
      e.preventDefault();
      e.stopPropagation();
      openDetail(item);
      return;
    }
  }

  const orderTrigger = e.target.closest("[data-order-idx]");
  if (orderTrigger && typeof state !== "undefined" && typeof openOrderModal === "function") {
    const idx = Number(orderTrigger.dataset.orderIdx);
    const item = Array.isArray(state.items) ? state.items[idx] : null;
    e.preventDefault();
    e.stopPropagation();
    openOrderModal(item ? item.titulo || item.id || "" : "");
    return;
  }

  if (e.target.closest("#btn-open-order, #hero-order-btn, #footer-open-order")) {
    e.preventDefault();
    if (typeof openOrderModal === "function") openOrderModal("");
    return;
  }

  if (e.target.closest("#detail-request-btn")) {
    e.preventDefault();
    const item = typeof state !== "undefined" ? state.selectedItem : null;
    if (typeof openOrderModal === "function") {
      openOrderModal(item ? item.titulo || item.id || "" : "");
    }
    return;
  }

  if (e.target.closest(".close-modal-btn, .modal-backdrop-area")) {
    e.preventDefault();
    if (typeof closeModals === "function") closeModals();
  }
});
