// KI-Werkbank · kleine Interaktionen ohne Bibliotheken. Seite funktioniert auch ohne JS.
document.documentElement.classList.remove("no-js");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Menü (mobil)
const burger = $("#burger"), menu = $("#menu");
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") !== "true";
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  menu.classList.toggle("open", open);
});
$$("#menu a").forEach(a => a.addEventListener("click", () => { if (menu.classList.contains("open")) burger.click(); }));
addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { burger.click(); burger.focus(); } });

// Einblenden beim Scrollen
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .15, rootMargin: "0px 0px -8% 0px" });
$$(".reveal").forEach(el => io.observe(el));

// Demo-Fenster: Zeilen nacheinander, sobald sichtbar
const demoLines = $$("#demo [data-step]");
new IntersectionObserver((es, obs) => {
  if (!es[0].isIntersecting) return;
  obs.disconnect();
  demoLines.forEach((p, i) => setTimeout(() => p.classList.add("show"), still ? 0 : 700 + i * 900));
}, { threshold: .4 }).observe($("#demo"));

// Statement: Wörter leuchten mit dem Scrollen auf
const words = $("#words");
words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
const ws = $$(".w", words);

// Ablauf: aktiver Schritt steuert das Bild
const steps = $$(".step"), panes = $$(".pane");
const setStep = i => {
  steps.forEach((s, k) => s.classList.toggle("active", k === i));
  panes.forEach((p, k) => p.classList.toggle("on", k === i));
};
setStep(0);
const stepIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.i); }),
  { rootMargin: "-45% 0px -45% 0px" });
steps.forEach(s => stepIO.observe(s));

// Scroll-Fortschritt, Wort-Highlight, Kauf-Knopf, Papier-Neigung (ein rAF pro Frame)
const prog = $("#progress"), buy = $("#stickyBuy"), price = $("#preis"), hero = $(".hero"), paper = $("#paper img");
let ticking = false, lastN = -1;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  if (!still) {
    const r = words.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(t * ws.length);
    if (n !== lastN) { ws.forEach((w, i) => w.classList.toggle("on", i < n)); lastN = n; }
    const pr = paper.getBoundingClientRect(), c = (pr.top + pr.height / 2 - innerHeight / 2) / innerHeight;
    paper.style.setProperty("--rx", `${(c * 14).toFixed(2)}deg`);
    paper.style.setProperty("--ry", `${(-10 + Math.abs(c) * 6).toFixed(2)}deg`);
  }
  const pastHero = hero.getBoundingClientRect().bottom < 0;
  const atPrice = price.getBoundingClientRect().top < innerHeight && price.getBoundingClientRect().bottom > 0;
  buy.classList.toggle("show", pastHero && !atPrice);
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener("resize", onScroll);
if (still) ws.forEach(w => w.classList.add("on"));
onScroll();
