// I LOVE PINK — the seam, the side switch, the particles. No library, no build step.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- side: sweet or dark, remembered ---------- */
  const flash = Object.assign(document.createElement("div"), { className: "flash" });
  document.body.appendChild(flash);
  const meta = document.querySelector('meta[name="theme-color"]');
  let saved = null;
  try { saved = localStorage.getItem("ilp-side"); } catch (e) {}
  setSide(saved === "sweet" ? "sweet" : "dark", false);

  function setSide(side, animate = true) {
    if (root.dataset.side === side && animate) return;
    root.dataset.side = side;
    meta.setAttribute("content", side === "sweet" ? "#fff0f7" : "#07000a");
    try { localStorage.setItem("ilp-side", side); } catch (e) {}
    if (animate && !reduce) { flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); }
    if (fx) fx.mode(side);
  }
  document.getElementById("flip").addEventListener("click", () => setSide(root.dataset.side === "sweet" ? "dark" : "sweet"));
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => setSide(b.dataset.go)));

  /* ---------- the seam: one face, two sides ---------- */
  const hero = document.getElementById("hero");
  const seam = document.getElementById("seam");
  let pos = 50, target = 50, dragging = false, idle = true, t0 = performance.now();
  const setSeam = v => { pos = v; hero.style.setProperty("--seam", v + "%"); seam.setAttribute("aria-valuenow", Math.round(v)); };
  const fromEvent = e => {
    const r = hero.getBoundingClientRect();
    return Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100));
  };
  hero.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse" || dragging) { idle = false; target = fromEvent(e); }
  });
  hero.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { idle = true; t0 = performance.now(); } });
  seam.addEventListener("pointerdown", e => { dragging = true; idle = false; seam.setPointerCapture(e.pointerId); });
  seam.addEventListener("pointermove", e => { if (dragging) target = fromEvent(e); });
  const end = () => { if (dragging) { dragging = false; idle = true; t0 = performance.now(); } };
  seam.addEventListener("pointerup", end); seam.addEventListener("pointercancel", end);
  hero.addEventListener("click", e => { if (!e.target.closest("a") && e.pointerType !== "mouse") { idle = false; target = fromEvent(e); setTimeout(() => { idle = true; t0 = performance.now(); }, 2600); } });
  seam.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { idle = false; target = Math.min(96, Math.max(4, target + (e.key === "ArrowLeft" ? -5 : 5))); e.preventDefault(); }
  });
  (function seamLoop(now) {
    if (idle && !reduce) target = 50 + Math.sin((now - t0) / 1800) * 9;   // breathes on its own until touched
    setSeam(pos + (target - pos) * 0.12);
    requestAnimationFrame(seamLoop);
  })(performance.now());

  /* ---------- nav turns solid past the hero ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > innerHeight * 0.75);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* ---------- particles: hearts and sparkles by day, neon rain and embers by night ---------- */
  function Fx(canvas) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, parts = [], side = "dark", running = !reduce;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
    };
    addEventListener("resize", resize); resize();
    const count = () => Math.round(Math.min(70, innerWidth / 18));
    const spawn = (anywhere) => {
      const s = side === "sweet";
      return {
        x: Math.random() * w, y: anywhere ? Math.random() * h : (s ? h + 20 : -20),
        v: (s ? -(0.25 + Math.random() * 0.6) : 1.2 + Math.random() * 3.2) * dpr,
        drift: (Math.random() - 0.5) * 0.4 * dpr,
        size: (s ? 6 + Math.random() * 10 : 1 + Math.random() * 1.6) * dpr,
        len: (14 + Math.random() * 60) * dpr,
        kind: s ? (Math.random() < 0.55 ? "heart" : "spark") : (Math.random() < 0.8 ? "rain" : "ember"),
        a: 0.25 + Math.random() * 0.6, ph: Math.random() * 6.28,
      };
    };
    const heart = (x, y, s) => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      ctx.fill();
    };
    const star = (x, y, s) => {
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    };
    const frame = (now) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      while (parts.length < count()) parts.push(spawn(true));
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y += p.v; p.x += p.drift + (p.kind === "heart" ? Math.sin(now / 900 + p.ph) * 0.35 * dpr : 0);
        if (p.y > h + 80 || p.y < -80) { parts[i] = spawn(false); continue; }
        const tw = 0.6 + 0.4 * Math.sin(now / 400 + p.ph);
        if (p.kind === "rain") {
          const g = ctx.createLinearGradient(p.x, p.y - p.len, p.x, p.y);
          g.addColorStop(0, "rgba(255,45,149,0)"); g.addColorStop(1, `rgba(255,92,184,${p.a})`);
          ctx.strokeStyle = g; ctx.lineWidth = p.size; ctx.beginPath(); ctx.moveTo(p.x, p.y - p.len); ctx.lineTo(p.x, p.y); ctx.stroke();
        } else if (p.kind === "ember") {
          ctx.fillStyle = `rgba(255,45,149,${p.a * tw})`; ctx.shadowColor = "#ff2d95"; ctx.shadowBlur = 12 * dpr;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.4, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
        } else if (p.kind === "heart") {
          ctx.fillStyle = `rgba(255,92,184,${p.a * 0.55})`; heart(p.x, p.y, p.size);
        } else {
          ctx.fillStyle = `rgba(255,255,255,${p.a * tw})`; star(p.x, p.y, p.size * 0.45);
          ctx.fillStyle = `rgba(200,162,255,${p.a * tw * 0.6})`; star(p.x, p.y, p.size * 0.2);
        }
      }
      requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", () => {
      const vis = !document.hidden && !reduce;
      if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
    });
    if (running) requestAnimationFrame(frame);
    return { mode(s) { side = s; parts = []; } };
  }
  var fx = Fx(document.getElementById("fx"));
  fx.mode(root.dataset.side);
})();
