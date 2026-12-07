// sfx.js: a short chime when an answer is marked correct, and a soft low
// tone when it is marked wrong.
//
// The sounds are made with Web Audio, so there are no audio files. They play
// when the drill's #feedback box turns green ("feedback ok") or red
// ("feedback bad"), which also covers answers you mark yourself (Y / N in
// Romaji → English mode). A 🔊 / 🔇 button beside the theme button mutes
// both; that choice is remembered.
// Load it after the page's markup (it looks for #feedback).
//
// Phones: iOS only lets a page start audio during a tap or key press, but the
// chime plays after the tap is handled (or seconds later, after a spoken
// answer). So the first tap or key press anywhere "unlocks" audio by playing
// a silent sound; after that the chime can play at any time.

(function () {
  const KEY = "drill-sound";
  let on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (_) {}

  let ctx = null;
  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    // "suspended" until unlocked; iOS also uses "interrupted" after switching apps.
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    if (!on) return;                      // muted: nothing to unlock yet
    if (ctx && ctx.state === "running") return;   // already unlocked
    const ac = audio();
    if (!ac) return;
    const src = ac.createBufferSource();
    src.buffer = ac.createBuffer(1, 1, 22050);
    src.connect(ac.destination);
    src.start(0);
  }
  for (const type of ["pointerdown", "touchend", "keydown"]) {
    document.addEventListener(type, unlock, { capture: true, passive: true });
  }

  // One note with a soft overtone, quick attack, gentle fade. The chime uses
  // a bell-like sine; the wrong tone a mellow triangle.
  function note(ac, freq, start, length, volume, type = "sine") {
    for (const [mult, vol] of [[1, volume], [2, volume * 0.25]]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq * mult;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      osc.connect(gain).connect(ac.destination);
      osc.start(start);
      osc.stop(start + length + 0.02);
    }
  }

  // Rising two-note chime (E6 → A6).
  function correct() {
    if (!on) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + 0.01;
    note(ac, 1318.5, t, 0.18, 0.18);
    note(ac, 1760, t + 0.09, 0.35, 0.18);
  }

  // Falling two-note tone (A3 → F3): low and soft, not a buzzer.
  function wrong() {
    if (!on) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + 0.01;
    note(ac, 220, t, 0.16, 0.22, "triangle");
    note(ac, 174.6, t + 0.12, 0.32, 0.22, "triangle");
  }

  // Play when #feedback turns "ok" or "bad" (once, not again while it stays).
  function watch() {
    const fb = document.getElementById("feedback");
    if (!fb) return;
    const result = () => fb.classList.contains("hidden") ? null
      : fb.classList.contains("ok") ? "ok" : fb.classList.contains("bad") ? "bad" : null;
    let was = result();
    new MutationObserver(() => {
      const now = result();
      if (now && now !== was) (now === "ok" ? correct : wrong)();
      was = now;
    }).observe(fb, { attributes: true, attributeFilter: ["class"] });
  }

  function addButton() {
    const style = document.createElement("style");
    style.textContent = `
      #sound-toggle {
        position: absolute; top: 12px; right: 56px; z-index: 20;
        width: 36px; height: 36px; border-radius: 50%; cursor: pointer;
        font-size: 16px; line-height: 1; padding: 0;
        background: var(--card, #fff); color: var(--ink, #222);
        border: 1px solid var(--line, #ddd);
      }
      #sound-toggle:hover { border-color: var(--accent, #b4432f); }
    `;
    document.head.appendChild(style);
    const btn = document.createElement("button");
    btn.id = "sound-toggle";
    btn.type = "button";
    const paint = () => {
      btn.textContent = on ? "🔊" : "🔇";
      btn.title = btn.ariaLabel = on ? "Mute sounds" : "Turn sounds on";
    };
    // Keep focus (and the phone keyboard) on the answer box.
    btn.addEventListener("pointerdown", e => e.preventDefault());
    btn.addEventListener("keydown", e => { if (e.key === "Enter") e.stopPropagation(); });
    btn.onclick = () => {
      on = !on;
      try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (_) {}
      paint();
      correct();          // a preview when switching on
    };
    paint();
    document.body.appendChild(btn);
  }

  function init() { watch(); addButton(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.Sfx = { correct, wrong };
})();
