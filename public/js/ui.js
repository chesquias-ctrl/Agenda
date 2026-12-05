// ============ Savia · efectos de interfaz ============
// Efecto "ripple" (onda) al pulsar cualquier botón .btn
document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const wave = document.createElement("span");
    wave.className = "ripple";
    wave.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 700);
});
