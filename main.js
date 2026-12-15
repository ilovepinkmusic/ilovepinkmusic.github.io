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
})();
