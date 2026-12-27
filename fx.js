// Cursor, scroll and touch effects. Off when the device asks for reduced motion.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
const css = document.createElement("style");
css.textContent = "#prog{position:fixed;top:0;left:0;height:4px;width:100%;background:#e6c66e;transform-origin:0 0;z-index:20;pointer-events:none}#glow{position:fixed;left:0;top:0;width:22rem;height:22rem;margin:-11rem;border-radius:50%;background:radial-gradient(#e6c66e40,transparent 70%);pointer-events:none;z-index:4;opacity:0;transition:opacity .3s}.item,.tile,.b{-webkit-tap-highlight-color:transparent}.item,.tile{transition:transform .2s ease-out,scale .2s ease-out,box-shadow .2s}.b:active,.row button:active{scale:.94}.item.press,.tile.press{scale:.97}.ripple{position:fixed;width:3rem;height:3rem;margin:-1.5rem;border-radius:50%;border:2px solid #e6c66e;pointer-events:none;z-index:30}";
document.head.append(css);
const add = id => { const e = document.createElement("div"); e.id = id; e.setAttribute("aria-hidden", "true"); document.body.append(e); return e; };
const prog = add("prog"), glow = add("glow"), $$ = s => [...document.querySelectorAll(s)];
const touch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
const photos = $$(".duo img, .tile img, .band img"), cards = $$(".item, .tile"), bg = document.querySelector(".bg");
let queued = false, held;
const onScroll = () => {
  queued = false;
  const h = innerHeight;
  prog.style.scale = scrollY / Math.max(1, document.documentElement.scrollHeight - h) + " 1";
  if (bg) bg.style.translate = "0 " + Math.min(scrollY, 700) * .18 + "px";
  const at = e => { const r = e.getBoundingClientRect(); return Math.max(-1, Math.min(1, (r.top + r.height / 2 - h / 2) / h)); };
  for (const p of photos) p.style.objectPosition = "50% " + (50 + at(p) * 45) + "%";
  if (touch) for (const c of cards) c.style.scale = String(1.03 - Math.abs(at(c)) * .1);
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
onScroll();
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  glow.style.translate = e.clientX + "px " + e.clientY + "px";
  glow.style.opacity = 1;
});
document.documentElement.addEventListener("pointerleave", () => glow.style.opacity = 0);
const release = () => { held?.classList.remove("press"); held = null; };
addEventListener("pointerdown", e => {
  held = e.target.closest(".item, .tile");
  held?.classList.add("press");
  if (e.target.closest("dialog")) return;
  const r = document.createElement("span");
  r.className = "ripple";
  r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
  document.body.append(r);
  r.animate([{ scale: .3, opacity: 1 }, { scale: 2, opacity: 0 }], 500).onfinish = () => r.remove();
});
addEventListener("pointerup", release);
addEventListener("pointercancel", release);
}
