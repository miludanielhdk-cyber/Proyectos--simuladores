/* ===== Primeros pasos en la 718 · simuladores del repaso ===== */
document.addEventListener("DOMContentLoaded", () => {
  const $ = i => document.getElementById(i), NOM = ["Centenas de mil", "Decenas de mil", "Unidades de mil", "Centenas", "Decenas", "Unidades"];
  const vp = () => { const n = Math.min(999999, Math.max(0, parseInt($("vp-n").value, 10) || 0)), c = String(n).padStart(6, "0"); $("vp").innerHTML = NOM.map((t, i) => `<div>${t}<b>${c[i]}</b>${fmt(c[i] * 10 ** (5 - i))}</div>`).join(""); };
  $("vp-n").addEventListener("input", vp); vp();
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const f = () => {
    const L = [1, 2].map(k => { const d = Math.min(12, Math.max(1, parseInt($(`f${k}d`).value, 10) || 1)), n = Math.min(d, Math.max(0, parseInt($(`f${k}n`).value, 10) || 0)); $(`f${k}b`).innerHTML = Array.from({ length: d }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join(""); return [n, d]; });
    const [[a, b], [c, d]] = L, s = a * d - c * b; $("f-r").innerHTML = `${fr(a, b)} ${s > 0 ? "es mayor que" : s < 0 ? "es menor que" : "es equivalente a"} ${fr(c, d)}`;
  };
  ["f1n", "f1d", "f2n", "f2d"].forEach(i => $(i).addEventListener("input", f)); f();
});
