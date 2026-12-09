// Drawing pad and stroke matching for the kanji writing drill.
// The pad is an SVG on KanjiVG's 109 x 109 grid, so what you draw and the
// KanjiVG reference strokes share one coordinate system.

const SVGNS = "http://www.w3.org/2000/svg";

function el(tag, attrs, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

// Builds the pad inside `host`. Calls onStroke(points) when a stroke ends.
function makePad(host, onStroke) {
  const svg = el("svg", { viewBox: "0 0 109 109", class: "pad" }, host);
  el("rect", { x: 0.5, y: 0.5, width: 108, height: 108, class: "pad-frame" }, svg);
  el("line", { x1: 54.5, y1: 0, x2: 54.5, y2: 109, class: "pad-grid" }, svg);
  el("line", { x1: 0, y1: 54.5, x2: 109, y2: 54.5, class: "pad-grid" }, svg);
  const layers = {
    outline: el("g", { class: "layer-outline" }, svg),   // trace mode: the whole character
    guide: el("g", { class: "layer-guide" }, svg),
    ink: el("g", { class: "layer-ink" }, svg),
    ref: el("g", { class: "layer-ref" }, svg),
    live: el("g", { class: "layer-live" }, svg),
  };

  let pts = null, live = null;
  function toGrid(e) {
    const p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, q.y];
  }
  svg.addEventListener("pointerdown", e => {
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    pts = [toGrid(e)];
    live = el("polyline", { class: "stroke-live", points: pts.join(" ") }, layers.live);
  });
  svg.addEventListener("pointermove", e => {
    if (!pts) return;
    pts.push(toGrid(e));
    live.setAttribute("points", pts.join(" "));
  });
  const end = () => {
    if (!pts) return;
    const done = pts; pts = null;
    live.remove(); live = null;
    if (pathLength(done) < 3) return;   // a tap, not a stroke
    onStroke(done);
  };
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);

  return {
    svg, layers,
    clear() { for (const k in layers) layers[k].replaceChildren(); },
    addInk(points, cls) {
      return el("polyline", { class: cls || "stroke-ink", points: points.join(" ") }, layers.ink);
    },
    // transform: optional SVG transform, used to show small kana full size
    addPath(layer, d, cls, transform) {
      const p = el("path", { d, class: cls }, layers[layer]);
      if (transform) p.setAttribute("transform", transform);
      return p;
    },
  };
}

function pathLength(p) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i-1][0], p[i][1] - p[i-1][1]);
  return L;
}

// Evenly spaced points along a polyline.
function resample(p, n) {
  const total = pathLength(p), step = total / (n - 1), out = [p[0]];
  let acc = 0;
  for (let i = 1; i < p.length && out.length < n; i++) {
    let [x0, y0] = p[i-1];
    const [x1, y1] = p[i];
    let seg = Math.hypot(x1 - x0, y1 - y0);
    while (acc + seg >= step && out.length < n) {
      const t = (step - acc) / seg;
      x0 = x0 + t * (x1 - x0); y0 = y0 + t * (y1 - y0);
      out.push([x0, y0]);
      seg = Math.hypot(x1 - x0, y1 - y0);
      acc = 0;
    }
    acc += seg;
  }
  while (out.length < n) out.push(p[p.length - 1]);
  return out;
}

// Points along a KanjiVG stroke path, using a hidden SVG to measure it.
let measureSvg;
function samplePath(d, n) {
  if (!measureSvg) {
    measureSvg = el("svg", { width: 0, height: 0, style: "position:absolute;visibility:hidden" });
    document.body.appendChild(measureSvg);
  }
  const path = el("path", { d }, measureSvg);
  const L = path.getTotalLength(), out = [];
  for (let i = 0; i < n; i++) {
    const q = path.getPointAtLength(L * i / (n - 1));
    out.push([q.x, q.y]);
  }
  path.remove();
  return out;
}

// Animates reference strokes one after another, with stroke numbers.
// fit: optional { s, tx, ty } scaling, as for small kana.
function animateStrokes(pad, strokes, layer, cls, fit) {
  const g = pad.layers[layer];
  g.replaceChildren();
  const transform = fit ? `translate(${fit.tx} ${fit.ty}) scale(${fit.s})` : null;
  strokes.forEach((d, i) => {
    const p = pad.addPath(layer, d, cls, transform);
    const L = p.getTotalLength();
    p.style.strokeDasharray = L;
    p.style.strokeDashoffset = L;
    if (fit) p.style.strokeWidth = 3.2 / fit.s;
    p.getBoundingClientRect();   // apply the start state before animating
    p.style.transition = `stroke-dashoffset .55s ease-in-out ${i * 0.7}s`;
    p.style.strokeDashoffset = 0;
    let [sx, sy] = samplePath(d, 2)[0];
    if (fit) { sx = sx * fit.s + fit.tx; sy = sy * fit.s + fit.ty; }
    const t = el("text", { x: sx - 4, y: sy - 3, class: "stroke-num" }, g);
    t.textContent = i + 1;
    t.style.animationDelay = `${i * 0.7}s`;
  });
}

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
