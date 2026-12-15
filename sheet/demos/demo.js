// Shared helpers for every demo on the Elio cheat sheet.
//   Demo.loop(fn)        a requestAnimationFrame loop that only runs while the demo is on screen (fn gets dt in seconds, t)
//   Demo.reduced         true when the visitor prefers reduced motion
//   Demo.fit(canvas)     size a canvas to its box at the device pixel ratio (max 2), returns {w, h, dpr}
//   Demo.pointer(el, cb) pointer and touch position on el, in CSS px, cb({x, y, down, inside, dx, dy})
//   Demo.hint(el)        hide a .hint after the first touch
// The sheet sizes each demo frame from the height the demo posts here.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (top === self) document.documentElement.classList.add('solo');
  let visible = true, inView = true;
  const loops = [];
  // Post the content height, not the document height: the document is never shorter than the frame, so a frame could only grow.
  let lastH = 0;
  const post = () => { const h = Math.ceil(document.body ? document.body.getBoundingClientRect().height : 0); if (!h || h === lastH) return; lastH = h;
    try { parent.postMessage({ elioDemo: 1, h }, '*'); } catch (e) {} };
  addEventListener('load', post);
  addEventListener('DOMContentLoaded', () => new ResizeObserver(post).observe(document.body));
  new ResizeObserver(post).observe(document.documentElement);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; wake(); });
  // In a frame, an observer with no root watches the frame against the top window, so this pauses when the sheet scrolls past.
  const io = new IntersectionObserver(es => { inView = es[0].isIntersecting; wake(); }, { threshold: 0 });
  addEventListener('DOMContentLoaded', () => io.observe(document.body));
  let raf = 0, last = 0;
  const tick = now => {
    raf = 0;
    if (!visible || !inView) return;
    const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    loops.forEach(fn => fn(dt, now / 1000));
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (visible && inView && !raf && loops.length) { last = 0; raf = requestAnimationFrame(tick); } };
  const fit = (c, max = 2) => {
    const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, max);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { w: r.width, h: r.height, dpr };
  };
  const pointer = (el, cb) => {
    const st = { x: 0, y: 0, down: false, inside: false, dx: 0, dy: 0 };
    const at = e => { const r = el.getBoundingClientRect(); const nx = e.clientX - r.left, ny = e.clientY - r.top; st.dx = nx - st.x; st.dy = ny - st.y; st.x = nx; st.y = ny; };
    el.addEventListener('pointermove', e => { at(e); st.inside = true; cb(st, e); });
    el.addEventListener('pointerdown', e => { at(e); st.down = true; st.inside = true; el.setPointerCapture?.(e.pointerId); cb(st, e); });
    el.addEventListener('pointerup', e => { st.down = false; cb(st, e); });
    el.addEventListener('pointercancel', () => { st.down = false; st.inside = false; cb(st); });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { st.inside = false; cb(st, e); } });
    return st;
  };
  const hint = (el, stage) => { const h = typeof el === 'string' ? document.querySelector(el) : el; if (!h) return;
    const off = () => h.classList.add('gone'); (stage || h.parentElement).addEventListener('pointerdown', off, { once: true });
    (stage || h.parentElement).addEventListener('wheel', off, { once: true, passive: true }); };
  window.Demo = { reduced, loop: fn => { loops.push(fn); wake(); }, fit, pointer, hint, post };
})();
