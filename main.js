// I LOVE PINK: one pink light over a face in the dark. No library, no build step.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("year").textContent = new Date().getFullYear();

  const nav = document.querySelector(".nav"), hero = document.getElementById("hero");
  const onScroll = () => nav.classList.toggle("solid", scrollY > innerHeight * 0.7);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // the light: it drifts slowly between the lit cheek and the dark one, and comes when a hand moves over it
  let x = 44, y = 34, tx = x, ty = y, handUntil = 0, seen = true, running = false;
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
    handUntil = performance.now() + 2200;
    if (still) { x = tx; y = ty; place(); }
  });
  const place = () => { hero.style.setProperty("--x", x.toFixed(2) + "%"); hero.style.setProperty("--y", y.toFixed(2) + "%"); };
  const step = now => {
    if (!seen || document.hidden) { running = false; return; }
    if (now > handUntil) { tx = 50 + Math.sin(now / 3400) * 17; ty = 36 + Math.sin(now / 2300) * 9; }
    const k = now > handUntil ? 0.02 : 0.09;
    x += (tx - x) * k; y += (ty - y) * k; place(); requestAnimationFrame(step);
  };
  const wake = () => { if (!still && !running && seen && !document.hidden) { running = true; requestAnimationFrame(step); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake); wake();

  // a finger laid on the face brings the light at once
  hero.addEventListener("pointerdown", e => {
    const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100; handUntil = performance.now() + 2600;
  });

  // his sentence lights up as it climbs the screen; the studio's tubes strike once when you reach it
  const line = document.querySelector(".between"), room = document.getElementById("room");
  const read = () => {
    const r = line.getBoundingClientRect(), p = still ? 1 : Math.min(1, Math.max(0, (innerHeight * .92 - r.top) / (innerHeight * .5 + r.height * .5)));
    line.style.setProperty("--p", p.toFixed(3));
  };
  let due = false;
  addEventListener("scroll", () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; read(); }); } }, { passive: true });
  addEventListener("resize", read); read();
  const door = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { room.classList.add("on"); door.disconnect(); } }, { threshold: .4 });
  door.observe(room);

  // neon rain and embers; it rests while the page is hidden
  const cv = document.getElementById("fx"), ctx = cv.getContext("2d");
  let w, h, d, drops = [], raining = false;
  const size = () => { d = Math.min(devicePixelRatio || 1, 2); w = cv.width = innerWidth * d; h = cv.height = innerHeight * d; drops = []; };
  addEventListener("resize", size); size();
  const drop = any => ({ x: Math.random() * w, y: any ? Math.random() * h : -20, v: (1.2 + Math.random() * 3.2) * d, s: (1 + Math.random() * 1.4) * d,
    len: (14 + Math.random() * 60) * d, ember: Math.random() < .2, a: .2 + Math.random() * .5, ph: Math.random() * 6.28, side: (Math.random() - .5) * .4 * d });
  const rain = now => {
    if (document.hidden) { raining = false; return; }
    ctx.clearRect(0, 0, w, h);
    const n = Math.round(Math.min(64, innerWidth / 18)); while (drops.length < n) drops.push(drop(true));
    drops.forEach((p, i) => {
      p.y += p.v; p.x += p.side; if (p.y > h + 80) { drops[i] = drop(false); return; }
      if (p.ember) {
        ctx.fillStyle = `rgba(255,45,149,${p.a * (.6 + .4 * Math.sin(now / 400 + p.ph))})`; 
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 1.4, 0, 6.28); ctx.fill(); const e = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 6); e.addColorStop(0, `rgba(255,45,149,${p.a * .5})`); e.addColorStop(1, "rgba(255,45,149,0)"); ctx.fillStyle = e; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 6, 0, 6.28); ctx.fill();
      } else {
        const g = ctx.createLinearGradient(p.x, p.y - p.len, p.x, p.y); g.addColorStop(0, "rgba(255,45,149,0)"); g.addColorStop(1, `rgba(255,92,184,${p.a})`);
        ctx.strokeStyle = g; ctx.lineWidth = p.s; ctx.beginPath(); ctx.moveTo(p.x, p.y - p.len); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    });
    requestAnimationFrame(rain);
  };
  const pour = () => { if (!still && !raining && !document.hidden) { raining = true; requestAnimationFrame(rain); } };
  document.addEventListener("visibilitychange", pour); pour();
})();
