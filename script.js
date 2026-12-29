const $ = (id) => document.getElementById(id), rail = $("rail"), panels = [...rail.children];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HEAD = ["#fff", "#111", "#fff", "#fff", "#111", "#fff"], NAMES = ["Now", "Black", "Copper", "White", "Real size", "Choose"];
const KIND = ["black", "copper", "white"];
let at = 0, busy = 0, watch = 0;

// Sideways movement: wheel, arrow keys, marks at the top, or a swipe
const go = (n) => { n = Math.max(0, Math.min(panels.length - 1, n)); rail.scrollTo({ left: n * innerWidth, behavior: still ? "instant" : "smooth" }); };
$("ticks").innerHTML = NAMES.map((n, i) => `<button type="button" aria-label="${n}" title="${n}" data-to="${i}"></button>`).join("");
document.addEventListener("click", (e) => { const b = e.target.closest("[data-to]"); if (b) go(+b.dataset.to); });
document.querySelector(".brand").onclick = (e) => { e.preventDefault(); go(0); };
addEventListener("wheel", (e) => {
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? 0 : e.deltaY;
  const box = e.target.closest?.(".fit .tx"); if (box && (e.deltaY > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 2)) return;
  if (!d || e.ctrlKey) return;
  e.preventDefault(); if (Date.now() < busy || Math.abs(d) < 8) return;
  busy = Date.now() + 750; go(at + Math.sign(d));
}, { passive: false });
addEventListener("keydown", (e) => {
  if (e.target.matches("input")) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (d) { e.preventDefault(); go(at + d); }
});
const moved = () => {
  const p = rail.scrollLeft / innerWidth; at = Math.round(p);
  if (!still) panels.forEach((s, i) => s.style.setProperty("--o", Math.max(-1, Math.min(1, i - p)).toFixed(3)));
  document.querySelector("header").style.setProperty("--hd", HEAD[at]);
  document.querySelector("header").style.background = at === 4 && innerWidth < 760 ? "#f3efe9" : "";
  [...$("ticks").children].forEach((b, i) => b.setAttribute("aria-current", i === at));
  panels.forEach((s, i) => (s.inert = Math.abs(i - p) > 0.9));
};
rail.addEventListener("scroll", moved, { passive: true }); moved();
let vw = innerWidth; addEventListener("resize", () => { if (vw !== innerWidth) { vw = innerWidth; rail.scrollLeft = at * innerWidth; moved(); } });

// The clock
const tick = () => {
  const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds() + (still ? 0 : d.getMilliseconds() / 1000);
  $("clock").textContent = `${h}:${String(m).padStart(2, "0")}`;
  $("hh").style.transform = `rotate(${(h % 12) * 30 + m / 2}deg)`; $("mm").style.transform = `rotate(${m * 6 + s / 10}deg)`; $("ss").style.transform = `rotate(${s * 6}deg)`;
  if (at === 0 && !still) requestAnimationFrame(tick); else setTimeout(tick, 1000);
};
tick();

// Real size. A bank card is 85.6 mm wide. The case here is 41 mm.
const CASE = 41;
$("choose").innerHTML = KIND.map((k, i) => `<button type="button" data-i="${i}">${NAMES[i + 1]}</button>`).join("");
const fit = () => {
  const mm = +$("cal").value / 85.6, round = +$("wr").value, wide = round / Math.PI * 1.13;
  $("card").style.setProperty("--cw", $("cal").value + "px"); $("arm").style.setProperty("--ww", wide * mm + "px"); $("arm").style.setProperty("--wh", (CASE * mm * 1186) / 600 + "px");
  $("wo").value = (round / 10).toFixed(1) + " cm around"; $("fw").src = `img/${KIND[watch]}.webp`;
  [...$("choose").children].forEach((b, i) => b.setAttribute("aria-pressed", i === watch));
  document.querySelectorAll("[data-w]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === watch));
  const r = CASE / wide;
  $("fit").textContent = r > 0.8 ? "That's a big watch on you. Some people like that." : r > 0.62 ? "Good fit. The case stays inside the edges of your wrist." : "It'll sit small and neat, like watches used to.";
  $("sum").textContent = `You're looking at the ${NAMES[watch + 1].toLowerCase()} one. It costs $620, with a spare strap.`; $("kept").textContent = "";
};
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-w]"), b = e.target.closest("#choose button");
  if (a) { watch = +a.dataset.w; fit(); go(4); } if (b) { watch = +b.dataset.i; fit(); }
});
$("cal").oninput = $("wr").oninput = fit; fit();
$("keep").onclick = () => { $("kept").textContent = `The ${NAMES[watch + 1].toLowerCase()} one is on your side of the counter now. This is a demo, so take your time.`; };
