(() => {
  "use strict";

  // The waveform bars and line timings are from each edit's own audio.
  const tracks = {
    "twice": {"length": 10.733, "line": [[0.0, "You sent me a picture,"], [1.42, "I zoomed in twice."], [2.97, "Not on your face,"], [3.97, "on the cake you tried."], [5.3, "You said, “You’re impossible.”"], [6.87, "Maybe you’re right."], [8.0, "But you still sent another one that night."]], "wave": [92, 89, 75, 83, 58, 61, 80, 58, 77, 73, 94, 93, 91, 77, 82, 60, 48, 86, 58, 51, 58, 94, 92, 89, 83, 86, 62, 59, 87, 59, 63, 60, 91, 86, 88, 87, 87, 66, 64, 81, 78, 83, 85, 89, 89, 65]},
    "replay": {"length": 11.1, "line": [[0, "Then you said my name"], [1.35, "with that little grin,"], [2.69, "and there goes everything"], [3.9, "I practiced in my head again."], [5.41, "[heartbeat]"], [6.37, "I can’t play it cool,"], [8.01, "and I don’t even want to."]], "wave": [76, 50, 50, 58, 47, 58, 44, 54, 77, 83, 85, 83, 67, 55, 51, 52, 54, 47, 60, 55, 63, 68, 76, 50, 43, 53, 54, 59, 60, 80, 60, 85, 85, 89, 79, 94, 84, 81, 88, 83, 81, 91, 83, 90, 84, 67]},
    "after-hours": {"length": 12.4, "line": [[0, "If I could take back every stupid line,"], [3.41, "I’d probably say them all another time."], [6.43, "I can’t play it cool,"], [8.22, "and I don’t even want to."]], "wave": [79, 71, 90, 74, 74, 88, 76, 82, 84, 86, 79, 94, 73, 82, 76, 71, 82, 72, 79, 92, 75, 86, 86, 81, 56, 59, 79, 61, 85, 86, 89, 82, 91, 88, 83, 88, 84, 79, 93, 83, 85, 89, 71, 40, 22, 15]}
  };
  const audio = document.querySelector("audio");
  const cuts = Array.from(document.querySelectorAll(".cut"));
  const status = document.querySelector(".problem");
  const lyric = document.querySelector(".lyric");
  const quote = lyric.textContent;
  const art = document.querySelector("#selected-art");
  const share = document.querySelector(".share");
  const notice = document.querySelector(".notice");
  let current, attempt = 0, hideNotice;
  const id = cut => cut.dataset.audio.split(".")[0];
  const meta = cut => tracks[id(cut)];
  const hash = () => window.location.hash.slice(1);
  const matchHash = () => cuts.find(cut => id(cut) === hash());

  function reflect() {
    const playing = current && !audio.paused && !audio.ended;
    document.body.classList.toggle("playing", Boolean(playing));
    for (const cut of cuts) {
      const active = cut === current;
      cut.classList.toggle("current", active);
      cut.setAttribute("aria-label", (active && playing ? "Pause " : "Play ") +
        cut.dataset.name + ", " + cut.querySelector("small").textContent);
    }
  }

  function update() {
    if (!current) return;
    const {length, line} = meta(current);
    const elapsed = audio.currentTime;
    const wave = current.querySelector(".wave").children;
    for (let i = 0; i < wave.length; i++) {
      wave[i].classList.toggle("past", i < elapsed / length * wave.length);
    }
    let next = line[0][1];
    for (const [time, text] of line) {
      if (time <= elapsed) next = text;
    }
    if (lyric.textContent !== next) lyric.textContent = next;
  }

  function select(cut) {
    ++attempt;
    audio.pause();
    status.textContent = "";
    current = cut;
    if (cut) {
      audio.src = cut.dataset.audio;
      art.src = id(cut) + ".webp";
      art.hidden = false;
      lyric.textContent = meta(cut).line[0][1];
      cut.querySelectorAll(".past").forEach(bar => bar.classList.remove("past"));
    } else {
      art.hidden = true;
      lyric.textContent = quote;
    }
    reflect();
  }

  function unavailable() {
    status.textContent = "This preview couldn’t play. Try again or use a streaming link above.";
    reflect();
  }

  async function toggle(cut) {
    if (cut === current && !audio.paused) {
      ++attempt;
      audio.pause();
      return;
    }
    if (current !== cut || audio.error) select(cut);
    if (audio.ended) audio.currentTime = 0;
    const request = ++attempt;
    status.textContent = "";
    try {
      await audio.play();
    } catch (error) {
      if (attempt === request && error.name !== "AbortError") unavailable();
    }
  }

  for (const cut of cuts) {
    const wave = cut.querySelector(".wave");
    for (const value of meta(cut).wave) {
      const bar = document.createElement("i");
      bar.style.height = value + "%";
      wave.append(bar);
    }
    cut.addEventListener("click", () => toggle(cut));
  }
  art.addEventListener("error", () => { art.hidden = true; });
  audio.addEventListener("timeupdate", update);
  for (const event of ["playing", "pause", "ended"]) audio.addEventListener(event, reflect);
  audio.addEventListener("error", () => { if (current && audio.error) unavailable(); });
  window.addEventListener("hashchange", () => select(matchHash()));
  // Mobile handoffs can launch the music app without unloading this page.
  function pausePreview() {
    ++attempt;
    audio.pause();
  }
  for (const link of document.querySelectorAll("a[href]")) link.addEventListener("click", pausePreview);
  window.addEventListener("pagehide", pausePreview);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pausePreview(); });
  select(matchHash());
  document.querySelector(".edits").hidden = false;

  function announce(message, delay) {
    clearTimeout(hideNotice);
    notice.textContent = message;
    hideNotice = setTimeout(() => { notice.textContent = ""; }, delay);
  }

  share.addEventListener("click", async () => {
    const url = document.querySelector('link[rel="canonical"]').href +
      (current ? "#" + id(current) : "");
    if (navigator.share) {
      try {
        await navigator.share({ title: "CAN’T PLAY IT COOL — I LOVE PINK", url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      announce("Link copied", 2300);
    } catch {
      announce(url, 16000);
    }
  });
  share.hidden = false;
})();
