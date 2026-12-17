function zo(t) {
  if (!Array.isArray(t) || t.some((r) => typeof r != "string" || !r.trim()))
    throw new TypeError("Part IDs must be nonempty strings.");
  return [...new Set(t)];
}
function To(t, r, { multiple: s = !0, reset: i = !1 } = {}) {
  const c = zo(t), h = c.includes(r.activeId) ? r.activeId : c[0] ?? null;
  if (h === null) return { activeId: null, selectedIds: [], anchorId: null };
  const u = i || h !== r.activeId, b = new Set(r.selectedIds), w = !s || u ? [h] : c.filter((m) => b.has(m));
  w.length || w.push(h);
  const p = !s || u || !c.includes(r.anchorId) ? h : r.anchorId;
  return { activeId: h, selectedIds: w, anchorId: p };
}
function pr(t, r, s, { multiple: i = !0, range: c = !1, additive: h = !1, toggle: u = !1 } = {}) {
  const b = zo(t), w = To(b, r, { multiple: i });
  if (!b.includes(s)) return w;
  if (!i) return { activeId: s, selectedIds: [s], anchorId: s };
  if (c) {
    const p = b.indexOf(w.anchorId), m = b.indexOf(s), k = new Set(h ? w.selectedIds : []);
    for (const l of b.slice(Math.min(p, m), Math.max(p, m) + 1)) k.add(l);
    return { activeId: s, selectedIds: b.filter((l) => k.has(l)), anchorId: w.anchorId };
  }
  if (u) {
    const p = new Set(w.selectedIds);
    p.has(s) && p.size > 1 ? p.delete(s) : p.add(s);
    const m = b.filter((l) => p.has(l));
    return { activeId: p.has(s) ? s : p.has(w.activeId) ? w.activeId : m[0], selectedIds: m, anchorId: s };
  }
  return { activeId: s, selectedIds: [s], anchorId: s };
}
const fr = [{ id: "rectangle", label: "Rectangle", width: 320, height: 220, defaults: { fillEnabled: !0, fillColour: "#51b158", borderEnabled: !0, borderColour: "#202b3d", borderWidth: 2 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "rect", attributes: { x: 0, y: 0, width: 1e3, height: 1e3 } }] }, { id: "circle", label: "Circle", width: 220, height: 220, defaults: { fillEnabled: !0, fillColour: "#51b158", borderEnabled: !0, borderColour: "#202b3d", borderWidth: 2 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "ellipse", attributes: { cx: 500, cy: 500, rx: 500, ry: 500 } }] }, { id: "line", label: "Line", width: 360, height: 4, defaults: { fillEnabled: !1, borderEnabled: !0, borderColour: "#202b3d", borderWidth: 4 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "line", attributes: { x1: 0, y1: 0, x2: 1e3, y2: 1e3 } }] }], hr = {
  shapes: fr
}, mr = [{ id: "blank", label: "Blank", objects: [] }, { id: "title", label: "Title", objects: [{ kind: "text", x: 100, y: 260, width: 1080, height: 140, text: "Presentation title", fontSize: 64, textAlign: "center" }] }, { id: "title-body", label: "Title and body", objects: [{ kind: "text", x: 100, y: 70, width: 1080, height: 110, text: "Slide title", fontSize: 52, textAlign: "left" }, { kind: "text", x: 100, y: 220, width: 1080, height: 400, text: "Add your content here.", fontSize: 32, textAlign: "left" }] }, { id: "two-columns", label: "Two columns", objects: [{ kind: "text", x: 100, y: 70, width: 1080, height: 110, text: "Slide title", fontSize: 52, textAlign: "left" }, { kind: "text", x: 100, y: 220, width: 500, height: 400, text: "Left column", fontSize: 32, textAlign: "left" }, { kind: "text", x: 680, y: 220, width: 500, height: 400, text: "Right column", fontSize: 32, textAlign: "left" }] }], gr = {
  layouts: mr
}, br = [{ id: "classic", label: "Classic", fontFamily: "system", fontSize: 33.28, textColour: "#202b3d", background: "#ffffff", fillColour: "#51b158", borderColour: "#202b3d" }, { id: "midnight", label: "Midnight", fontFamily: "arial", fontSize: 33.28, textColour: "#f1f5f9", background: "#142033", fillColour: "#397ab8", borderColour: "#a6caed" }, { id: "paper", label: "Paper", fontFamily: "georgia", fontSize: 33.28, textColour: "#392f28", background: "#fff8e8", fillColour: "#dbb571", borderColour: "#76573a" }, { id: "ocean", label: "Ocean", fontFamily: "verdana", fontSize: 33.28, textColour: "#13354b", background: "#edf8fc", fillColour: "#56b6bd", borderColour: "#216479" }], yr = {
  themes: br
}, Eo = {
  rect: ["x", "y", "width", "height", "rx", "ry"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  polygon: ["points"],
  polyline: ["points"],
  path: ["d"]
}, Fn = (t) => typeof t == "string" && /^#[0-9a-f]{6}$/i.test(t), Et = (t) => typeof t == "number" && Number.isFinite(t);
function ve(t, r) {
  if (!t) throw new Error("Slide catalog: " + r);
}
function Rn(t) {
  ve(t && typeof t.id == "string" && /^[a-z][a-z0-9-]{0,79}$/.test(t.id), "invalid entry ID"), ve(typeof t.label == "string" && t.label.trim().length > 0 && t.label.length <= 120, t.id + " needs a label");
}
function Do(t, r) {
  const s = {};
  for (const i of ["fillEnabled", "borderEnabled", "keepAspectRatio", "locked"])
    t[i] !== void 0 && (ve(typeof t[i] == "boolean", r + ": invalid " + i), s[i] = t[i]);
  for (const i of ["fillColour", "borderColour", "textColour"])
    t[i] !== void 0 && (ve(Fn(t[i]), r + ": invalid " + i), s[i] = t[i]);
  for (const [i, c, h] of [["fontSize", 8, 200], ["borderWidth", 1, 20], ["rotation", -180, 180], ["cropX", 0, 100], ["cropY", 0, 100]])
    t[i] !== void 0 && (ve(Et(t[i]) && t[i] >= c && t[i] <= h, r + ": invalid " + i), s[i] = t[i]);
  for (const [i, c] of [["textAlign", ["left", "center", "right", "justify"]], ["fontFamily", ["system", "arial", "verdana", "georgia", "times", "courier"]], ["imageFit", ["contain", "cover"]]])
    t[i] !== void 0 && (ve(c.includes(t[i]), r + ": invalid " + i), s[i] = t[i]);
  return s;
}
function dn(t) {
  Rn(t), ve(Et(t.width) && t.width > 0 && t.width <= 1280 && Et(t.height) && t.height > 0 && t.height <= 720, t.id + ": invalid default dimensions"), ve(Array.isArray(t.viewBox) && t.viewBox.length === 4 && t.viewBox.every(Et) && t.viewBox[2] > 0 && t.viewBox[3] > 0, t.id + ": invalid SVG viewBox"), ve(Array.isArray(t.elements) && t.elements.length > 0 && t.elements.length <= 64, t.id + ": needs 1–64 SVG elements");
  const r = t.elements.map((s) => {
    ve(s && Object.hasOwn(Eo, s.tag), t.id + ": unsupported SVG element"), ve(s.attributes && typeof s.attributes == "object", t.id + ": missing SVG attributes");
    const i = {};
    for (const [c, h] of Object.entries(s.attributes))
      ve(Eo[s.tag].includes(c), t.id + ": unsupported SVG attribute " + c), c === "d" ? ve(typeof h == "string" && h.length <= 65536 && /^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(h), t.id + ": invalid path") : c === "points" ? ve(typeof h == "string" && h.length <= 65536 && /^[0-9eE+.,\s-]+$/.test(h), t.id + ": invalid points") : ve(Et(h), t.id + ": invalid SVG coordinate"), i[c] = h;
    return { tag: s.tag, attributes: i };
  });
  return { id: t.id, label: t.label, width: t.width, height: t.height, defaults: Do(t.defaults || {}, t.id), viewBox: [...t.viewBox], elements: r };
}
function wr(t, r) {
  Rn(t), ve(Array.isArray(t.objects) && t.objects.length <= 100, t.id + ": invalid objects array"), t.background !== void 0 && ve(Fn(t.background), t.id + ": invalid background"), t.notes !== void 0 && ve(typeof t.notes == "string", t.id + ": invalid notes");
  const s = t.objects.map((i) => {
    ve(i && ["text", "shape", "image"].includes(i.kind), t.id + ": unsupported object kind"), ve(["x", "y", "width", "height"].every((h) => Et(i[h])) && i.x >= 0 && i.y >= 0 && i.width > 0 && i.height > 0 && i.x + i.width <= 1280 && i.y + i.height <= 720, t.id + ": object is outside the slide");
    const c = { kind: i.kind, x: i.x, y: i.y, width: i.width, height: i.height, ...Do(i, t.id) };
    return i.kind === "text" && (ve(typeof i.text == "string", t.id + ": text object needs text"), c.text = i.text), i.kind === "shape" && (ve(r.has(i.shapeId), t.id + ": unknown shape " + i.shapeId), c.shapeId = i.shapeId), i.kind === "image" && (ve(typeof i.source == "string" && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(i.source), t.id + ": image needs embedded image data"), c.source = i.source, c.alt = typeof i.alt == "string" ? i.alt : ""), i.group !== void 0 && (ve(typeof i.group == "string" && i.group.length <= 80, t.id + ": invalid group"), c.group = i.group), c;
  });
  return { id: t.id, label: t.label, objects: s, ...t.background !== void 0 ? { background: t.background } : {}, ...t.notes !== void 0 ? { notes: t.notes } : {} };
}
function un(t) {
  Rn(t), ve(["system", "arial", "verdana", "georgia", "times", "courier"].includes(t.fontFamily), t.id + ": invalid theme font"), ve(Et(t.fontSize) && t.fontSize >= 8 && t.fontSize <= 200, t.id + ": invalid theme font size");
  const r = { id: t.id, label: t.label, fontFamily: t.fontFamily, fontSize: t.fontSize };
  for (const s of ["textColour", "background", "fillColour", "borderColour"])
    ve(Fn(t[s]), t.id + ": invalid theme " + s), r[s] = t[s];
  return r;
}
function pn(t = {}) {
  const r = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), c = t.shapes === void 0 ? hr.shapes : t.shapes, h = t.layouts === void 0 ? gr.layouts : t.layouts;
  ve(Array.isArray(c) && c.length > 0, "shapes must be a nonempty array"), ve(Array.isArray(h) && h.length > 0, "layouts must be a nonempty array");
  for (const b of c) {
    const w = dn(b);
    ve(!r.has(b.id), "duplicate shape ID " + b.id), r.set(b.id, w);
  }
  for (const b of h) {
    const w = wr(b, r);
    ve(!s.has(b.id), "duplicate layout ID " + b.id), s.set(b.id, w);
  }
  const u = t.themes === void 0 ? yr.themes : t.themes;
  ve(Array.isArray(u) && u.length > 0, "themes must be a nonempty array");
  for (const b of u) {
    const w = un(b);
    ve(!i.has(b.id), "duplicate theme ID " + b.id), i.set(b.id, w);
  }
  return { shapes: r, layouts: s, themes: i };
}
async function ui(t) {
  const r = await Promise.all(["shapes", "layouts", "themes"].map(async (i) => {
    const c = await fetch(new URL(i + ".json", t), { cache: "no-cache" });
    if (!c.ok) throw new Error("Could not load slide " + i + " catalog (HTTP " + c.status + ").");
    const h = await c.json();
    return ve(h && h.version === 1, "unsupported " + i + " catalog version"), ve(Array.isArray(h[i]), i + " catalog needs a " + i + " array"), h[i];
  })), s = { shapes: r[0], layouts: r[1], themes: r[2] };
  return pn(s), s;
}
const Ct = { system: "system-ui, sans-serif", arial: "Arial, Helvetica, sans-serif", verdana: "Verdana, Geneva, sans-serif", georgia: "Georgia, serif", times: '"Times New Roman", Times, serif', courier: '"Courier New", Courier, monospace' };
function On(t = {}) {
  const r = {};
  Object.hasOwn(Ct, t.fontFamily) && (r.fontFamily = t.fontFamily), t.fontSize != null && Number.isFinite(Number(t.fontSize)) && Number(t.fontSize) >= 8 && Number(t.fontSize) <= 200 && (r.fontSize = Number(t.fontSize));
  for (const s of ["textColour", "highlightColour"]) /^#[0-9a-f]{6}$/i.test(t[s] || "") && (r[s] = t[s]);
  return r;
}
function Po(t) {
  const r = On(t), s = { "data-slide-text-style": "" }, i = [];
  r.fontFamily && (s["data-font-family"] = r.fontFamily, i.push("font-family:" + Ct[r.fontFamily])), r.fontSize && (s["data-font-size"] = String(r.fontSize), i.push("font-size:" + r.fontSize + "px", "--slide-text-size:" + r.fontSize));
  for (const [c, h, u] of [["textColour", "text-colour", "color"], ["highlightColour", "highlight-colour", "background-color"]])
    r[c] && (s["data-" + h] = r[c], i.push(u + ":" + r[c]));
  return i.length && (s.style = i.join(";")), s;
}
function xr(t) {
  return t.create({
    name: "slideTextStyle",
    addAttributes() {
      return Object.fromEntries([["fontFamily", "font-family"], ["fontSize", "font-size"], ["textColour", "text-colour"], ["highlightColour", "highlight-colour"]].map(([r, s]) => [r, {
        default: null,
        parseHTML: (i) => On({ [r]: i.getAttribute("data-" + s) })[r] ?? null
      }]));
    },
    parseHTML() {
      return [{ tag: "span[data-slide-text-style]" }];
    },
    renderHTML({ mark: r }) {
      return ["span", Po(r.attrs), 0];
    }
  });
}
function vr(t, r) {
  const s = t.ownerDocument, i = t.querySelectorAll(".slide-menu-bar")[1], c = s.createElement("div");
  c.className = "slide-text-format", c.dataset.control = "text-format", c.hidden = !0, c.setAttribute("role", "group"), c.setAttribute("aria-label", "Selected text formatting");
  let h = !1;
  const u = {};
  for (const k of ["font-family", "font-size", "text-colour"]) {
    const l = t.querySelector('[data-control="' + k + '"]'), v = l.parentNode;
    c.append(l), v.remove(), u[k] = l;
  }
  u["font-family"].setAttribute("aria-label", "Font"), u["font-size"].setAttribute("aria-label", "Font size"), u["font-size"].step = "0.5", u["text-colour"].setAttribute("aria-label", "Text colour");
  for (const [k, l, v] of [[-1, "keyboard_arrow_down", "Decrease font size"], [1, "keyboard_arrow_up", "Increase font size"]]) {
    const x = s.createElement("button");
    x.className = "clist-action-btn btn-small btn-interior", x.title = v, x.setAttribute("aria-label", v), x.dataset.control = k < 0 ? "font-smaller" : "font-larger";
    const a = s.createElement("span");
    a.className = "material-icons md-18 md-light", a.textContent = l, x.append(a), x.addEventListener("click", () => {
      !h && !c.hidden && !x.disabled && r("fontSize", Math.max(8, Math.min(200, Number(u["font-size"].value) + k)));
    }), c.insertBefore(x, u["text-colour"]), u[x.dataset.control] = x;
  }
  const b = s.createElement("input");
  b.type = "color", b.value = "#ffff00", b.dataset.control = "highlight-colour", b.title = "Highlighting colour", b.setAttribute("aria-label", "Highlighting colour"), b.addEventListener("input", () => {
    !h && !c.hidden && !b.disabled && r("highlightColour", b.value);
  }), c.append(b), u["highlight-colour"] = b;
  const w = s.createElement("button");
  w.className = "btn-small btn-interior btn-secondary", w.textContent = "No highlight", w.title = "Remove highlighting", w.dataset.control = "clear-highlight", w.addEventListener("click", () => {
    !h && !c.hidden && !w.disabled && r("highlightColour", null);
  }), c.append(w), u["clear-highlight"] = w;
  for (const k of ["bold", "italic", "edit-link", "remove-link", "ordered-list", "bullet-list"]) {
    const l = t.querySelector('[data-control="' + k + '"]');
    c.append(l), u[k] = l;
  }
  const p = t.querySelector('[data-control="fit-text"]');
  p && (p.textContent = "Fit", p.title = "Grow or shrink text to fill the box", c.append(p), u["fit-text"] = p);
  const m = t.querySelector('[data-control="text-overflow-status"]');
  return m && (m.hidden = !0, c.append(m)), i.insertBefore(c, t.querySelector('[data-control="object-format"]')), { update(k, l, v) {
    if (!h) {
      c.hidden = !k, i.dataset.textFormatOpen = String(k);
      for (const x of Object.values(u)) x.disabled = !v;
      k && (u["font-family"].value = l.family, u["font-size"].value = String(Math.round(l.size * 2) / 2), u["text-colour"].value = l.colour, b.value = l.highlight || "#ffff00");
    }
  }, destroy() {
    h = !0, c.remove(), delete i.dataset.textFormatOpen;
  } };
}
function Fo(t, r) {
  const s = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", codeBlock: "pre", horizontalRule: "hr", hardBreak: "br" }, i = { bold: "strong", italic: "em", strike: "s", code: "code", underline: "u" };
  function c(u) {
    if (typeof u.toDelta == "function") {
      const m = r.createDocumentFragment();
      for (const k of u.toDelta()) {
        if (typeof k.insert != "string") continue;
        let l = r.createTextNode(k.insert);
        for (const [v, x] of Object.entries(k.attributes || {})) {
          let a;
          if (i[v] ? a = r.createElement(i[v]) : v === "link" && typeof x?.href == "string" && /^(https?:|mailto:|tel:)/i.test(x.href) && (a = r.createElement("a"), a.href = x.href, a.target = x.target === "_self" ? "_self" : "_blank", typeof x.title == "string" && (a.title = x.title.slice(0, 500)), typeof x.ariaLabel == "string" && x.ariaLabel && a.setAttribute("aria-label", x.ariaLabel.slice(0, 500)), a.rel = "noopener noreferrer"), v === "slideTextStyle") {
            a = r.createElement("span");
            for (const [A, C] of Object.entries(Po(x))) a.setAttribute(A, C);
          }
          a && (a.append(l), l = a);
        }
        m.append(l);
      }
      return m;
    }
    const b = u.getAttributes?.() || {}, w = u.nodeName === "heading" ? "h" + Math.max(1, Math.min(6, Number(b.level) || 1)) : s[u.nodeName] || "div", p = r.createElement(w);
    u.nodeName === "orderedList" && Number.isInteger(b.start) && (p.start = b.start);
    for (const m of u.toArray?.() || []) p.append(c(m));
    return p;
  }
  const h = r.createDocumentFragment();
  for (const u of t.toArray()) h.append(c(u));
  return h;
}
function kr({ renderSlide: t, navigate: r, jump: s, present: i, end: c }) {
  const h = window.open("", "_blank", "popup,width=1200,height=850");
  if (!h) throw new Error("Allow pop-up windows for CList to open Presenter view.");
  const u = h.document;
  u.title = "CList Slides — Presenter view", u.documentElement.lang = "en";
  for (const L of document.querySelectorAll('link[rel="stylesheet"], style')) u.head.append(L.cloneNode(!0));
  u.body.className = "clist-presenter-page";
  const b = u.createElement("main");
  b.className = "clist-slides presenter-console", u.body.replaceChildren(b);
  const w = u.createElement("header");
  w.className = "presenter-header";
  const p = u.createElement("h1");
  p.textContent = "Presenter view";
  const m = u.createElement("span"), k = u.createElement("span"), l = u.createElement("p");
  m.dataset.control = "presenter-position", k.dataset.control = "presenter-timer", k.setAttribute("aria-label", "Elapsed presentation time"), l.setAttribute("role", "status"), w.append(p, m, k);
  function v(L) {
    console.error("Presenter view failed:", L), l.textContent = L.message;
  }
  function x(L, P, K) {
    const oe = u.createElement("button");
    return oe.className = "btn-small btn-interior", oe.textContent = L, oe.title = L, oe.dataset.control = P, oe.addEventListener("click", () => {
      try {
        Promise.resolve(K()).catch(v);
      } catch (ie) {
        v(ie);
      }
    }), w.append(oe), oe;
  }
  const a = x("Previous", "presenter-previous", () => r(-1)), A = x("Next", "presenter-next", () => r(1)), C = x("Present", "presenter-start", i), T = x("End presentation", "presenter-end", c);
  let y = 0, z = null;
  function U() {
    const L = Math.floor((y + (z === null ? 0 : Date.now() - z)) / 1e3);
    k.textContent = "Elapsed " + String(Math.floor(L / 60)).padStart(2, "0") + ":" + String(L % 60).padStart(2, "0");
  }
  x("Reset timer", "presenter-reset-timer", () => {
    y = 0, z !== null && (z = Date.now()), U();
  });
  const se = u.createElement("div");
  se.className = "presenter-grid";
  function X(L, P) {
    const K = u.createElement("section"), oe = u.createElement("h2"), ie = u.createElement("div");
    return oe.textContent = L, ie.dataset.control = P, K.append(oe, ie), se.append(K), ie;
  }
  const te = X("Current slide", "presenter-current"), N = X("Next slide", "presenter-upcoming"), $ = u.createElement("h2"), V = u.createElement("div"), J = u.createElement("p");
  $.textContent = "Speaker notes", V.className = "presenter-notes", V.dataset.control = "presenter-notes", J.className = "helper", J.textContent = "Keep this window on your screen. Present shows only the slides in the main window. Arrow keys navigate; Escape ends the presentation.", b.append(w, J, l, se, $, V), h.addEventListener("keydown", (L) => {
    if (!(L.ctrlKey || L.altKey || L.metaKey || L.isComposing || L.key === " " && L.target?.tagName === "BUTTON" || !["ArrowRight", "ArrowDown", "PageDown", " ", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End", "Escape"].includes(L.key))) {
      L.preventDefault();
      try {
        L.key === "Escape" ? Promise.resolve(c()).catch(v) : L.key === "Home" || L.key === "End" ? s(L.key === "Home" ? "first" : "last") : r(["ArrowLeft", "ArrowUp", "PageUp"].includes(L.key) ? -1 : 1);
      } catch (K) {
        v(K);
      }
    }
  });
  const ne = window.setInterval(() => {
    h.closed ? window.clearInterval(ne) : U();
  }, 250);
  function ee() {
    window.clearInterval(ne), h.closed || h.close(), window.removeEventListener("beforeunload", ee);
  }
  return h.addEventListener("unload", () => {
    window.clearInterval(ne), window.removeEventListener("beforeunload", ee);
  }), window.addEventListener("beforeunload", ee), U(), {
    get closed() {
      return h.closed;
    },
    focus() {
      h.focus();
    },
    close: ee,
    update({ id: L, nextId: P, index: K, total: oe, notes: ie, presenting: le }) {
      if (!h.closed) {
        if (m.textContent = "Slide " + (K + 1) + " of " + oe, V.textContent = ie || "No speaker notes for this slide.", te.replaceChildren(t(L, u)), P) N.replaceChildren(t(P, u));
        else {
          const Ee = u.createElement("p");
          Ee.textContent = "End of presentation", N.replaceChildren(Ee);
        }
        a.disabled = K === 0, A.disabled = K === oe - 1, C.disabled = le, T.disabled = !le, le && z === null ? z = Date.now() : !le && z !== null && (y += Date.now() - z, z = null), U();
      }
    }
  };
}
function Ro({ getDocument: t, Y: r, catalogs: s, status: i = () => {
} }) {
  const { shapes: c, themes: h } = pn(s), u = pn().shapes.values().next().value, b = /* @__PURE__ */ new WeakMap(), w = 1280, p = 720;
  let m, k, l, v, x;
  function a() {
    m = t(), k = m.getMap("slide-objects"), l = m.getMap("slide-pages"), v = m.getMap("slide-backgrounds"), x = m.getMap("slide-design");
  }
  function A() {
    const L = x.get("theme");
    if (L)
      try {
        return un(L);
      } catch {
      }
    return h.values().next().value;
  }
  function C(L) {
    const P = A(), K = (ie, le) => /^#[0-9a-f]{6}$/i.test(L.get(ie) || "") ? L.get(ie) : le, oe = Number(L.get("borderWidth"));
    return {
      fill: L.get("fillEnabled") === !0,
      fillColour: K("fillColour", L.get("kind") === "shape" ? P.fillColour : P.background),
      border: L.get("borderEnabled") === !0,
      borderColour: K("borderColour", P.borderColour),
      width: Number.isFinite(oe) && oe >= 1 && oe <= 20 ? oe : 2
    };
  }
  function T(L) {
    const P = A(), K = Number(L.get("fontSize")), oe = L.get("textColour"), ie = L.get("textAlign");
    return {
      size: Number.isFinite(K) && K >= 8 && K <= 200 ? K : P.fontSize,
      colour: typeof oe == "string" && /^#[0-9a-f]{6}$/i.test(oe) ? oe : P.textColour,
      align: ["left", "center", "right", "justify"].includes(ie) ? ie : "left",
      family: Object.prototype.hasOwnProperty.call(Ct, L.get("fontFamily")) ? L.get("fontFamily") : P.fontFamily
    };
  }
  function y(L) {
    const P = L.get("layer");
    return typeof P == "number" && Number.isFinite(P) ? P : 0;
  }
  function z(L = "first") {
    return [...k.keys()].filter((P) => {
      const K = k.get(P);
      return K instanceof r.Map && (K.get("slide") || "first") === L;
    }).sort((P, K) => y(k.get(P)) - y(k.get(K)) || P.localeCompare(K));
  }
  function U(L) {
    const P = (K) => {
      const oe = L.get(K);
      return typeof oe == "number" && Number.isFinite(oe) ? Math.max(0, Math.min(100, oe)) : 50;
    };
    return { fit: L.get("imageFit") === "cover" ? "cover" : "contain", x: P("cropX"), y: P("cropY") };
  }
  function se(L, P) {
    const K = Number(L.get("cropImageWidth")), oe = Number(L.get("cropImageHeight"));
    if (K > 0 && oe > 0) return { width: K, height: oe };
    const ie = P?.naturalWidth > 0 ? P.naturalWidth / P.naturalHeight : Number(L.get("imageRatio")) || ne(L), le = Math.max(L.get("width"), L.get("height") * ie);
    return { width: le, height: le / ie };
  }
  function X(L, P, K = !1) {
    const oe = U(P);
    if (L.style.objectFit = "contain", L.style.objectPosition = oe.x + "% " + oe.y + "%", oe.fit === "cover") {
      L.style.objectFit = "fill";
      const ie = se(P, L);
      L.style.position = "absolute", L.style.width = K ? ie.width / 12.8 + "cqw" : 100 * ie.width / P.get("width") + "%", L.style.height = K ? ie.height / 12.8 + "cqw" : 100 * ie.height / P.get("height") + "%", L.style.left = K ? (P.get("width") - ie.width) * oe.x / 1280 + "cqw" : (P.get("width") - ie.width) * oe.x / P.get("width") + "%", L.style.top = K ? (P.get("height") - ie.height) * oe.y / 1280 + "cqw" : (P.get("height") - ie.height) * oe.y / P.get("height") + "%";
    } else
      L.style.position = "static", L.style.width = L.style.height = "100%", L.style.left = L.style.top = "";
  }
  function te(L) {
    const P = L.get("shapeDefinition");
    if (P && typeof P == "object") {
      if (!b.has(P))
        try {
          b.set(P, dn(P));
        } catch (K) {
          console.error("Invalid saved shape definition:", K), i("A saved shape definition is invalid; showing a fallback shape.", "error"), b.set(P, u);
        }
      return b.get(P);
    }
    return c.get(L.get("shapeType")) || u;
  }
  function N(L, P) {
    const K = "http://www.w3.org/2000/svg", oe = Math.max(1, Number(P.get("width")) || 1), ie = Math.max(1, Number(P.get("height")) || 1), le = C(P), Ee = te(P), he = le.border ? Math.min(le.width, oe, ie) : 0, [je, $e, Ze, xe] = Ee.viewBox;
    L.setAttribute("viewBox", "0 0 " + oe + " " + ie), L.setAttribute("preserveAspectRatio", "none");
    const Le = L.ownerDocument.createElementNS(K, "g");
    Le.setAttribute("transform", "translate(" + he / 2 + " " + he / 2 + ") scale(" + Math.max(1e-3, oe - he) / Ze + " " + Math.max(1e-3, ie - he) / xe + ") translate(" + -je + " " + -$e + ")");
    for (const qe of Ee.elements) {
      const ze = L.ownerDocument.createElementNS(K, qe.tag);
      for (const [be, Qe] of Object.entries(qe.attributes)) ze.setAttribute(be, String(Qe));
      ze.setAttribute("fill", le.fill ? le.fillColour : "none"), ze.setAttribute("stroke", le.border ? le.borderColour : "none"), ze.setAttribute("vector-effect", "non-scaling-stroke"), ze.style.strokeWidth = 100 * he / oe + "cqw", ze.setAttribute("stroke-linecap", "round"), ze.setAttribute("stroke-linejoin", "round"), Le.append(ze);
    }
    L.replaceChildren(Le);
  }
  function $(L) {
    const P = v.get(L);
    return typeof P == "string" && /^#[0-9a-f]{6}$/i.test(P) ? P : A().background;
  }
  function V() {
    return l.size ? [...l.keys()].sort((L, P) => l.get(L) - l.get(P) || L.localeCompare(P)) : ["first"];
  }
  function J(L) {
    return typeof L == "string" && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(L) ? L : "";
  }
  function ne(L) {
    const P = Number(L.get("aspectRatio"));
    return Number.isFinite(P) && P > 0 ? P : Number(L.get("width")) / Number(L.get("height")) || 1;
  }
  function ee(L, P) {
    const K = P.createElement("div");
    K.className = "slide presenter-slide", K.style.backgroundColor = $(L), K.setAttribute("aria-label", "Slide preview");
    for (const oe of z(L)) {
      const ie = k.get(oe), le = P.createElement("div"), Ee = P.createElement("div");
      if (le.className = ie.get("kind") === "shape" ? "slide-object shape-object" : ie.get("kind") === "image" ? "slide-object image-object" : "slide-object", le.style.left = 100 * ie.get("x") / w + "%", le.style.top = 100 * ie.get("y") / p + "%", le.style.width = 100 * ie.get("width") / w + "%", le.style.height = 100 * ie.get("height") / p + "%", le.style.transform = "rotate(" + (Number(ie.get("rotation")) || 0) + "deg)", le.style.zIndex = String(z(L).indexOf(oe)), ie.get("kind") === "image") {
        Ee.className = "image-content";
        const he = P.createElement("img");
        he.src = J(ie.get("source")), he.alt = typeof ie.get("alt") == "string" ? ie.get("alt") : "", X(he, ie, !0), Ee.append(he);
      } else if (ie.get("kind") === "shape") {
        Ee.className = "shape-content";
        const he = P.createElementNS("http://www.w3.org/2000/svg", "svg");
        N(he, ie), Ee.append(he);
      } else {
        Ee.className = "text-content";
        const he = T(ie), je = C(ie), $e = P.createElement("div");
        le.style.setProperty("--slide-font-size", he.size / 12.8 + "cqw"), le.style.fontFamily = Ct[he.family], le.style.color = he.colour, le.style.textAlign = he.align, Ee.style.backgroundColor = je.fill ? je.fillColour : "transparent", Ee.style.border = je.border ? je.width / 12.8 + "cqw solid " + je.borderColour : "none", $e.className = "tiptap", $e.append(Fo(m.getXmlFragment("slide-text-" + oe), P)), Ee.append($e);
      }
      le.append(Ee), K.append(le);
    }
    return K;
  }
  return Object.fromEntries(Object.entries({ currentTheme: A, boxStyle: C, textStyle: T, objectLayer: y, orderedObjectIds: z, imageCrop: U, cropImageSize: se, styleImage: X, shapeDefinition: te, drawShape: N, slideBackground: $, slideIds: V, safeImageSource: J, imageAspectRatio: ne, presenterSlide: ee }).map(([L, P]) => [L, (...K) => (a(), P(...K))]));
}
function Sr(t, r) {
  const s = t.ownerDocument, i = t.querySelector(".slide-menu-bar"), c = t.querySelectorAll(".slide-menu-bar")[1], h = t.querySelector('[data-panel="slide"]'), u = t.querySelector('[data-control="slide-background"]'), b = s.createElement("div");
  b.className = "slide-slide-format", b.dataset.control = "slide-format", b.hidden = !0, b.setAttribute("aria-label", "Slide formatting");
  const w = s.createElement("label");
  w.append(s.createTextNode("Slide colour"), u), b.append(w), h.remove(), c.append(b);
  const p = s.createElement("button");
  p.className = "btn-small btn-interior btn-secondary", p.textContent = "Use theme colour", p.title = "Remove the custom slide colour and use the theme background", p.dataset.control = "reset-slide-colour", b.append(p);
  const m = s.createElement("button");
  m.className = "btn-small btn-interior", m.textContent = "Format Slide", m.title = "Format the current slide", m.dataset.control = "format-slide", i.insertBefore(m, t.querySelector(".slide-menu-right"));
  let k = !1, l = !1, v = !1;
  function x() {
    m.hidden = !l, m.setAttribute("aria-pressed", String(k)), b.hidden = !k, c.dataset.slideFormatOpen = String(k);
  }
  m.addEventListener("click", () => {
    !v && l && (k = !k, x());
  }), p.addEventListener("click", () => {
    !v && l && k && r();
  });
  const a = [...i.querySelectorAll("[data-menu]")], A = () => {
    !v && k && (k = !1, x());
  };
  for (const C of a) C.addEventListener("click", A);
  return x(), { update(C) {
    v || (l = C, l || (k = !1), x());
  }, destroy() {
    v = !0;
    for (const C of a) C.removeEventListener("click", A);
    b.remove(), m.remove(), delete c.dataset.slideFormatOpen;
  } };
}
function Er(t) {
  const r = t.ownerDocument, s = t.querySelectorAll(".slide-menu-bar")[1], i = t.querySelector(".slide-menu-bar"), c = r.createElement("div");
  c.className = "slide-object-format", c.dataset.control = "object-format", c.hidden = !0;
  const h = t.querySelector('[data-panel="appearance"]'), u = t.querySelector('[data-panel="arrange"]'), b = h.querySelector(".control-section-body"), w = u.querySelector(".control-section-body");
  b.classList.add("slide-object-colours"), w.classList.add("slide-arrange-controls"), w.setAttribute("aria-label", "Arrange selected objects");
  const p = r.createElement("span");
  p.textContent = "Arrange", w.insertBefore(p, w.firstChild);
  const m = t.querySelector('[data-panel="images"]'), k = m?.querySelector(".control-section-body");
  if (k) {
    k.classList.add("slide-image-properties");
    const T = k.querySelector("textarea");
    T && (T.rows = 1), c.append(k), m.remove();
  }
  c.append(b, w), h.remove(), u.remove(), s.append(c);
  const l = r.createElement("button");
  l.className = "btn-small btn-interior", l.textContent = "Arrange", l.title = "Arrange selected objects", l.dataset.control = "arrange-objects", i.insertBefore(l, t.querySelector(".slide-menu-right"));
  let v = [], x = null, a = !1, A = !1;
  function C() {
    const T = !!x;
    l.hidden = !v.length, l.setAttribute("aria-pressed", String(T));
    const y = v.length === 1 && v[0]?.get?.("kind") === "image";
    k && (k.hidden = !y || T), c.hidden = !v.length || !a && !T && !y, b.hidden = !a || T, w.hidden = !T, s.dataset.objectSelected = String(!!v.length), s.dataset.arrangeOpen = String(T);
  }
  return l.addEventListener("click", () => {
    A || !v.length || (x = v[0], C());
  }), C(), { update(T, y) {
    A || (v = T, a = y, x && !v.includes(x) && (x = null), C());
  }, destroy() {
    A = !0, c.remove(), l.remove(), delete s.dataset.objectSelected, delete s.dataset.arrangeOpen;
  } };
}
function Oo(t) {
  try {
    return ["http:", "https:", "mailto:", "tel:"].includes(new URL(t).protocol);
  } catch {
    return !1;
  }
}
function Cr(t) {
  const r = String(t.href || "").trim(), s = String(t.text || ""), i = String(t.title || "").trim(), c = String(t.alt || "").trim();
  if (!Oo(r)) throw new Error("Enter an http, https, mailto, or tel URL.");
  if (!s.trim()) throw new Error("Enter the link text.");
  if (i.length > 500) throw new Error("Keep the link title under 500 characters.");
  if (c.length > 500) throw new Error("Keep link alt text under 500 characters.");
  return { href: r, text: s, title: i, alt: c, newTab: !!t.newTab };
}
function Ar(t) {
  const r = t.root.ownerDocument;
  let s = null, i = null, c = 0, h = !1;
  function u(w = !1) {
    const p = i;
    c++, s?.close(), s = null, i = null, t.closed(), w && p?.current() && p.restore();
  }
  function b() {
    if (!h)
      try {
        u(), i = t.capture();
        const w = i, p = ++c, m = r.createElement("form");
        m.className = "clist-slides slide-insert-picker slide-link-picker", m.dataset.control = "link-dialog";
        const k = r.createElement("h3");
        k.textContent = "Add or edit link", m.append(k);
        const l = {};
        for (const [se, X, te] of [["href", "url", "Link URL"], ["text", "text", "Link text"], ["title", "text", "Link title (optional)"], ["alt", "text", "Link alt text (optional)"]]) {
          const N = r.createElement("label"), $ = r.createElement("input");
          $.type = X, $.placeholder = te, $.setAttribute("aria-label", te), $.dataset.linkField = se, $.value = w.values[se] || "", (se === "title" || se === "alt") && ($.maxLength = 500), N.append($), m.append(N), l[se] = $;
        }
        const v = r.createElement("label"), x = r.createElement("input");
        x.type = "checkbox", x.checked = w.values.newTab, x.dataset.linkField = "newTab", v.append(x, r.createTextNode("Open in new tab")), m.append(v);
        const a = r.createElement("p");
        a.setAttribute("role", "status"), a.dataset.control = "link-feedback", m.append(a);
        const A = r.createElement("div");
        A.className = "slide-picker-actions";
        const C = r.createElement("button");
        C.type = "submit", C.className = "btn-small btn-interior", C.textContent = "Apply link", C.title = "Apply link", C.dataset.control = "submit-link";
        const T = r.createElement("button");
        T.type = "button", T.className = "btn-small btn-interior btn-secondary", T.textContent = "Cancel", T.title = "Cancel link editing", T.dataset.control = "cancel-link-dialog", A.append(C, T), m.append(A);
        const y = t.openModal(m);
        s = y;
        let z = !1;
        const U = () => !h && p === c && y.current() && w.current();
        m.addEventListener("submit", (se) => {
          if (se.preventDefault(), !z)
            try {
              if (!U()) throw new Error("The selected text changed. Cancel and reopen Add link.");
              const X = Cr({ href: l.href.value, text: l.text.value, title: l.title.value, alt: l.alt.value, newTab: x.checked });
              z = !0, w.apply(X), u(), w.focus();
            } catch (X) {
              console.error("Slides link:", X), y.current() && (a.textContent = X.message || String(X));
            } finally {
              z = !1;
            }
        }), T.addEventListener("click", () => {
          p === c && u(!0);
        }), m.addEventListener("keydown", (se) => {
          se.key === "Escape" && (se.preventDefault(), se.stopPropagation(), p === c && u(!0));
        }), l.href.focus();
      } catch (w) {
        console.error("Slides link:", w), u(), t.error(w);
      }
  }
  return { open: b, close: u, destroy() {
    h = !0, u();
  } };
}
function Lr(t, r, s, i, c = 0) {
  const h = r && Number.isFinite(r.x) && Number.isFinite(r.y), u = h ? r.x - t.x : c, b = h ? r.y - t.y : c;
  return {
    x: Math.max(-t.x, Math.min(s - t.x - t.width, u)),
    y: Math.max(-t.y, Math.min(i - t.y - t.height, b))
  };
}
function Co(t, r, s, i) {
  return !s || !t.contains(s) || s.isContentEditable || s.closest?.('input, textarea, select, [contenteditable="true"]') ? !1 : t.contains(r) || r === i || r === i.body || r === i.documentElement;
}
const Wt = [["background", "Background"], ["textColour", "Text"], ["fillColour", "Fill"], ["borderColour", "Border"]];
function Mr(t, r, s, i) {
  const c = String(r || "").trim();
  if (!c || c.length > 120) throw new Error("Enter a theme name of 1–120 characters.");
  for (const [h] of Wt) if (!/^#[0-9a-f]{6}$/i.test(s[h] || "")) throw new Error("Choose a valid colour for each swatch.");
  return { ...t, id: i, label: c, ...Object.fromEntries(Wt.map(([h]) => [h, s[h]])) };
}
function Nr(t) {
  const { root: r } = t, s = r.ownerDocument, i = (l, v, x) => {
    const a = s.createElement(l);
    return v !== void 0 && (a.textContent = v), x && (a.className = x), a;
  }, c = r.querySelector('[data-control="theme"]'), h = r.querySelector('[data-panel="themes"]'), u = i("div", void 0, "slide-menu-options slide-theme-controls"), b = i("button", "Themes", "btn-small btn-interior");
  b.title = "Choose and customise presentation themes", b.dataset.control = "open-themes", u.append(b, c), h?.remove(), r.querySelectorAll(".slide-menu-bar")[1].append(u);
  let w = !1, p = null, m = 0;
  function k() {
    if (!(w || !t.current()))
      try {
        let ie = function() {
          C.replaceChildren();
          for (const xe of t.themes()) {
            const Le = i("option", xe.label);
            Le.value = xe.id, C.append(Le);
          }
          C.value = t.theme().id;
        }, le = function() {
          T.replaceChildren();
          for (const [xe, Le] of Wt) {
            const qe = i("span");
            qe.style.backgroundColor = N[xe].value, qe.title = Le, T.append(qe);
          }
        }, Ee = function() {
          K = t.theme(), oe = JSON.stringify(K);
          for (const [xe] of Wt) N[xe].value = K[xe];
          ie(), le();
        };
        p?.close();
        const l = ++m, v = t.capture(), x = i("div", void 0, "clist-slides slide-insert-picker slide-theme-picker"), a = i("h2", "Themes"), A = i("label", "Presentation theme"), C = i("select"), T = i("div", void 0, "theme-preview");
        C.dataset.control = "modal-theme", A.append(C);
        const y = i("p");
        y.setAttribute("role", "status"), y.dataset.control = "theme-feedback";
        const z = i("button", "Save current slide as a new design", "btn-small btn-interior");
        z.disabled = !t.canSaveLayout(), z.title = "Save the current slide as a new slide design", z.dataset.control = "save-slide-design";
        const U = i("h3", "Save a new colour theme"), se = i("label", "Theme name"), X = i("input");
        X.type = "text", X.maxLength = 120, X.dataset.control = "theme-name", se.append(X);
        const te = i("div", void 0, "slide-theme-colours"), N = {};
        for (const [xe, Le] of Wt) {
          const qe = i("label", Le), ze = i("input");
          ze.type = "color", ze.dataset.themeColour = xe, qe.append(ze), te.append(qe), N[xe] = ze;
        }
        const $ = i("div", void 0, "slide-picker-actions"), V = i("button", "Save as new theme", "btn-small btn-interior"), J = i("button", "Close", "btn-small btn-interior btn-secondary");
        V.title = "Save and apply a new colour theme in this presentation", V.dataset.control = "save-theme", J.title = "Close Themes", $.append(J);
        const ne = i("div", void 0, "slide-theme-columns"), ee = i("section"), L = i("section");
        ee.dataset.control = "colour-themes", L.dataset.control = "slide-designs";
        const P = i("ul");
        P.dataset.control = "slide-design-list";
        for (const xe of t.designs()) {
          const Le = i("li", xe.label);
          P.append(Le);
        }
        ee.append(i("h3", "Colour Themes"), A, T, U, se, te, V), L.append(i("h3", "Slide designs"), P, i("p", "Slide designs can be selected when creating a new slide."), z), ne.append(ee, L), x.append(a, ne, y, $);
        let K = t.theme(), oe = JSON.stringify(K);
        Ee();
        const he = t.openModal(x);
        p = he;
        const je = () => !w && l === m && v() && he.current(), $e = (xe) => {
          console.error("Slides themes:", xe), he.current() && (y.textContent = xe.message || String(xe));
        }, Ze = () => {
          if (!je()) throw new Error("The presentation changed. Close and reopen Themes.");
          if (JSON.stringify(t.theme()) !== oe) throw new Error("The theme changed elsewhere. Close and reopen Themes before saving.");
        };
        for (const xe of Object.values(N)) xe.addEventListener("input", () => {
          je() && le();
        });
        C.addEventListener("change", () => {
          try {
            Ze(), t.apply(C.value), Ee(), y.textContent = "Theme applied.";
          } catch (xe) {
            $e(xe);
          }
        }), V.addEventListener("click", () => {
          try {
            Ze(), t.save(Mr(K, X.value, Object.fromEntries(Object.entries(N).map(([xe, Le]) => [xe, Le.value])), "custom-" + crypto.randomUUID())), Ee(), X.value = "", y.textContent = "Theme saved in this presentation.";
          } catch (xe) {
            $e(xe);
          }
        }), z.addEventListener("click", () => {
          try {
            Ze(), he.close(), t.saveLayout();
          } catch (xe) {
            $e(xe);
          }
        }), J.addEventListener("click", () => {
          l === m && (m++, he.close());
        });
      } catch (l) {
        console.error("Slides themes:", l), t.error(l);
      }
  }
  return b.addEventListener("click", k), { destroy() {
    w = !0, m++, p?.close(), u.remove();
  } };
}
function Ir(t, r, s, i) {
  return s === "crop" ? { imageFit: "cover", cropImageWidth: i.width, cropImageHeight: i.height } : {
    imageFit: "cover",
    cropImageWidth: i.width * r.width / t.width,
    cropImageHeight: i.height * r.height / t.height,
    aspectRatio: r.width / r.height
  };
}
function jr(t, r, s) {
  const i = t.ownerDocument, c = i.createElement("div");
  c.className = "slide-menu-options", c.dataset.control = "image-handle-mode", c.hidden = !0, c.setAttribute("role", "group"), c.setAttribute("aria-label", "Image handle behavior");
  let h = "resize", u = !1;
  const b = ["resize", "crop"].map((p) => {
    const m = i.createElement("button");
    return m.className = "btn-small btn-interior", m.textContent = p === "resize" ? "Resize" : "Crop", m.dataset.imageHandleMode = p, m.title = p === "resize" ? "Handles resize the image" : "Handles crop the image", m.addEventListener("click", () => {
      u || c.hidden || !r() || (h = p, w(), s());
    }), c.append(m), m;
  });
  function w() {
    t.dataset.imageHandleMode = h, b.forEach((p) => {
      const m = p.dataset.imageHandleMode === h;
      p.setAttribute("aria-pressed", String(m)), p.className = m ? "btn-small btn-interior" : "btn-small btn-interior btn-secondary";
    });
  }
  return t.querySelectorAll(".slide-menu-bar")[1].append(c), w(), {
    get mode() {
      return h;
    },
    update(p, m) {
      c.hidden = !p, b.forEach((k) => k.disabled = !m);
    },
    destroy() {
      u = !0, c.remove();
    }
  };
}
function zr(t, r, s, i, c = 0, h = {}) {
  const u = c * Math.PI / 180, b = Math.cos(u), w = Math.sin(u), p = s * b + i * w, m = -s * w + i * b, k = r === "left" || r === "right", l = r === "left" || r === "top", v = k ? "width" : "height", x = k ? p : m, a = k ? h.minWidth ?? 1 : h.minHeight ?? 1, A = k ? h.maxWidth ?? 1 / 0 : h.maxHeight ?? 1 / 0, C = Math.max(a, Math.min(A, t[v] + (l ? -x : x))), T = (C - t[v]) * (l ? -1 : 1) / 2, y = k ? T * b : -T * w, z = k ? T * w : T * b, U = k ? C : t.width, se = k ? t.height : C;
  return {
    x: t.x + (t.width - U) / 2 + y,
    y: t.y + (t.height - se) / 2 + z,
    width: U,
    height: se
  };
}
function Ao(t, r) {
  return ((Math.round((Number(t) || 0) + r) + 180) % 360 + 360) % 360 - 180;
}
const Tr = `
    <header class="toolbar">
      <div class="tools">
        <button class="btn-small btn-interior" data-control="undo" title="Undo (Ctrl+Z)">Undo</button>
        <button class="btn-small btn-interior" data-control="redo" title="Redo (Ctrl+Y or Ctrl+Shift+Z)">Redo</button>
        <button class="btn-small btn-interior" data-control="add-text" title="Add a text box">+ Text box</button>
        <span data-control="shape-tools" class="shape-tools"></span>
        <button class="btn-small btn-interior" data-control="add-image" title="Add an image to this slide">+ Image</button><input data-control="image-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden />
        <button class="btn-small btn-interior" data-control="cut-objects" title="Cut selected objects (Ctrl+X outside text editing)">Cut objects</button><button class="btn-small btn-interior" data-control="copy-objects" title="Copy selected objects (Ctrl+C outside text editing)">Copy objects</button><button class="btn-small btn-interior" data-control="paste-objects" title="Paste copied objects on this slide (Ctrl+V outside text editing)">Paste objects</button>
        <button class="btn-small btn-interior" data-control="duplicate" title="Duplicate selected box">Duplicate</button>
        <button class="btn-small btn-interior" data-control="delete" title="Delete selected objects">Delete</button>
        <button class="btn-small btn-interior" data-control="bring-forward" title="Move selected object forward one layer">Bring forward</button>
        <button class="btn-small btn-interior" data-control="send-backward" title="Move selected object backward one layer">Send backward</button>
        <button data-control="copy-format" title="Copy formatting from the selected text box or shape" class="btn-small btn-interior">Copy formatting</button><button data-control="paste-format" title="Apply copied formatting to selected text boxes or shapes" class="btn-small btn-interior">Apply formatting</button><span class="rule"></span>
        <button class="btn-small btn-interior" data-control="bold" title="Bold selected text"><b>B</b></button>
        <button class="btn-small btn-interior" data-control="italic" title="Italic selected text"><i>I</i></button>
        <button class="btn-small btn-interior" data-control="edit-link" title="Add or edit a link on selected text">Link</button><button class="btn-small btn-interior" data-control="remove-link" title="Remove link from selected text">Remove link</button>
        <button class="btn-small btn-interior" data-control="bullet-list" title="Toggle bullet list">Bullets</button>
        <button class="btn-small btn-interior" data-control="ordered-list" title="Toggle numbered list">Numbered list</button>
        <span class="rule"></span>
        <button class="btn-small btn-interior" data-control="presenter-view" title="Open presenter view with previews, notes and timer">Presenter view</button><button class="btn-small btn-interior" data-control="present" title="Present slides full screen">Present</button>
      </div>
<div class="canvas-zoom" role="group" aria-label="Canvas zoom"><button class="btn-small btn-interior btn-secondary" data-control="zoom-out" title="Zoom out" aria-label="Zoom out">−</button><select data-control="canvas-zoom" title="Canvas zoom" aria-label="Canvas zoom"><option value="fit">Fit</option><option value="25">25%</option><option value="50">50%</option><option value="75">75%</option><option value="100">100%</option><option value="125">125%</option><option value="150">150%</option><option value="200">200%</option></select><button class="btn-small btn-interior btn-secondary" data-control="zoom-in" title="Zoom in" aria-label="Zoom in">+</button><button class="btn-small btn-interior btn-secondary" data-control="zoom-fit" title="Fit the whole slide in the canvas">Fit slide</button></div>
      <span data-control="connection-status" class="status">Local only</span>
    </header>

    <section class="workspace">
      <aside class="rail"><div class="slide-create-actions"><button class="btn-small btn-interior" data-control="add-slide" title="Add a slide">Add slide</button><button class="btn-small btn-interior" data-control="duplicate-slide" title="Duplicate the current slide">Duplicate</button></div><div data-control="slide-list" class="slide-list" aria-label="Slides"></div><div class="slide-actions"><button class="btn-small btn-interior btn-secondary" data-control="delete-slide" title="Delete selected slide">Delete</button></div></aside>
      <div class="canvas-space">

        <div class="canvas-viewport" data-control="canvas-viewport" tabindex="0" aria-label="Scrollable slide canvas"><div class="canvas-stage"><div data-control="slide" class="slide" aria-label="Editable 16:9 slide"></div></div></div>
        <label class="speaker-notes">Speaker notes<textarea data-control="speaker-notes" rows="4" title="Speaker notes for the current slide" placeholder="Notes for this slide"></textarea></label>
      </div>
      <aside class="inspector" aria-label="Slide controls" tabindex="0"><details class="control-section" data-panel="themes"><summary>Themes</summary><div class="control-section-body"><label>Presentation theme<select data-control="theme" title="Theme defaults for the whole presentation"></select></label><div data-control="theme-preview" class="theme-preview" aria-hidden="true"></div><p class="helper">Applies to every slide. Individual font, colour and background choices are preserved.</p></div></details><details class="control-section" data-panel="layouts"><summary>Layouts</summary><div class="control-section-body"><label class="slide-layout-label">New slide layout<select data-control="slide-layout" title="Layout for the next slide"></select></label><div class="saved-layout-actions"><button class="btn-small btn-interior" data-control="rename-layout" title="Rename selected saved layout">Rename layout</button><button class="btn-small btn-interior btn-secondary" data-control="delete-layout" title="Delete selected saved layout">Delete layout</button></div><p data-control="saved-layout-hint" class="helper" role="status"></p><button class="btn-small btn-interior" data-control="save-layout" title="Save the current slide design as a layout">Save design as layout</button></div></details><details class="control-section" data-panel="text"><summary>Text</summary><div class="control-section-body"><button class="btn-small btn-interior" data-control="fit-text" title="Reduce the selected text boxes’ font size until their text fits">Fit text</button><p class="helper" data-control="text-overflow-status" role="status" aria-live="polite"></p><div class="text-format-controls"><label>Font family<select data-control="font-family" title="Font family for the selected text box"><option value="system">System default</option><option value="arial">Arial</option><option value="verdana">Verdana</option><option value="georgia">Georgia</option><option value="times">Times New Roman</option><option value="courier">Courier New</option></select></label><label>Font size (px)<input data-control="font-size" type="number" min="8" max="200" step="1" value="33" title="Font size for the selected text box" /></label><label>Text colour<input data-control="text-colour" type="color" value="#202b3d" title="Text colour for the selected text box" /></label><label>Alignment<select data-control="text-align" title="Alignment for the selected text box"><option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option><option value="justify">Justify</option></select></label></div></div></details><details class="control-section" data-panel="appearance"><summary>Fill and border</summary><div class="control-section-body"><div class="text-format-controls"><label><input data-control="fill-enabled" type="checkbox" title="Enable text box fill" /> Fill</label><label>Fill colour<input data-control="fill-colour" type="color" value="#ffffff" title="Text box fill colour" /></label><label><input data-control="border-enabled" type="checkbox" title="Enable text box border" /> Border</label><label>Border colour<input data-control="border-colour" type="color" value="#202b3d" title="Text box border colour" /></label><label>Border width (px)<input data-control="border-width" type="number" min="1" max="20" step="1" value="2" title="Text box border width" /></label></div></div></details><details class="control-section" data-panel="images"><summary>Image</summary><div class="control-section-body"><label><input data-control="keep-aspect-ratio" type="checkbox" title="Keep image proportions when resizing" checked /> Keep aspect ratio (images)</label><label>Image description (alt text)<textarea data-control="image-description" rows="3" maxlength="2000" title="Description of the selected image" aria-describedby="slide-image-description-help"></textarea></label><p class="helper" id="slide-image-description-help">Describe the image for someone who cannot see it. Leave blank for a decorative image.</p><div class="image-crop-controls"><button class="btn-small btn-interior" data-control="crop-image" title="Crop the image directly on the slide">Crop image</button><button class="btn-small btn-interior" data-control="replace-image" title="Replace selected image while preserving its frame and position">Replace image</button><input data-control="replace-image-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden /><label>Image mode<select data-control="image-fit" title="Show the whole image or crop to fill the frame"><option value="contain">Fit (whole image)</option><option value="cover">Fill (crop)</option></select></label><p class="helper">Choose Crop image or double-click an image, adjust the rectangle, then choose Done.</p></div></div></details><details class="control-section" data-panel="arrange"><summary>Arrange</summary><div class="control-section-body"><div class="object-group-controls"><button class="btn-small btn-interior" data-control="group-objects" title="Group selected objects so they select and move together">Group</button><button class="btn-small btn-interior" data-control="ungroup-objects" title="Ungroup selected objects">Ungroup</button></div><div class="object-lock-controls"><button class="btn-small btn-interior" data-control="lock-objects" title="Lock selected objects against movement, resizing and deletion">Lock</button><button class="btn-small btn-interior" data-control="unlock-objects" title="Unlock selected objects">Unlock</button></div><div class="object-alignment"><p>Align selected objects</p><button class="btn-small btn-interior" data-control="align-left" title="Align selected objects: left">Left</button><button class="btn-small btn-interior" data-control="align-center" title="Align selected objects: centre">Centre</button><button class="btn-small btn-interior" data-control="align-right" title="Align selected objects: right">Right</button><button class="btn-small btn-interior" data-control="align-top" title="Align selected objects: top">Top</button><button class="btn-small btn-interior" data-control="align-middle" title="Align selected objects: middle">Middle</button><button class="btn-small btn-interior" data-control="align-bottom" title="Align selected objects: bottom">Bottom</button></div><div class="object-distribution"><p>Equal spacing (select 3 or more)</p><button class="btn-small btn-interior" data-control="distribute-horizontal" title="Equal horizontal gaps; keep outermost objects in place">Distribute horizontally</button><button class="btn-small btn-interior" data-control="distribute-vertical" title="Equal vertical gaps; keep outermost objects in place">Distribute vertically</button><p data-control="distribution-status" class="helper" role="status" aria-live="polite"></p></div></div></details><details class="control-section" data-panel="slide"><summary>Slide</summary><div class="control-section-body"><label>Background colour<input data-control="slide-background" type="color" value="#ffffff" title="Background colour for the current slide" /></label></div></details><details class="control-section" data-panel="collaboration"><summary>Collaboration</summary><div class="control-section-body"><label>Hocuspocus WebSocket URL<input data-control="server-url" placeholder="ws://localhost:1234" autocomplete="off" /></label><label>Document name<input data-control="doc-name" autocomplete="off" /></label><label>Auth token (optional)<input data-control="token" type="password" autocomplete="off" /></label><button class="btn-small btn-interior" data-control="connect">Connect</button><p class="helper">Open this page in two tabs with the same URL and document name to test live collaboration.</p></div></details></aside>
    </section>
<footer hidden class="slide-editor-info" aria-label="Slide information"><div class="canvas-top"><span data-control="slide-label">Slide 1</span><span class="hint">Drag empty slide space to select. Shift adds. Alt bypasses snapping.</span></div></footer>
<div class="presentation-controls" data-control="presentation-controls" hidden><button class="btn-small btn-interior" data-control="previous-slide" title="Previous slide">Previous</button><span data-control="presentation-position" aria-live="polite"></span><button class="btn-small btn-interior" data-control="next-slide" title="Next slide">Next</button><button class="btn-small btn-interior" data-control="presentation-presenter-view" title="Open presenter view">Presenter view</button><button class="btn-small btn-interior btn-secondary" data-control="exit-presentation" title="Return to editing">Exit presentation</button><span data-control="presentation-status" role="status"></span></div>`;
function Dr(t, r, s) {
  const i = t.ownerDocument || t, c = s.schedule || setTimeout, h = s.unschedule || clearTimeout;
  let u = null;
  const b = () => {
    u && h(u.timer), u = null, i.removeEventListener("pointermove", w, !0), i.removeEventListener("pointerup", p, !0), i.removeEventListener("pointercancel", p, !0), i.removeEventListener("pointerdown", b, !0), i.removeEventListener("visibilitychange", b), t.ownerDocument?.defaultView?.removeEventListener("blur", b);
  }, w = (k) => {
    u && k.pointerId === u.pointerId && Math.hypot(k.clientX - u.clientX, k.clientY - u.clientY) > 5 && b();
  }, p = (k) => {
    k.pointerId === u?.pointerId && b();
  }, m = (k) => {
    if (b(), !(!s.current() || k.button !== 0 || k.isPrimary === !1 || k.target === r)) {
      if (s.text() && k.target.closest?.(".text-content")) {
        s.select(!1);
        const l = {
          button: 0,
          pointerId: k.pointerId,
          clientX: k.clientX,
          clientY: k.clientY,
          currentTarget: t,
          preventDefault() {
          },
          stopPropagation() {
          }
        };
        u = { ...l, timer: c(() => {
          b(), !(!s.current() || !t.isConnected) && s.move(l);
        }, 450) }, i.addEventListener("pointermove", w, !0), i.addEventListener("pointerup", p, !0), i.addEventListener("pointercancel", p, !0), i.addEventListener("pointerdown", b, !0), i.addEventListener("visibilitychange", b), t.ownerDocument?.defaultView?.addEventListener("blur", b);
        return;
      }
      if (k.shiftKey) {
        k.preventDefault(), k.stopPropagation(), s.select(!0), s.focus();
        return;
      }
      s.move(k);
    }
  };
  return t.addEventListener("pointerdown", m), () => {
    b(), t.removeEventListener("pointerdown", m);
  };
}
const zt = 0.02, mt = (t, r, s) => Math.max(r, Math.min(s, Number(t) || 0));
function Xt(t = {}) {
  t ||= {};
  const r = mt(t.width ?? 1, zt, 1), s = mt(t.height ?? 1, zt, 1);
  return { x: mt(t.x, 0, 1 - r), y: mt(t.y, 0, 1 - s), width: r, height: s };
}
function Lo(t, r, s, i) {
  if (t = Xt(t), r === "move") return { ...t, x: mt(t.x + s, 0, 1 - t.width), y: mt(t.y + i, 0, 1 - t.height) };
  let c = t.x, h = t.y, u = c + t.width, b = h + t.height;
  return r.includes("w") && (c = mt(c + s, 0, u - zt)), r.includes("e") && (u = mt(u + s, c + zt, 1)), r.includes("n") && (h = mt(h + i, 0, b - zt)), r.includes("s") && (b = mt(b + i, h + zt, 1)), { x: c, y: h, width: u - c, height: b - h };
}
function Pn(t, r, s) {
  return t = Xt(t), {
    width: r * t.width,
    height: s * t.height,
    imageFit: "cover",
    cropImageWidth: r,
    cropImageHeight: s,
    cropX: t.width < 1 ? 100 * t.x / (1 - t.width) : 50,
    cropY: t.height < 1 ? 100 * t.y / (1 - t.height) : 50,
    aspectRatio: r * t.width / (s * t.height)
  };
}
function Pr(t, r) {
  if (t.get("imageFit") !== "cover") return Xt();
  const s = Number(t.get("cropImageWidth")) || Math.max(t.get("width"), t.get("height") * r), i = Number(t.get("cropImageHeight")) || s / r, c = Math.min(1, t.get("width") / s), h = Math.min(1, t.get("height") / i);
  return Xt({ width: c, height: h, x: (1 - c) * (Number.isFinite(Number(t.get("cropX"))) ? Number(t.get("cropX")) : 50) / 100, y: (1 - h) * (Number.isFinite(Number(t.get("cropY"))) ? Number(t.get("cropY")) : 50) / 100 });
}
function Bo({ container: t, source: r, ratio: s, initial: i, current: c = () => !0, onDone: h, onCancel: u, actionsContainer: b = t }) {
  const w = t.ownerDocument;
  let p = Xt(i), m = null, k = !1;
  const l = w.createElement("div");
  l.className = "slide-crop-stage", l.style.aspectRatio = String(s);
  const v = w.createElement("img");
  v.src = r, v.alt = "Image to crop", v.draggable = !1;
  const x = w.createElement("div");
  x.className = "slide-crop-rectangle", x.tabIndex = 0, x.dataset.control = "crop-rectangle", x.setAttribute("role", "group"), x.setAttribute("aria-label", "Crop area. Arrow keys move; Shift plus arrows resizes.");
  for (const z of ["nw", "ne", "sw", "se"]) {
    const U = w.createElement("span");
    U.className = "slide-crop-handle " + z, U.dataset.corner = z, U.setAttribute("aria-hidden", "true"), x.append(U);
  }
  const a = w.createElement("div");
  a.className = "slide-picker-actions";
  const A = w.createElement("button"), C = w.createElement("button");
  A.className = "btn-small btn-interior", A.textContent = "Done", A.title = "Apply the selected crop", A.dataset.control = "crop-done", C.className = "btn-small btn-interior btn-secondary", C.textContent = "Cancel crop", C.title = "Cancel cropping", C.dataset.control = "crop-cancel", a.append(A, C), l.append(v, x), t.append(l), b.append(a);
  const T = () => {
    x.style.left = p.x * 100 + "%", x.style.top = p.y * 100 + "%", x.style.width = p.width * 100 + "%", x.style.height = p.height * 100 + "%";
  }, y = () => {
    m && x.hasPointerCapture?.(m.id) && x.releasePointerCapture(m.id), m = null;
  };
  return x.addEventListener("pointerdown", (z) => {
    if (k || !c() || z.isPrimary === !1 || z.button !== 0 || m) return;
    const U = l.getBoundingClientRect();
    !U.width || !U.height || (z.preventDefault(), z.stopPropagation(), m = { id: z.pointerId, x: z.clientX, y: z.clientY, rect: { ...p }, handle: z.target.dataset.corner || "move", bounds: U }, x.setPointerCapture?.(z.pointerId), x.focus({ preventScroll: !0 }));
  }), x.addEventListener("pointermove", (z) => {
    if (!(!m || z.pointerId !== m.id)) {
      if (!c()) {
        y();
        return;
      }
      z.preventDefault(), z.stopPropagation(), p = Lo(m.rect, m.handle, (z.clientX - m.x) / m.bounds.width, (z.clientY - m.y) / m.bounds.height), T();
    }
  }), x.addEventListener("pointerup", y), x.addEventListener("pointercancel", () => {
    m && (p = m.rect, T()), y();
  }), x.addEventListener("keydown", (z) => {
    k || !c() || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(z.key) || (z.preventDefault(), z.stopPropagation(), p = Lo(p, z.shiftKey ? "se" : "move", z.key === "ArrowLeft" ? -0.01 : z.key === "ArrowRight" ? 0.01 : 0, z.key === "ArrowUp" ? -0.01 : z.key === "ArrowDown" ? 0.01 : 0), T());
  }), A.addEventListener("click", () => {
    k || (y(), c() ? h({ ...p }) : u());
  }), C.addEventListener("click", () => {
    k || (y(), u());
  }), T(), { get rect() {
    return { ...p };
  }, destroy() {
    k = !0, y(), l.remove(), a.remove();
  } };
}
function Fr(t) {
  const r = t.root.ownerDocument;
  let s = 0, i = !1, c = null;
  const h = (p, m, k) => {
    const l = r.createElement(p);
    return m !== void 0 && (l.textContent = m), k && (l.className = k), l;
  };
  function u(p) {
    if (i) throw new Error("This slide editor is closed.");
    const m = ++s, k = t.capture();
    if (!k()) throw new Error("The destination slide is no longer active.");
    c?.close();
    const l = h("div", void 0, "clist-slides slide-insert-picker"), v = h("h2", p), x = h("div"), a = h("p"), A = h("div", void 0, "slide-picker-actions");
    a.setAttribute("role", "status"), a.dataset.control = "picker-feedback";
    const C = h("button", "Cancel", "btn-small btn-interior btn-secondary");
    C.title = "Cancel insertion", l.append(v, x, a, A), A.append(C);
    const T = t.openModal(l);
    c = T;
    const y = () => !i && s === m && k() && T.current();
    return C.addEventListener("click", () => {
      s === m && (s++, T.close());
    }), { body: l, content: x, actions: A, current: y, error: (U) => {
      t.log(U), y() && (a.textContent = U.message || String(U));
    }, close: T.close };
  }
  function b() {
    const p = u("Choose a shape"), m = h("div", void 0, "slide-shape-grid");
    p.content.append(m);
    for (const k of t.shapes) {
      const l = h("div", void 0, "slide-shape-tile"), v = r.createElementNS("http://www.w3.org/2000/svg", "svg");
      v.setAttribute("viewBox", k.viewBox.join(" ")), v.setAttribute("aria-hidden", "true"), v.setAttribute("fill", "none"), v.setAttribute("stroke", "currentColor"), v.setAttribute("stroke-width", String(Math.max(k.viewBox[2], k.viewBox[3]) / 45));
      for (const a of k.elements) {
        const A = r.createElementNS("http://www.w3.org/2000/svg", a.tag);
        for (const [C, T] of Object.entries(a.attributes)) A.setAttribute(C, String(T));
        A.setAttribute("fill", "none"), v.append(A);
      }
      const x = h("button", void 0, "clist-action-btn btn-small slide-shape-choice");
      x.title = "Insert " + k.label, x.setAttribute("aria-label", k.label), x.dataset.shape = k.id, x.append(v), x.addEventListener("click", () => {
        if (p.current())
          try {
            t.insertShape(k.id), p.close();
          } catch (a) {
            p.error(a);
          }
      }), l.append(x), m.append(l);
    }
    return p.body;
  }
  function w() {
    const p = u("Insert image"), m = h("div", void 0, "slide-picker-actions"), k = h("button", "Choose image file", "btn-small btn-interior"), l = h("button", "Image libraries", "btn-small btn-interior btn-secondary");
    k.title = "Choose a PNG, JPEG, GIF or WebP image", l.disabled = !0, l.title = "Image libraries are not available yet";
    const v = h("input");
    v.type = "file", v.accept = "image/png,image/jpeg,image/gif,image/webp", v.hidden = !0, v.dataset.control = "picker-file";
    const x = h("p", "Image library connections can be added here in the future.");
    m.append(k, l, v), p.content.append(m, x);
    const a = h("div", void 0, "slide-image-preview"), A = h("div", void 0, "slide-image-fields");
    a.hidden = A.hidden = !0;
    const C = h("label", "Description (alt text)"), T = h("input");
    T.type = "text", T.maxLength = 2e3, T.dataset.control = "picker-alt", C.append(T), A.append(C);
    const y = h("button", "Insert image", "btn-small btn-interior"), z = h("button", "Adjust crop", "btn-small btn-interior");
    y.title = "Insert this image", y.disabled = !0, y.dataset.control = "picker-insert", z.title = "Adjust the crop rectangle", z.hidden = !0, z.dataset.control = "picker-adjust-crop", p.actions.insertBefore(y, p.actions.firstElementChild), p.actions.insertBefore(z, y), p.content.append(a, A);
    let U = null, se = 0, X = !1, te = null, N = null;
    function $() {
      const ne = Math.min(1, 800 / U.image.naturalWidth, 500 / U.image.naturalHeight);
      return { width: U.image.naturalWidth * ne, height: U.image.naturalHeight * ne };
    }
    function V(ne) {
      te?.destroy(), te = null, N = ne, a.textContent = "";
      const ee = $(), L = Pn(ne, ee.width, ee.height), P = h("div", void 0, "slide-cropped-preview"), K = h("img");
      P.style.aspectRatio = L.width + "/" + L.height, P.style.width = "min(100%, " + Math.min(640, 340 * L.width / L.height) + "px)", K.src = U.source, K.alt = "Cropped image preview", K.style.width = 100 / ne.width + "%", K.style.height = 100 / ne.height + "%", K.style.left = -100 * ne.x / ne.width + "%", K.style.top = -100 * ne.y / ne.height + "%", P.append(K), a.append(P), y.disabled = !1, z.hidden = !1;
    }
    function J() {
      !p.current() || !U || X || (te?.destroy(), a.textContent = "", y.disabled = !0, z.hidden = !0, a.style.width = "min(100%, " + Math.min(640, 340 * U.image.naturalWidth / U.image.naturalHeight) + "px)", te = Bo({
        container: a,
        source: U.source,
        ratio: U.image.naturalWidth / U.image.naturalHeight,
        initial: N,
        current: p.current,
        onDone: V,
        onCancel: () => V(N || { x: 0, y: 0, width: 1, height: 1 })
      }));
    }
    return z.addEventListener("click", J), k.addEventListener("click", () => {
      p.current() && !X && v.click();
    }), v.addEventListener("change", async () => {
      if (!p.current() || X || !v.files?.[0]) return;
      const ne = ++se, ee = v.files[0];
      U = null, N = null, te?.destroy(), te = null, y.disabled = !0, z.hidden = !0, a.hidden = A.hidden = !0;
      try {
        const L = await t.readImage(ee);
        if (!p.current() || ne !== se) return;
        U = L, T.value = ee.name, a.hidden = A.hidden = !1, J();
      } catch (L) {
        ne === se && p.error(L);
      } finally {
        ne === se && (v.value = "");
      }
    }), y.addEventListener("click", () => {
      if (!(!p.current() || !U || !N || te || X)) {
        X = !0, y.disabled = !0;
        try {
          const ne = $(), ee = Pn(N, ne.width, ne.height);
          t.insertImage({ ...U, ...ee, alt: T.value.slice(0, 2e3) }), p.close();
        } catch (ne) {
          p.error(ne), X = !1, y.disabled = !1;
        }
      }
    }), p.body;
  }
  return { shape: b, image: w, destroy() {
    i = !0, s++, c?.close(), c = null;
  } };
}
function Rr(t, r = () => !0, s = null) {
  const i = t.ownerDocument, c = t.querySelector(".toolbar"), h = t.querySelector(".tools");
  c.classList.add("menu-bar");
  const u = i.createElement("div");
  u.className = "slide-menu-bar tools", h.className = "slide-menu-bar tools", u.setAttribute("aria-label", "Slide menu"), h.setAttribute("aria-label", "Slide menu options"), c.insertBefore(u, h);
  let b = !1, w = "new";
  const p = i.createElement("div");
  p.className = "slide-menu-options", p.dataset.menuGroup = "insert";
  const m = i.createElement("button");
  m.className = "btn-small btn-interior", m.textContent = "Insert", m.title = "Insert options", m.dataset.menu = "insert";
  const k = i.createElement("div");
  k.className = "slide-menu-options", k.dataset.menuGroup = "new";
  for (const X of ["add-slide", "duplicate-slide"]) {
    const te = t.querySelector('[data-control="' + X + '"]');
    te && (X === "add-slide" && (te.textContent = "Blank Slide", te.title = "Blank Slide"), k.append(te));
  }
  const l = i.createElement("button");
  l.className = "btn-small btn-interior", l.textContent = "New Slide", l.title = "New Slide options", l.dataset.menu = "new";
  const v = (X) => b || !r() || !["new", "insert"].includes(X) ? !1 : (w = X, k.hidden = X !== "new", p.hidden = X !== "insert", l.setAttribute("aria-pressed", String(X === "new")), m.setAttribute("aria-pressed", String(X === "insert")), t.dataset.slideMenu = X, !0);
  l.addEventListener("click", () => v("new")), u.append(l);
  for (const X of [...h.children]) u.append(X);
  h.append(k, p), m.addEventListener("click", () => v("insert")), u.insertBefore(m, l.nextSibling);
  const x = i.createElement("button");
  x.className = "btn-small btn-interior", x.textContent = "Shape", x.title = "Choose a shape", x.dataset.control = "choose-shape", p.append(x);
  for (const [X, te] of [["add-image", "Image"], ["add-text", "Text"]]) {
    const N = t.querySelector('[data-control="' + X + '"]');
    N && (N.className = "btn-small btn-interior", N.textContent = te, p.append(N));
  }
  const a = t.querySelector('[data-control="shape-tools"]');
  a && (a.hidden = !0, p.append(a)), x.addEventListener("click", () => {
    !b && r() && w === "insert" && s?.();
  });
  const A = i.createElement("button");
  A.className = "btn-small btn-interior", A.textContent = "Slide Design", A.title = "Choose a design for the next slide", A.dataset.control = "choose-template";
  const C = t.querySelector('[data-control="slide-layout"]'), T = C?.parentNode;
  k.append(A), C && (C.hidden = !0, k.append(C), T?.classList.contains("slide-layout-label") && T.remove()), A.addEventListener("click", () => {
    !b && r() && C && (C.hidden = !C.hidden, C.hidden || (C.selectedIndex = -1, C.focus()));
  });
  const y = () => {
    b || !r() || w !== "new" || C.hidden || !C.value || (t.querySelector('[data-control="add-slide"]')?.click(), C.hidden = !0);
  };
  C?.addEventListener("change", y), t.querySelector(".slide-create-actions")?.remove();
  const z = t.querySelector(".canvas-zoom");
  z && u.append(z);
  const U = [...u.children].filter((X) => X.classList.contains("rule")).at(-1);
  if (U) {
    const X = i.createElement("div");
    X.className = "slide-menu-right";
    let te = U.nextElementSibling;
    for (; te; ) {
      const N = te.nextElementSibling;
      X.append(te), te = N;
    }
    u.append(X);
  }
  const se = t.querySelector('[data-control="connection-status"]');
  return se && t.querySelector(".slide-editor-info")?.append(se), v("new"), { choose: v, get active() {
    return w;
  }, destroy() {
    b = !0, C?.removeEventListener("change", y);
  } };
}
function Or({ container: t, createRow: r, updateRow: s, destroyRow: i = () => {
} }) {
  const c = /* @__PURE__ */ new Map();
  let h = !1;
  const u = (w) => !h && c.get(w.id) === w && w.row?.element.parentNode === t && t.isConnected !== !1;
  function b(w) {
    c.delete(w.id);
    try {
      i(w.row);
    } finally {
      w.row.element.remove();
    }
  }
  return {
    sync(w) {
      if (h) return !1;
      const p = w.map((l) => l.id);
      if (p.some((l) => typeof l != "string" || !l) || new Set(p).size !== p.length) throw new TypeError("Part list needs unique nonempty IDs.");
      const m = new Set(p);
      for (const l of c.values()) m.has(l.id) || b(l);
      let k = t.firstElementChild;
      return w.forEach((l, v) => {
        let x = c.get(l.id);
        if (!x) {
          x = { id: l.id, row: null };
          const A = r(l, { isCurrent: () => u(x) });
          if (!A?.element) throw new TypeError("Part row needs an element.");
          x.row = A, c.set(l.id, x);
        }
        s(x.row, l, v);
        const a = x.row.element;
        k === a ? k = k.nextElementSibling : t.insertBefore(a, k);
      }), !0;
    },
    focus(w) {
      const p = c.get(w);
      return !p || !u(p) ? !1 : ((p.row.focusTarget || p.row.element).focus({ preventScroll: !0 }), !0);
    },
    destroy() {
      if (h) return;
      h = !0;
      const w = [];
      for (const p of [...c.values()])
        try {
          b(p);
        } catch (m) {
          w.push(m);
        }
      if (w.length) throw new AggregateError(w, "Some part rows could not be released.");
    }
  };
}
const Mo = [
  ["slide", "View slide only"],
  ["notes", "Slide + notes"],
  ["outline", "Outline"],
  ["sorter", "Slide sorter"]
];
function Br({ root: t, getSlides: r, selectSlide: s, canChange: i = () => !0 }) {
  const c = t.ownerDocument;
  let h = "slide", u = !1;
  const b = c.createElement("label"), w = c.createElement("select");
  b.className = "slide-view-picker", w.dataset.control = "slide-view", w.title = "Choose slide editor view", w.setAttribute("aria-label", "Slide editor view");
  for (const [C, T] of Mo) {
    const y = c.createElement("option");
    y.value = C, y.textContent = T, w.append(y);
  }
  b.append(w);
  const p = t.querySelector(".tools");
  p.insertBefore(b, p.firstElementChild || null);
  const m = c.createElement("section");
  m.className = "slide-outline", m.setAttribute("aria-label", "Presentation outline"), t.querySelector(".workspace").append(m);
  const k = t.querySelector('[data-control="slide-list"]'), l = Or({
    container: m,
    createRow(C, { isCurrent: T }) {
      const y = c.createElement("section"), z = c.createElement("button"), U = c.createElement("div");
      return z.className = "btn-small btn-interior", z.title = "Select this slide", U.className = "slide-outline-text", z.addEventListener("click", () => {
        !u && T() && i() && s(C.id);
      }), y.append(z, U), { element: y, focusTarget: z, button: z, text: U };
    },
    updateRow(C, T, y) {
      C.button.textContent = "Slide " + (y + 1), C.button.setAttribute("aria-current", String(T.active));
      const z = T.text || "(No text on this slide)";
      C.text.textContent !== z && (C.text.textContent = z);
    }
  });
  function v() {
    !u && h === "outline" && l.sync(r());
  }
  function x(C) {
    return u || !i() || !Mo.some(([T]) => T === C) ? (w.value = h, !1) : (h = C, t.dataset.slideView = h, w.value = h, k.title = h === "sorter" ? "Drag to reorder. Double-click a slide or press Enter to edit it." : "Slides", v(), !0);
  }
  const a = () => x(w.value), A = (C) => {
    if (h !== "sorter" || !i() || C.type === "keydown" && C.key !== "Enter") return;
    const T = C.target.closest("[data-slide-id]");
    !T || !k.contains(T) || (C.preventDefault(), C.stopPropagation(), s(T.dataset.slideId), x("slide"), w.focus());
  };
  return w.addEventListener("change", a), k.addEventListener("dblclick", A), k.addEventListener("keydown", A, !0), x(h), {
    refresh: v,
    setMode: x,
    get mode() {
      return h;
    },
    focus(C) {
      l.focus(C);
    },
    destroy() {
      u = !0, w.removeEventListener("change", a), k.removeEventListener("dblclick", A), k.removeEventListener("keydown", A, !0), b.remove(), l.destroy(), m.remove(), delete t.dataset.slideView;
    }
  };
}
function qr(t, r, s, i = !1) {
  return t.findIndex((c) => i ? s < c.top || s <= c.bottom && r < c.left + c.width / 2 : s < c.top + c.height / 2);
}
function qo(t) {
  try {
    const r = new URL(t);
    return ["http:", "https:"].includes(r.protocol) ? r.href : "";
  } catch {
    return "";
  }
}
function jn(t) {
  if (!t || typeof t.url != "string") return null;
  const r = qo(t.url);
  return r ? { ...JSON.parse(JSON.stringify(t)), url: r } : null;
}
function Hr(t, r) {
  if (!t || !["text/html", "text/plain"].includes(t.type) || typeof t.value != "string") throw new Error("Import HTML or plain text into Slides.");
  const s = document.createElement("div");
  if (t.type === "text/html") {
    const i = new DOMParser().parseFromString(t.value, "text/html");
    i.querySelectorAll("script, style, iframe, object, embed, template, form, button, input, select, textarea, .clist-actions, .status-actions, .material-icons").forEach((c) => c.remove());
    for (const c of i.querySelectorAll("img")) c.replaceWith(i.createTextNode(c.alt || ""));
    for (const c of i.body.querySelectorAll("*")) {
      for (const h of [...c.attributes]) h.name !== "href" && c.removeAttribute(h.name);
      if (c.hasAttribute("href")) {
        const h = qo(c.getAttribute("href"));
        h ? c.setAttribute("href", h) : c.removeAttribute("href");
      }
    }
    s.innerHTML = i.body.innerHTML;
  } else
    for (const i of t.value.split(/\r?\n/)) {
      const c = document.createElement("p");
      c.textContent = i, s.append(c);
    }
  for (const i of r) {
    const c = document.createElement("p"), h = document.createElement("a");
    h.href = i.url, h.textContent = i.title || i.url, c.append(document.createTextNode("Source: "), h), s.append(c);
  }
  if (!s.textContent.trim()) throw new Error("There is no readable text to import.");
  return s.innerHTML;
}
function Ur(t, r = 8, s = 200) {
  let i = Math.ceil(r * 2), c = Math.floor(s * 2), h = i;
  for (; i <= c; ) {
    const u = Math.floor((i + c) / 2);
    t(u / 2) ? (h = u, i = u + 1) : c = u - 1;
  }
  return h / 2;
}
const Ho = (t, r) => Math.max(8, Math.min(200, Math.round(t * r * 2) / 2));
function Wr(t, r, s) {
  let i = null, c = !1;
  const h = /* @__PURE__ */ new WeakMap(), u = t.querySelector('[data-control="fit-text"]'), b = t.querySelector('[data-control="text-overflow-status"]');
  function w(a) {
    const A = a.content.querySelector(".tiptap");
    return !!A && A.clientHeight > 0 && (A.scrollHeight > A.clientHeight + 1 || A.scrollWidth > A.clientWidth + 1);
  }
  function p() {
    if (i = null, c) return;
    let a = 0;
    const A = s.selected();
    for (const y of s.views()) {
      if (!y.editor) continue;
      const z = w(y);
      A.includes(y) && (a += Number(z));
      let U = h.get(y.node);
      !U && z && (U = document.createElement("span"), U.className = "text-overflow-badge", U.textContent = "Text overflow", U.title = "Text does not fit in this box. Use Fit text or enlarge the box.", y.node.append(U), h.set(y.node, U)), U && U.hidden === z && (U.hidden = !z);
    }
    const C = s.presenting() || !A.length || A.some((y) => y.box.get("locked") === !0) || !A.some((y) => y.editor);
    u.disabled !== C && (u.disabled = C);
    const T = a ? a + " selected text box" + (a === 1 ? " overflows." : "es overflow.") + " Use Fit text or enlarge the box." : A.some((y) => y.editor) ? "Selected text fits." : "Select a text box to check its fit.";
    b.textContent !== T && (b.textContent = T);
  }
  function m() {
    !c && i === null && (i = requestAnimationFrame(p));
  }
  function k() {
    const a = s.selected();
    if (s.presenting() || a.some((C) => C.box.get("locked") === !0)) return;
    const A = [];
    for (const C of a) {
      if (!C.editor || !C.editor.getText().trim()) continue;
      const T = C.node.style.getPropertyValue("--slide-font-size"), y = s.size(C.box), z = r.getBoundingClientRect().width / 1280;
      if (z <= 0) continue;
      const U = [...C.content.querySelectorAll("[data-slide-text-style][data-font-size]")].map((X) => ({ node: X, style: X.style.cssText, size: Number(X.getAttribute("data-font-size")) }));
      let se = y;
      try {
        se = Ur((X) => {
          C.node.style.setProperty("--slide-font-size", X * z + "px");
          for (const te of U) te.node.style.setProperty("font-size", Ho(te.size, X / y) * z + "px", "important");
          return !w(C);
        });
      } finally {
        C.node.style.setProperty("--slide-font-size", T);
        for (const X of U) X.node.style.cssText = X.style;
      }
      se !== y && A.push({ box: C.box, view: C, size: se, scale: se / y });
    }
    s.apply(A), p();
  }
  const l = () => {
    try {
      k();
    } catch (a) {
      console.error("Slides Fit:", a), s.error?.(a);
    }
  };
  u.addEventListener("click", l);
  const v = new MutationObserver(m);
  v.observe(r, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["style", "class"] });
  const x = new ResizeObserver(m);
  return x.observe(r), document.fonts?.addEventListener("loadingdone", m), m(), { schedule: m, destroy() {
    c = !0, i !== null && cancelAnimationFrame(i), v.disconnect(), x.disconnect(), document.fonts?.removeEventListener("loadingdone", m), u.removeEventListener("click", l);
  } };
}
function Xr(t, r, s) {
  const i = document.createElement("div");
  i.className = "selection-marquee", i.hidden = !0, i.setAttribute("aria-hidden", "true"), r.append(i);
  let c = null;
  function h(l) {
    const v = r.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1280, (l.clientX - v.left) * 1280 / v.width)), y: Math.max(0, Math.min(720, (l.clientY - v.top) * 720 / v.height)) };
  }
  function u() {
    const l = c;
    c = null, i.hidden = !0, l && r.hasPointerCapture(l.pointer) && r.releasePointerCapture(l.pointer);
  }
  function b() {
    if (!c) return;
    const l = c.original;
    u(), s.select(l);
  }
  function w(l) {
    l.button !== 0 || l.isPrimary === !1 || (b(), c = { start: h(l), clientX: l.clientX, clientY: l.clientY, pointer: l.pointerId, original: s.selected(), additive: l.shiftKey, slide: s.slideId(), moved: !1 }, r.setPointerCapture(l.pointerId));
  }
  function p(l) {
    if (!c || l.pointerId !== c.pointer) return;
    if (s.slideId() !== c.slide) {
      b();
      return;
    }
    if (!c.moved && Math.hypot(l.clientX - c.clientX, l.clientY - c.clientY) < 4) return;
    c.moved = !0, l.preventDefault();
    const v = h(l), x = Math.min(c.start.x, v.x), a = Math.min(c.start.y, v.y), A = Math.abs(v.x - c.start.x), C = Math.abs(v.y - c.start.y);
    Object.assign(i.style, { left: x / 12.8 + "%", top: a / 7.2 + "%", width: A / 12.8 + "%", height: C / 7.2 + "%" }), i.hidden = !1;
    const T = new Set(c.additive ? c.original : []);
    for (const y of s.objects())
      y.x < x + A && y.x + y.width > x && y.y < a + C && y.y + y.height > a && T.add(y.id);
    s.select([...T]);
  }
  function m(l) {
    !c || l.pointerId !== c.pointer || (p(l), u());
  }
  function k(l) {
    c && l.key === "Escape" && (l.preventDefault(), l.stopPropagation(), b());
  }
  return r.addEventListener("pointermove", p), r.addEventListener("pointerup", m), r.addEventListener("pointercancel", b), r.addEventListener("lostpointercapture", b), t.addEventListener("keydown", k, !0), { begin: w, cancel: b, destroy() {
    u(), r.removeEventListener("pointermove", p), r.removeEventListener("pointerup", m), r.removeEventListener("pointercancel", b), r.removeEventListener("lostpointercapture", b), t.removeEventListener("keydown", k, !0), i.remove();
  } };
}
function $r(t, r) {
  const s = (l) => t.querySelector('[data-control="' + l + '"]'), i = s("canvas-viewport"), c = s("slide"), h = s("canvas-zoom"), u = [25, 50, 75, 100, 125, 150, 200];
  let b = "fit", w = 100;
  function p() {
    if (r() || !i.clientWidth || !i.clientHeight) return;
    const l = Math.max(1, i.clientWidth - 48), v = Math.max(1, i.clientHeight - 48);
    b === "fit" && (w = Math.min(100, l / 1280 * 100, v / 720 * 100));
    const x = 1280 * w / 100, a = 720 * w / 100;
    c.style.setProperty("--canvas-slide-width", x + "px"), c.style.setProperty("--slide-text-unit", x / 1280 + "px"), i.style.setProperty("--canvas-stage-width", x + 48 + "px"), i.style.setProperty("--canvas-stage-height", a + 48 + "px"), h.options[0].textContent = "Fit (" + Math.round(w) + "%)", h.value = b, s("zoom-out").disabled = w <= 25, s("zoom-in").disabled = w >= 200;
  }
  function m(l) {
    b = l, b !== "fit" && (w = Number(b)), p(), b === "fit" && (i.scrollLeft = 0, i.scrollTop = 0);
  }
  h.addEventListener("change", () => m(h.value)), s("zoom-fit").addEventListener("click", () => m("fit")), s("zoom-in").addEventListener("click", () => m(String(u.find((l) => l > w + 0.1) || 200))), s("zoom-out").addEventListener("click", () => m(String([...u].reverse().find((l) => l < w - 0.1) || 25)));
  const k = new ResizeObserver((l) => {
    l.some((x) => x.target === i) && p();
    const v = c.getBoundingClientRect().width;
    v > 0 && c.style.setProperty("--slide-text-unit", v / 1280 + "px");
  });
  return k.observe(i), k.observe(c), p(), { update: p, destroy() {
    k.disconnect();
  } };
}
const Kr = {
  "copy-format": '<path d="M3 3h12v7H3zM15 6h4v8h-8v7H8v-9h8V8M6 3v7M10 3v7"/>',
  "paste-format": '<path d="M3 3h12v7H3zM15 6h4v7h-8v8H8v-9h8V8M18 17h5m-2.5-2.5v5"/>',
  undo: '<path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"/>',
  redo: '<path d="m15 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12"/>',
  "add-text": '<path d="M4 5h16M12 5v14M8 19h8"/>',
  "add-image": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
  "cut-objects": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 13M8 16 21 3"/>',
  "copy-objects": '<rect x="8" y="8" width="13" height="13" rx="1"/><path d="M16 8V3H3v13h5"/>',
  "paste-objects": '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1"/><path d="M9 12h6M9 16h6"/>',
  duplicate: '<rect x="8" y="8" width="13" height="13" rx="1"/><path d="M16 8V3H3v13h5M11 14h7m-3.5-3.5v7"/>',
  delete: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  "bring-forward": '<rect x="3" y="9" width="12" height="12" rx="1"/><path d="M9 9V3h12v12h-6M9 3l6 6m0-5v5h-5"/>',
  "send-backward": '<rect x="9" y="3" width="12" height="12" rx="1"/><path d="M9 9H3v12h12v-6M3 21l6-6m-5 0h5v5"/>',
  bold: '<path d="M7 3h6a4.5 4.5 0 0 1 0 9H7zm0 9h7a4.5 4.5 0 0 1 0 9H7z"/>',
  italic: '<path d="M10 3h9M5 21h9M15 3 9 21"/>',
  "edit-link": '<path d="m10 13 4-4M8 15l-2 2a3.5 3.5 0 0 1-5-5l5-5a3.5 3.5 0 0 1 5 0m2 2 2-2a3.5 3.5 0 0 1 5 5l-5 5a3.5 3.5 0 0 1-5 0" transform="translate(1 0)"/>',
  "remove-link": '<path d="m10 13 4-4M7 16l-1 1a3.5 3.5 0 0 1-5-5l4-4m9-2 1-1a3.5 3.5 0 0 1 5 5l-4 4M3 3l18 18"/>',
  "bullet-list": '<circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/><path d="M9 6h12M9 12h12M9 18h12"/>',
  "ordered-list": '<path d="M3 3h1v5M2 8h4M2 13c0-3 4-3 4 0 0 2-4 2-4 5h4M10 5h11M10 12h11M10 19h11"/>',
  "presenter-view": '<rect x="2" y="4" width="20" height="14" rx="1"/><path d="M15 4v14M3 14h11M8 22l4-4 4 4M18 8h2m-2 4h2"/>',
  present: '<rect x="2" y="3" width="20" height="15" rx="1"/><path d="m10 7 6 4-6 4zM12 18v4M8 22h8"/>'
};
function Vr() {
  const t = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  return t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("aria-hidden", "true"), t.setAttribute("focusable", "false"), t.setAttribute("fill", "none"), t.setAttribute("stroke", "currentColor"), t.setAttribute("stroke-width", "1.8"), t.setAttribute("stroke-linecap", "round"), t.setAttribute("stroke-linejoin", "round"), t;
}
function No(t, r = null) {
  const s = Vr();
  if (r) {
    s.setAttribute("viewBox", r.viewBox.join(" ")), s.setAttribute("stroke-width", String(Math.max(r.viewBox[2], r.viewBox[3]) / 12));
    for (const i of r.elements) {
      const c = document.createElementNS("http://www.w3.org/2000/svg", i.tag);
      for (const [h, u] of Object.entries(i.attributes)) c.setAttribute(h, String(u));
      s.append(c);
    }
  } else
    s.innerHTML = Kr[t.dataset.control] || '<circle cx="12" cy="12" r="8"/>';
  t.className = "clist-action-btn btn-small btn-interior", t.type = "button", t.setAttribute("aria-label", t.title), t.replaceChildren(s);
}
async function Gr({ slideIds: t, renderSlide: r, title: s = "CList presentation" }) {
  const i = window.open("", "_blank");
  if (!i) throw new Error("Allow pop-up windows for CList to export slides as PDF.");
  const c = i.document;
  c.title = s, c.documentElement.lang = "en";
  const h = c.createElement("header");
  h.className = "slide-print-controls";
  const u = c.createElement("p");
  u.setAttribute("role", "status"), u.textContent = "Preparing slides…";
  const b = c.createElement("button");
  b.className = "btn", b.textContent = "Print / Save as PDF", b.title = "Open the print dialog to save this presentation as a PDF", b.disabled = !0, h.append(u, b);
  const w = c.createElement("main");
  w.className = "clist-slides slide-print-deck", c.body.replaceChildren(h, w);
  function p(m) {
    console.error("Slides PDF export failed:", m), u.className = "error-message", u.textContent = "Could not prepare PDF export: " + m.message;
  }
  b.addEventListener("click", () => {
    try {
      i.focus(), i.print();
    } catch (m) {
      p(m);
    }
  });
  try {
    const m = [];
    for (const l of document.querySelectorAll('link[rel="stylesheet"], style')) {
      const v = l.cloneNode(!0);
      l.tagName === "LINK" && (v.href = l.href, m.push(new Promise((x, a) => {
        v.addEventListener("load", x, { once: !0 }), v.addEventListener("error", () => a(new Error("A presentation stylesheet could not load.")), { once: !0 });
      }))), c.head.append(v);
    }
    const k = c.createElement("style");
    k.textContent = `
      @page { size: 1280px 720px; margin: 0; }
      html, body { display: block; width: auto; height: auto; min-height: 100%; overflow: visible; margin: 0; padding: 0; }
      body { background: #eee; }
      .slide-print-controls { padding: 12px; font: 14px system-ui, sans-serif; }
      .slide-print-deck { padding: 0; background: transparent; }
      .slide-print-page { width: min(1280px, 100%); aspect-ratio: 16 / 9; margin: 16px auto; overflow: hidden; }
      .slide-print-deck .slide { width: 100%; height: 100%; max-width: none; box-shadow: none; container-type: inline-size; }
      .slide-print-deck .slide-object { border: 0; min-height: 0; }
      .slide-print-deck .text-content .tiptap { font-size: var(--slide-font-size, 2.6cqw); }
      @media print {
        html, body { width: 1280px; background: transparent; }
        .slide-print-controls { display: none; }
        .slide-print-deck, .slide-print-deck * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        .slide-print-page { width: 1280px; height: 720px; margin: 0; break-inside: avoid; break-after: page; }
        .slide-print-page:last-child { break-after: auto; }
      }
    `, c.head.append(k);
    for (const l of t) {
      const v = c.createElement("section");
      v.className = "slide-print-page", v.append(r(l, c)), w.append(v);
    }
    if (await Promise.all(m), await c.fonts.ready, await Promise.all([...w.querySelectorAll("img")].map((l) => l.decode())), i.closed) return;
    u.textContent = "Choose Save as PDF in the print dialog. Use all pages, no margins, no headers or footers, and enable background graphics. Each slide is one landscape page; speaker notes are excluded.", b.disabled = !1;
  } catch (m) {
    throw p(m), m;
  }
}
let Ut;
function Uo() {
  return window.PptxGenJS ? Promise.resolve(window.PptxGenJS) : (Ut || (Ut = new Promise((t, r) => {
    const s = document.createElement("script"), i = "../../../js/vendor/pptxgen.bundle.js";
    s.src = new URL(i, import.meta.url).href, s.onload = () => {
      window.PptxGenJS ? t(window.PptxGenJS) : (Ut = null, s.remove(), r(new Error("The PowerPoint export library did not initialize.")));
    }, s.onerror = () => {
      Ut = null, s.remove(), r(new Error("The PowerPoint export library could not load. Please retry."));
    }, document.head.append(s);
  })), Ut);
}
const St = (t) => t / 96, dt = (t) => t * 0.75, Tt = (t) => t.replace("#", ""), Wo = { system: "Arial", arial: "Arial", verdana: "Verdana", georgia: "Georgia", times: "Times New Roman", courier: "Courier New" };
function Jr(t, r) {
  const s = [];
  function i(u, b = {}) {
    if (u.nodeType === 3) {
      u.textContent && s.push({ text: u.textContent, options: { ...b } });
      return;
    }
    const w = u.nodeName.toLowerCase(), p = { ...b };
    if (["strong", "b"].includes(w) && (p.bold = !0), ["em", "i"].includes(w) && (p.italic = !0), w === "u" && (p.underline = { style: "sng" }), ["s", "strike"].includes(w) && (p.strike = "sngStrike"), ["code", "pre"].includes(w) && (p.fontFace = "Courier New"), w === "a" && /^(https?:|mailto:|tel:)/i.test(u.getAttribute("href") || "") && (p.hyperlink = { url: u.getAttribute("href") }, p.color = "2365BF", p.underline = { style: "sng" }), u.hasAttribute?.("data-slide-text-style")) {
      const m = On({ fontFamily: u.getAttribute("data-font-family"), fontSize: u.getAttribute("data-font-size"), textColour: u.getAttribute("data-text-colour"), highlightColour: u.getAttribute("data-highlight-colour") });
      m.fontFamily && (p.fontFace = Wo[m.fontFamily]), m.fontSize && (p.fontSize = dt(m.fontSize)), m.textColour && (p.color = Tt(m.textColour)), m.highlightColour && (p.highlight = Tt(m.highlightColour));
    }
    if (w === "br") {
      s.push({ text: "", options: { ...p, breakLine: !0 } });
      return;
    }
    for (const m of u.childNodes) i(m, p);
  }
  function c(u, b = null) {
    const w = u.nodeName.toLowerCase();
    if (w === "ul" || w === "ol") {
      let p = Number(u.getAttribute("start")) || 1;
      for (const m of u.children) c(m, { ordered: w === "ol", index: p++, level: (b?.level ?? -1) + 1 });
      return;
    }
    if (w === "li" || w === "blockquote" || w === "div")
      for (const p of u.childNodes)
        p.nodeType === 3 ? p.textContent.trim() && h(p, b) : c(p, b);
    else h(u, b);
  }
  function h(u, b) {
    const w = s.length, p = {};
    /^H[1-6]$/.test(u.nodeName) && (p.bold = !0), i(u, p), s.length === w && s.push({ text: "​", options: {} });
    for (const m of s.slice(w))
      m.options.paraSpaceAfter = b ? dt(r * 0.2) : 6, b && (m.options.bullet = b.ordered ? { type: "number", startAt: b.index, indent: dt(r * 1.5) } : { indent: dt(r * 1.5) }, m.options.indentLevel = Math.min(8, b.level), m.options.hanging = dt(r * 0.3));
    s[s.length - 1].options.breakLine = !0;
  }
  for (const u of t.childNodes) c(u);
  return s.length && delete s[s.length - 1].options.breakLine, s;
}
function Xo(t) {
  return {
    fill: t.fill ? { color: Tt(t.fillColour) } : { color: "FFFFFF", transparency: 100 },
    line: t.border ? { color: Tt(t.borderColour), width: dt(t.width) } : { color: "FFFFFF", transparency: 100 }
  };
}
function Yr(t, r, s, i) {
  const c = r.definition;
  if (c.elements.length !== 1) return !1;
  const { tag: h, attributes: u } = c.elements[0], [b, w, p, m] = c.viewBox, k = h === "rect" && !u.rx && !u.ry && (u.x || 0) === b && (u.y || 0) === w && u.width === p && u.height === m, l = h === "ellipse" && u.cx === b + p / 2 && u.cy === w + m / 2 && u.rx === p / 2 && u.ry === m / 2 || h === "circle" && p === m && u.cx === b + p / 2 && u.cy === w + m / 2 && u.r === p / 2, v = h === "line" && u.x1 === b && u.y1 === w && u.x2 === b + p && u.y2 === w + m;
  if (!k && !l && !v) return !1;
  const x = r.style.border ? Math.min(r.style.width, r.width, r.height) : 0, a = St(x / 2), A = Xo({ ...r.style, width: x });
  return v && (A.fill.transparency = 100), t.addShape(k ? i.ShapeType.rect : l ? i.ShapeType.ellipse : i.ShapeType.line, {
    ...s,
    x: s.x + a,
    y: s.y + a,
    w: Math.max(1e-3, s.w - a * 2),
    h: Math.max(1e-3, s.h - a * 2),
    ...A
  }), !0;
}
async function _r(t) {
  const r = new Image();
  r.src = t.source, await r.decode();
  const s = document.createElement("canvas"), i = Math.min(2, 4096 / Math.max(t.width, t.height));
  s.width = Math.max(1, Math.round(t.width * i)), s.height = Math.max(1, Math.round(t.height * i));
  const c = s.getContext("2d");
  if (!c) throw new Error("The browser could not prepare a presentation image.");
  c.scale(s.width / t.width, s.height / t.height);
  let h, u;
  if (t.crop?.fit === "cover")
    h = t.crop.width || Math.max(t.width, t.height * r.naturalWidth / r.naturalHeight), u = t.crop.height || h * r.naturalHeight / r.naturalWidth;
  else {
    const b = Math.min(t.width / r.naturalWidth, t.height / r.naturalHeight);
    h = r.naturalWidth * b, u = r.naturalHeight * b;
  }
  return c.drawImage(r, (t.width - h) * (t.crop?.x ?? 50) / 100, (t.height - u) * (t.crop?.y ?? 50) / 100, h, u), s.toDataURL("image/png");
}
async function Zr(t, r) {
  const s = await Uo(), i = new s();
  i.defineLayout({ name: "CLIST", width: St(1280), height: St(720) }), i.layout = "CLIST", i.title = t.title, i.subject = "CList presentation", i.author = "", i.company = "", i.lang = "en-CA";
  const c = /* @__PURE__ */ new Set();
  for (const h of t.slides) {
    const u = i.addSlide();
    u.background = { color: Tt(h.background) }, h.notes && u.addNotes(h.notes);
    for (const b of h.objects) {
      const w = { x: St(b.x), y: St(b.y), w: St(b.width), h: St(b.height), rotate: ((b.rotation || 0) % 360 + 360) % 360, objectName: b.id };
      if (b.kind === "text") {
        const p = b.format;
        u.addText(b.runs.length ? b.runs : "", {
          ...w,
          ...Xo(b.style),
          fontFace: Wo[p.family],
          fontSize: dt(p.size),
          color: Tt(p.colour),
          align: p.align,
          valign: "top",
          margin: [dt(5), dt(8), dt(5), dt(8)],
          breakLine: !1,
          lineSpacingMultiple: 1.2,
          paraSpaceAfter: 6,
          wrap: !0,
          fit: "none"
        });
      } else b.kind === "shape" && Yr(u, b, w, i) || (b.kind === "shape" && c.add("Custom SVG shapes were exported as images."), u.addImage({ ...w, data: await _r(b), altText: b.alt || b.definition?.label || "" }));
    }
  }
  return { pptx: i, warnings: [...c] };
}
async function Qr(t) {
  const { pptx: r, warnings: s } = await Zr(t), i = (t.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/[. ]+$/, "").slice(0, 120) || "CList presentation") + ".pptx";
  return await r.writeFile({ fileName: i, compression: !0 }), s;
}
const Io = "http://schemas.openxmlformats.org/presentationml/2006/main", zn = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", ae = (t, r) => [...t?.children || []].find((s) => s.localName === r), gt = (t, r) => [...t?.getElementsByTagNameNS("*", r) || []], ye = (t, r) => gt(t, r)[0], ke = (t, r, s = 0) => t?.hasAttribute(r) ? Number(t.getAttribute(r)) : s, kt = (t) => t === "1" || t === "true", wt = (t) => ye(t, "ph"), ei = (t, r, s) => ({ x: s[0] * t + s[2] * r + s[4], y: s[1] * t + s[3] * r + s[5] }), Tn = (t, r) => [t[0] * r[0] + t[2] * r[1], t[1] * r[0] + t[3] * r[1], t[0] * r[2] + t[2] * r[3], t[1] * r[2] + t[3] * r[3], t[0] * r[4] + t[2] * r[5] + t[4], t[1] * r[4] + t[3] * r[5] + t[5]], Dn = [1, 0, 0, 1, 0, 0], _e = (t) => t / 9525;
function cn(t, r) {
  if (!r || /[\\?#]/.test(r) || /^[a-z]+:/i.test(r)) throw new Error("The presentation contains an invalid internal relationship.");
  const s = r.startsWith("/") ? [] : t.split("/").slice(0, -1);
  for (const i of decodeURIComponent(r).split("/"))
    if (!(!i || i === "."))
      if (i === "..") {
        if (!s.length) throw new Error("A presentation relationship leaves the package.");
        s.pop();
      } else s.push(i);
  return s.join("/");
}
async function ti(t, r = "Imported presentation.pptx") {
  if (!(t instanceof ArrayBuffer || t instanceof Uint8Array) || t.byteLength > 100 * 1024 * 1024) throw new Error("Choose a .pptx file smaller than 100 MB.");
  await Uo();
  const s = await window.JSZip.loadAsync(t), i = Object.values(s.files);
  if (i.length > 1e4 || i.reduce(($, V) => $ + (V._data?.uncompressedSize || 0), 0) > 300 * 1024 * 1024) throw new Error("This presentation is too large to import in the browser.");
  const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Set();
  let w = 0;
  const p = ($) => b.add((w ? "Slide " + w + ": " : "") + $);
  async function m($, V = !1) {
    if (c.has($)) return c.get($);
    const J = s.file($);
    if (!J) {
      if (V) throw new Error("The presentation is missing " + $ + ".");
      return null;
    }
    if (J._data?.uncompressedSize > 20 * 1024 * 1024) throw new Error("A presentation XML part is too large: " + $);
    const ne = await J.async("string");
    if (/<!DOCTYPE|<!ENTITY/i.test(ne)) throw new Error("XML document declarations are not supported in PowerPoint imports.");
    const ee = new DOMParser().parseFromString(ne, "application/xml");
    if (ee.getElementsByTagName("parsererror").length) throw new Error("The presentation contains invalid XML: " + $);
    return c.set($, ee), ee;
  }
  async function k($) {
    if (h.has($)) return h.get($);
    const V = $.split("/"), J = V.pop(), ne = await m([...V, "_rels", J + ".rels"].join("/")), ee = new Map(gt(ne, "Relationship").map((L) => [L.getAttribute("Id"), {
      type: L.getAttribute("Type").split("/").pop(),
      external: L.getAttribute("TargetMode") === "External",
      target: L.getAttribute("Target")
    }]));
    return h.set($, ee), ee;
  }
  async function l($, V) {
    const J = [...(await k($)).values()].find((ee) => ee.type === V && !ee.external), ne = J && cn($, J.target);
    return ne ? { path: ne, doc: await m(ne, !0) } : null;
  }
  const x = [...(await k("")).values()].find(($) => $.type === "officeDocument" && !$.external), a = x ? cn("", x.target) : "ppt/presentation.xml", A = await m(a, !0);
  if (A.documentElement.namespaceURI !== Io) throw new Error("This PowerPoint XML format is not supported. Save it as a standard .pptx file first.");
  const C = ye(A, "sldSz"), T = _e(ke(C, "cx")), y = _e(ke(C, "cy"));
  if (!(T > 0 && y > 0)) throw new Error("The presentation has invalid slide dimensions.");
  const z = Math.min(1280 / T, 720 / y), U = (1280 - T * z) / 2, se = (720 - y * z) / 2;
  Math.abs(T / y - 16 / 9) > 0.01 && p("Slides were fitted and centred on CList’s 16:9 canvas.");
  const X = [...ae(A.documentElement, "sldIdLst")?.children || []];
  if (!X.length || X.length > 500) throw new Error("Import supports presentations containing 1–500 slides.");
  ye(A, "custShowLst") && p("Custom slide shows were not imported.");
  const te = [], N = await k(a);
  for (const $ of X) {
    let ie = function(j, G = "#000000") {
      if (!j) return G;
      const R = j.localName === "srgbClr" || j.localName === "schemeClr" || j.localName === "sysClr" ? j : [...j.children || []].find((Z) => ["srgbClr", "schemeClr", "sysClr", "prstClr"].includes(Z.localName));
      if (!R)
        return p("An unsupported colour was replaced."), G;
      let D = R.localName === "schemeClr" ? K[oe[R.getAttribute("val")] || R.getAttribute("val")] : R.localName === "sysClr" ? R.getAttribute("lastClr") : R.getAttribute("val");
      if (!/^[a-f0-9]{6}$/i.test(D || ""))
        return p("An unsupported colour was replaced."), G;
      let Y = [0, 2, 4].map((Z) => parseInt(D.slice(Z, Z + 2), 16));
      for (const Z of R.children) {
        const Me = ke(Z, "val") / 1e5;
        Z.localName === "tint" ? Y = Y.map((W) => W + (255 - W) * Me) : ["shade", "lumMod"].includes(Z.localName) ? Y = Y.map((W) => W * Me) : Z.localName === "lumOff" ? Y = Y.map((W) => W + 255 * Me) : Z.localName === "alpha" && Me !== 1 && Me !== 0 ? p("Transparency was simplified; image transparency is preserved.") : ["alpha"].includes(Z.localName) || p("Some theme colour adjustments were simplified.");
      }
      return "#" + Y.map((Z) => Math.round(Math.max(0, Math.min(255, Z))).toString(16).padStart(2, "0")).join("");
    }, le = function(j, G) {
      const R = wt(j);
      if (!R || !G) return null;
      const D = gt(G, "sp").filter((Y) => wt(Y));
      return D.find((Y) => (wt(Y).getAttribute("idx") || "0") === (R.getAttribute("idx") || "0")) || D.find((Y) => (wt(Y).getAttribute("type") || "obj") === (R.getAttribute("type") || "obj"));
    }, Ee = function(j) {
      const G = le(j, ee?.doc);
      return [j, G, le(G || j, L?.doc)].filter(Boolean);
    }, he = function(j) {
      const G = j.map((ue) => ae(ue, "spPr")).filter(Boolean), R = G.map((ue) => [...ue.children].find((Te) => ["solidFill", "noFill", "gradFill", "pattFill", "blipFill", "grpFill"].includes(Te.localName))).find(Boolean);
      R && !["solidFill", "noFill"].includes(R.localName) && p("A non-solid shape fill was simplified.");
      const D = j.map((ue) => ye(ae(ue, "style"), "fillRef")).find(Boolean), Y = G.map((ue) => ae(ue, "ln")).find(Boolean), Z = j.map((ue) => ye(ae(ue, "style"), "lnRef")).find(Boolean), Me = ie(R?.localName === "solidFill" ? R : D, "#51b158"), W = ie(ae(Y, "solidFill") || Z, "#000000"), Pe = _e(ke(Y, "w", 12700)) * z;
      return ae(Y, "prstDash")?.getAttribute("val") && ae(Y, "prstDash").getAttribute("val") !== "solid" && p("Dashed shape borders were imported as solid lines."), (ae(Y, "headEnd")?.getAttribute("type") !== void 0 && ae(Y, "headEnd").getAttribute("type") !== "none" || ae(Y, "tailEnd")?.getAttribute("type") !== void 0 && ae(Y, "tailEnd").getAttribute("type") !== "none") && p("Line arrowheads were not imported."), {
        fillEnabled: R ? R.localName !== "noFill" && !gt(R, "alpha").some((ue) => ke(ue, "val") === 0) : !!D && ke(D, "idx") !== 0,
        fillColour: Me,
        borderEnabled: Y ? !ae(Y, "noFill") && !gt(Y, "alpha").some((ue) => ke(ue, "val") === 0) : !!Z && ke(Z, "idx") !== 0,
        borderColour: W,
        borderWidth: Math.max(1, Math.min(20, Pe))
      };
    }, je = function(j, G, R = [j]) {
      const D = R.map((me) => ae(ae(me, "spPr"), "xfrm")).find(Boolean);
      if (!D)
        return p("An object without a usable position was skipped."), null;
      const Y = ae(D, "off"), Z = ae(D, "ext"), Me = _e(ke(Y, "x")), W = _e(ke(Y, "y")), Pe = _e(ke(Z, "cx")), ue = _e(ke(Z, "cy"));
      if (![Me, W, Pe, ue].every(Number.isFinite) || Pe < 0 || ue < 0) throw new Error("Slide " + w + " contains an invalid object position.");
      const Te = ke(D, "rot") / 6e4 * Math.PI / 180, De = [Math.cos(Te), Math.sin(Te), -Math.sin(Te), Math.cos(Te), 0, 0], we = Tn(G, De), Fe = ei(Me + Pe / 2, W + ue / 2, G), de = Math.max(1, Pe * Math.hypot(we[0], we[1]) * z), fe = Math.max(1, ue * Math.hypot(we[2], we[3]) * z);
      return Math.abs(we[0] * we[2] + we[1] * we[3]) > 1e-3 && p("A rotated object in a stretched group was approximated."), {
        x: Fe.x * z + U - de / 2,
        y: Fe.y * z + se - fe / 2,
        width: de,
        height: fe,
        rotation: Math.atan2(we[1], we[0]) * 180 / Math.PI,
        flipH: kt(D.getAttribute("flipH")) !== G[0] * G[3] - G[1] * G[2] < 0,
        flipV: kt(D.getAttribute("flipV"))
      };
    }, Ze = function(j, G, R, D) {
      const Y = ae(j, "txBody");
      if (!Y) return null;
      const Z = wt(j)?.getAttribute("type") || "body", Me = ye(L?.doc, "txStyles"), W = ae(Me, ["title", "ctrTitle"].includes(Z) ? "titleStyle" : ["body", "obj"].includes(Z) ? "bodyStyle" : "otherStyle"), Pe = (fe) => ye(ye(P?.doc, fe === "major" ? "majorFont" : "minorFont"), "latin")?.getAttribute("typeface") || "Arial";
      let ue = null;
      const Te = { arial: "arial", "arial narrow": "arial", calibri: "system", aptos: "system", "aptos display": "system", "times new roman": "times", verdana: "verdana", georgia: "georgia", "courier new": "courier" }, De = [], we = ae(Y, "bodyPr");
      we?.getAttribute("vert") && we.getAttribute("vert") !== "horz" && p("Vertical text was imported horizontally."), we?.getAttribute("anchor") && we.getAttribute("anchor") !== "t" && p("Vertically aligned text was moved to the top of its text box."), (R.flipH || R.flipV) && p("Mirrored text was imported without mirroring."), ["lIns", "rIns", "tIns", "bIns"].some((fe, me) => we?.hasAttribute(fe) && Math.abs(_e(ke(we, fe)) * z - (me < 2 ? 8 : 5)) > 1) && p("Text box padding was replaced with CList’s standard padding.");
      for (const fe of [...Y.children].filter((me) => me.localName === "p")) {
        const me = ae(fe, "pPr"), Se = Math.max(0, Math.min(8, ke(me, "lvl"))), Oe = G.map((ge) => ae(ye(ge, "lstStyle"), "lvl" + (Se + 1) + "pPr")).filter(Boolean), ot = [ae(me, "defRPr"), ...Oe.map((ge) => ae(ge, "defRPr")), ae(ae(W, "lvl" + (Se + 1) + "pPr"), "defRPr")].filter(Boolean), st = [me, ...Oe, ae(W, "lvl" + (Se + 1) + "pPr")].filter(Boolean), O = st.map((ge) => ge.getAttribute("algn")).find(Boolean) || "l", Q = { l: "left", ctr: "center", r: "right", just: "justify" }[O] || "left";
        ["l", "ctr", "r", "just"].includes(O) || p("An unsupported paragraph alignment was replaced with left alignment."), me && (ke(me, "marL") || ke(me, "marR") || ke(me, "indent") || ae(me, "tabLst") || ae(me, "spcBef") || ae(me, "lnSpc") || ae(me, "spcAft")) && p("Paragraph spacing, indents or tab stops were replaced with CList’s standard text layout.");
        const et = [];
        for (const ge of fe.children) {
          if (ge.localName === "br") {
            et.push({ type: "hardBreak" });
            continue;
          }
          if (!["r", "fld"].includes(ge.localName)) continue;
          ge.localName === "fld" && p("Dynamic text fields were converted to plain text.");
          const Ke = ae(ge, "t")?.textContent || "";
          if (!Ke) continue;
          const lt = [ae(ge, "rPr"), ...ot].filter(Boolean), rt = (Ve, B) => lt.find((Dt) => Dt.hasAttribute(Ve))?.getAttribute(Ve) ?? B;
          let Ue = lt.map((Ve) => ae(Ve, "latin")?.getAttribute("typeface")).find(Boolean) || "+mn-lt";
          /^\+mj/.test(Ue) && (Ue = Pe("major")), /^\+mn/.test(Ue) && (Ue = Pe("minor"));
          const Ne = Te[Ue.toLowerCase()] || "arial";
          (!Te[Ue.toLowerCase()] || Ne === "system") && p("Font “" + Ue + "” was replaced with a CList font.");
          const Je = Number(rt("sz", 2400)) / 100 / 0.75 * z;
          if (!Number.isFinite(Je) || Je <= 0) throw new Error("Slide " + w + " has an invalid text size.");
          const ut = { fontSize: Math.max(8, Math.min(200, Je)), fontFamily: Ne, textColour: ie(lt.map((Ve) => ae(Ve, "solidFill")).find(Boolean), "#000000"), textAlign: Q };
          ue ? JSON.stringify(ue) !== JSON.stringify(ut) && p("Mixed font sizes, fonts, colours or alignment within a text box were simplified to its first text style.") : ue = ut, (Je < 8 || Je > 200) && p("A text size was adjusted to CList’s 8–200 pixel range.");
          const ct = [];
          kt(rt("b", "0")) && ct.push({ type: "bold" }), kt(rt("i", "0")) && ct.push({ type: "italic" }), rt("u", "none") !== "none" && ct.push({ type: "underline" }), rt("strike", "noStrike") !== "noStrike" && ct.push({ type: "strike" }), Number(rt("baseline", 0)) && p("Superscript or subscript text was imported on the baseline.");
          const q = lt.map((Ve) => ae(Ve, "hlinkClick")).find(Boolean);
          if (q) {
            const Ve = D.get(q.getAttributeNS(zn, "id"));
            Ve?.external && /^(https?:|mailto:|tel:)/i.test(Ve.target) ? ct.push({ type: "link", attrs: { href: Ve.target } }) : p("An internal or unsupported hyperlink was removed.");
          }
          et.push({ type: "text", text: Ke, marks: ct });
        }
        const tt = st.map((ge) => [...ge.children].find((Ke) => ["buNone", "buChar", "buAutoNum", "buBlip"].includes(Ke.localName))).find(Boolean);
        tt?.localName === "buBlip" && p("Picture bullets were replaced with standard bullets."), tt?.localName === "buAutoNum" && tt.getAttribute("type") !== "arabicPeriod" && p("A numbering style was replaced with decimal numbering."), De.push({ type: "paragraph", content: et, list: tt && tt.localName !== "buNone" ? { type: tt.localName === "buAutoNum" ? "orderedList" : "bulletList", level: Se, start: ke(tt, "startAt", 1) } : null });
      }
      const Fe = [], de = [];
      for (const fe of De) {
        const { list: me, ...Se } = fe;
        if (!me) {
          de.length = 0, Fe.push(Se);
          continue;
        }
        const Oe = Math.min(me.level, de.length);
        if (de.length = Math.min(de.length, Oe + 1), !de[Oe] || de[Oe].type !== me.type) {
          const ot = { type: me.type, ...me.type === "orderedList" ? { attrs: { start: me.start } } : {}, content: [] };
          Oe && de[Oe - 1]?.content.length ? de[Oe - 1].content.at(-1).content.push(ot) : Fe.push(ot), de[Oe] = ot;
        }
        de[Oe].content.push({ type: "listItem", content: [Se] });
      }
      return { kind: "text", ...ue || { fontSize: 32, fontFamily: "arial", textColour: "#000000", textAlign: "left" }, text: Fe };
    }, xe = function(j, G) {
      const R = G.map((Me) => ae(Me, "spPr")).find((Me) => ae(Me, "prstGeom") || ae(Me, "custGeom")) || ae(j, "spPr"), D = ae(R, "prstGeom"), Y = D?.getAttribute("prst") || (j.localName === "cxnSp" ? "line" : "rect");
      if (ae(R, "custGeom"))
        return p("A custom vector shape was skipped."), null;
      ye(D, "gd") && p("Custom adjustments to a preset shape were simplified.");
      const Z = {
        rect: { tag: "rect", attributes: { x: 0, y: 0, width: 1e3, height: 1e3 } },
        ellipse: { tag: "ellipse", attributes: { cx: 500, cy: 500, rx: 500, ry: 500 } },
        roundRect: { tag: "rect", attributes: { x: 0, y: 0, width: 1e3, height: 1e3, rx: 160, ry: 160 } },
        line: { tag: "line", attributes: { x1: 0, y1: 0, x2: 1e3, y2: 1e3 } },
        triangle: { tag: "polygon", attributes: { points: "500,0 1000,1000 0,1000" } },
        rtTriangle: { tag: "polygon", attributes: { points: "0,0 1000,1000 0,1000" } },
        diamond: { tag: "polygon", attributes: { points: "500,0 1000,500 500,1000 0,500" } },
        parallelogram: { tag: "polygon", attributes: { points: "250,0 1000,0 750,1000 0,1000" } },
        hexagon: { tag: "polygon", attributes: { points: "250,0 750,0 1000,500 750,1000 250,1000 0,500" } }
      };
      return Z[Y] ? { id: "pptx-" + Y.toLowerCase(), label: Y, width: 100, height: 100, defaults: {}, viewBox: [0, 0, 1e3, 1e3], elements: [Z[Y]] } : (p("Unsupported shape “" + Y + "” was skipped; any text was retained."), null);
    };
    w++;
    const V = N.get($.getAttributeNS(zn, "id"));
    if (!V || V.external || V.type !== "slide") throw new Error("Slide " + w + " has no valid slide relationship.");
    const J = cn(a, V.target), ne = await m(J, !0), ee = await l(J, "slideLayout"), L = ee && await l(ee.path, "slideMaster"), P = L && await l(L.path, "theme"), K = { dk1: "000000", lt1: "FFFFFF", dk2: "1F497D", lt2: "EEECE1", accent1: "4F81BD", accent2: "C0504D", hlink: "0000FF", folHlink: "800080" };
    for (const j of ye(P?.doc, "clrScheme")?.children || []) K[j.localName] = j.firstElementChild?.getAttribute("lastClr") || j.firstElementChild?.getAttribute("val") || K[j.localName];
    const oe = { bg1: "lt1", tx1: "dk1", bg2: "lt2", tx2: "dk2" };
    for (const j of [ye(L?.doc, "clrMap"), ye(ee?.doc, "overrideClrMapping"), ye(ne, "overrideClrMapping")]) for (const G of j?.attributes || []) oe[G.name] = G.value;
    async function $e(j, G, R) {
      const D = ae(j, "blip"), Y = (await k(G)).get(D?.getAttributeNS(zn, "embed"));
      if (!Y || Y.external || Y.type !== "image")
        return p("A linked or missing picture was skipped; no external images were fetched."), null;
      const Z = cn(G, Y.target), Me = Z.split(".").pop().toLowerCase(), W = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" }[Me];
      if (!W)
        return p("A picture in unsupported format ." + Me + " was skipped."), null;
      if (!u.has(Z)) {
        const fe = s.file(Z);
        if (!fe) throw new Error("A presentation picture is missing: " + Z);
        u.set(Z, "data:" + W + ";base64," + await fe.async("base64"));
      }
      let Pe = u.get(Z);
      const ue = new Image();
      await new Promise((fe, me) => {
        ue.onload = fe, ue.onerror = () => me(new Error("Slide " + w + " contains an image the browser could not read.")), ue.src = Pe;
      });
      const Te = ae(j, "srcRect"), De = ke(Te, "l") / 1e5, we = ke(Te, "t") / 1e5, Fe = ke(Te, "r") / 1e5, de = ke(Te, "b") / 1e5;
      if (De + Fe >= 1 || we + de >= 1 || ![De, we, Fe, de].every(Number.isFinite)) throw new Error("Slide " + w + " contains invalid image cropping.");
      if (De || we || Fe || de || R.flipH || R.flipV || Math.abs(ue.naturalWidth / ue.naturalHeight - R.width / R.height) > 1e-3) {
        const fe = document.createElement("canvas"), me = Math.min(2, 4096 / Math.max(R.width, R.height));
        fe.width = Math.max(1, Math.round(R.width * me)), fe.height = Math.max(1, Math.round(R.height * me));
        const Se = fe.getContext("2d");
        if (!Se) throw new Error("The browser could not prepare an imported image.");
        Se.translate(R.flipH ? fe.width : 0, R.flipV ? fe.height : 0), Se.scale(R.flipH ? -1 : 1, R.flipV ? -1 : 1), Se.drawImage(ue, De * ue.naturalWidth, we * ue.naturalHeight, (1 - De - Fe) * ue.naturalWidth, (1 - we - de) * ue.naturalHeight, 0, 0, fe.width, fe.height), Pe = fe.toDataURL("image/png");
      }
      return D?.children.length && p("Picture effects and SVG-specific extensions were not imported; the embedded raster picture was used."), (ae(j, "tile") || [...ye(j, "fillRect")?.attributes || []].some((fe) => Number(fe.value))) && p("Picture tiling or fill offsets were simplified."), { kind: "image", source: Pe, alt: "", imageFit: "contain", imageRatio: R.width / R.height, keepAspectRatio: !0, aspectRatio: R.width / R.height };
    }
    const Le = { background: "#ffffff", notes: "", objects: [] };
    async function qe(j, G, R = Dn, D = !1) {
      if (!j) return;
      const Y = await k(G);
      for (const Z of j?.children || []) {
        if (["nvGrpSpPr", "grpSpPr", "extLst"].includes(Z.localName)) continue;
        if (Z.namespaceURI !== Io) {
          p("An extension object was skipped.");
          continue;
        }
        if (Z.localName === "grpSp") {
          const de = ae(ae(Z, "grpSpPr"), "xfrm"), fe = ae(de, "off"), me = ae(de, "ext"), Se = ae(de, "chOff"), Oe = ae(de, "chExt"), ot = ke(me, "cx") / ke(Oe, "cx"), st = ke(me, "cy") / ke(Oe, "cy");
          if (!Number.isFinite(ot) || !Number.isFinite(st)) {
            p("A group with invalid dimensions was skipped.");
            continue;
          }
          const O = _e(ke(fe, "x")), Q = _e(ke(fe, "y")), et = _e(ke(me, "cx")), tt = _e(ke(me, "cy")), ge = O + et / 2, Ke = Q + tt / 2, lt = ke(de, "rot") / 6e4 * Math.PI / 180, rt = Math.cos(lt), Ue = Math.sin(lt), Ne = kt(de.getAttribute("flipH")) ? -1 : 1, Je = kt(de.getAttribute("flipV")) ? -1 : 1, ut = Tn([rt * Ne, Ue * Ne, -Ue * Je, rt * Je, ge, Ke], [ot, 0, 0, st, O - ge - _e(ke(Se, "x")) * ot, Q - Ke - _e(ke(Se, "y")) * st]);
          p("Grouped objects were imported as individual editable objects."), await qe(Z, G, Tn(R, ut), D);
          continue;
        }
        if (!["sp", "pic", "cxnSp"].includes(Z.localName)) {
          p((Z.localName === "graphicFrame" ? "A chart, table or SmartArt object" : "Unsupported object “" + Z.localName + "”") + " was skipped.");
          continue;
        }
        if (Z.localName === "cxnSp" && (ye(Z, "stCxn") || ye(Z, "endCxn")) && p("An attached connector was imported as an ordinary line."), D && wt(Z)) {
          ["ftr", "hdr", "dt", "sldNum"].includes(wt(Z).getAttribute("type")) && gt(Z, "t").some((de) => de.textContent.trim()) && p("Template footer, header, date or slide-number placeholders were not imported.");
          continue;
        }
        if (kt(ye(Z, "cNvPr")?.getAttribute("hidden"))) {
          p("A hidden object was skipped.");
          continue;
        }
        const Me = D ? [Z] : Ee(Z), W = je(Z, R, Me);
        if (!W) continue;
        const { flipH: Pe, flipV: ue, ...Te } = W, De = he(Me);
        if ((ye(Z, "effectLst")?.children.length || ye(Z, "effectDag") || ye(Z, "scene3d") || ye(Z, "sp3d")) && p("Shadows, 3D or other visual effects were not imported."), Z.localName === "pic") {
          const de = await $e(ae(Z, "blipFill"), G, W);
          if (de) {
            de.alt = ye(Z, "cNvPr")?.getAttribute("descr") || ye(Z, "cNvPr")?.getAttribute("name") || "";
            const fe = ye(ae(Z, "spPr"), "prstGeom")?.getAttribute("prst");
            fe && fe !== "rect" && p("A picture shape mask was replaced with a rectangular image."), Le.objects.push({ ...Te, ...de });
          }
          continue;
        }
        const we = Ze(Z, Me, W, Y), Fe = xe(Z, Me);
        if (Fe && (De.fillEnabled || De.borderEnabled)) {
          if ((Pe || ue) && !["rect", "ellipse", "roundRect"].includes(Fe.label)) {
            const [de] = Fe.elements;
            de.tag === "line" ? (Pe && ([de.attributes.x1, de.attributes.x2] = [de.attributes.x2, de.attributes.x1]), ue && ([de.attributes.y1, de.attributes.y2] = [de.attributes.y2, de.attributes.y1])) : de.tag === "polygon" && (de.attributes.points = de.attributes.points.split(" ").map((fe) => {
              const [me, Se] = fe.split(",").map(Number);
              return (Pe ? 1e3 - me : me) + "," + (ue ? 1e3 - Se : Se);
            }).join(" "));
          }
          Le.objects.push({ ...Te, ...De, kind: "shape", shapeDefinition: Fe, shapeType: Fe.id });
        }
        we && Le.objects.push({ ...Te, ...we, fillEnabled: !1, borderEnabled: !1 });
      }
    }
    const ze = [ye(ne, "bg"), ye(ee?.doc, "bg"), ye(L?.doc, "bg")].find(Boolean);
    if (ze) {
      const j = ae(ze, "bgPr"), G = ae(j, "solidFill") || ae(ze, "bgRef");
      if (G) Le.background = ie(G, "#ffffff");
      else if (ae(j, "blipFill")) {
        const R = ye(ne, "bg") ? J : ye(ee?.doc, "bg") ? ee.path : L.path, D = { x: U, y: se, width: T * z, height: y * z }, Y = await $e(ae(j, "blipFill"), R, D);
        Y && Le.objects.push({ ...D, ...Y });
      } else ae(j, "noFill") || p("An unsupported slide background was replaced with white.");
    }
    ne.documentElement.getAttribute("showMasterSp") !== "0" && ee?.doc.documentElement.getAttribute("showMasterSp") !== "0" && await qe(ye(L?.doc, "spTree"), L?.path, Dn, !0), await qe(ye(ee?.doc, "spTree"), ee?.path, Dn, !0), await qe(ye(ne, "spTree"), J);
    const be = await l(J, "notesSlide");
    be && (Le.notes = gt(be.doc, "sp").filter((j) => !["sldImg", "sldNum", "hdr", "ftr", "dt"].includes(wt(j)?.getAttribute("type"))).map((j) => gt(ae(j, "txBody"), "p").map((G) => gt(G, "t").map((R) => R.textContent).join("")).join(`
`)).filter(Boolean).join(`
`)), be && (ye(be.doc, "pic") || ye(be.doc, "graphicFrame")) && p("Images or other non-text content in speaker notes were not imported."), (ye(ne, "timing") || ye(ne, "transition")) && p("Animations and slide transitions were not imported."), ne.documentElement.getAttribute("show") === "0" && p("This hidden slide was imported as a visible slide.");
    const Qe = await k(J);
    for (const j of Qe.values()) ["chart", "diagramData", "oleObject", "audio", "video", "media", "comments", "comment"].includes(j.type) && p("Charts, SmartArt, embedded files, media or comments are not supported.");
    if (Le.objects.length > 5e3 || te.reduce((j, G) => j + G.objects.length, 0) + Le.objects.length > 2e4) throw new Error("This presentation contains too many objects to import in the browser.");
    te.push(Le);
  }
  return { title: r.replace(/\.pptx$/i, ""), slides: te, warnings: [...b] };
}
function ni({ getDocument: t, encode: r, getName: s, onError: i = () => {
}, createWorker: c = () => new Worker(new URL(
  /* @vite-ignore */
  "" + new URL("assets/recovery-worker-Dt1l0aQJ.js", import.meta.url).href,
  import.meta.url
), { type: "module" }) }) {
  let h = null, u = null, b = 0, w = !1;
  const p = /* @__PURE__ */ new Map();
  function m(v) {
    const x = !p.size && !w;
    h?.terminate(), h = null, u = null;
    for (const a of p.values()) a.reject(v);
    p.clear(), x && i(v);
  }
  function k(v) {
    if (!(!h || u !== t()) && v instanceof Uint8Array)
      try {
        h.postMessage({ type: "update", update: v });
      } catch (x) {
        m(x);
      }
  }
  function l() {
    return new Promise((v, x) => {
      try {
        if (w) throw new Error("The recovery snapshot worker is closed.");
        h || (h = c(), h.onmessage = ({ data: C }) => {
          if (C.error) {
            m(new Error(C.error));
            return;
          }
          const T = p.get(C.id);
          T && (p.delete(C.id), T.resolve(C.content));
        }, h.onerror = () => m(new Error("The background recovery worker could not run. Reload CList and use Save to protect your presentation.")), h.onmessageerror = () => m(new Error("The background recovery snapshot could not be read.")));
        const a = t();
        u !== a && (h.postMessage({ type: "reset", update: r(a) }), u = a);
        const A = ++b;
        p.set(A, { resolve: v, reject: x }), h.postMessage({ type: "snapshot", id: A, name: s() });
      } catch (a) {
        m(a), x(a);
      }
    });
  }
  return { changed: k, snapshot: l, destroy() {
    w = !0, m(new Error("The slide editor closed before recovery finished."));
  } };
}
function oi(t, r, s) {
  const i = [...t], c = new Set(r), h = s < 0 ? i.map((u, b) => b) : i.map((u, b) => b).reverse();
  for (const u of h) {
    const b = u + s;
    b >= 0 && b < i.length && c.has(i[u]) && !c.has(i[b]) && ([i[u], i[b]] = [i[b], i[u]]);
  }
  return i;
}
function ri(t, r, s) {
  const i = new Set(r);
  if (s && (!t.includes(s) || i.has(s))) return [...t];
  const c = t.filter((u) => i.has(u)), h = t.filter((u) => !i.has(u));
  return h.splice(s ? h.indexOf(s) : h.length, 0, ...c), h;
}
function ii(t, r, s, { matchCase: i = !1, wholeWord: c = !1 } = {}) {
  if (!s) return [];
  const h = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), u = new RegExp(c ? "(?<![\\p{L}\\p{N}_])" + h + "(?![\\p{L}\\p{N}_])" : h, i ? "gu" : "giu"), b = [];
  for (const [w, p] of r.entries()) {
    let m = function(l, v) {
      if (l instanceof t.XmlText) {
        const a = l.toDelta().map((A) => typeof A.insert == "string" ? A.insert : "￼").join("");
        u.lastIndex = 0;
        for (const A of a.matchAll(u)) b.push({
          entry: p,
          order: w,
          text: l,
          start: A.index,
          length: A[0].length,
          from: v + A.index,
          to: v + A.index + A[0].length,
          snippet: a.slice(Math.max(0, A.index - 25), A.index + A[0].length + 40).replace(/\s+/g, " ")
        });
        return l.length;
      }
      if (["hardBreak", "horizontalRule"].includes(l.nodeName)) return 1;
      let x = 1;
      for (const a of l.toArray()) x += m(a, v + x);
      return x + 1;
    }, k = 0;
    for (const l of p.fragment.toArray()) k += m(l, k);
  }
  return b;
}
function jo(t, r) {
  const s = /* @__PURE__ */ new Map();
  for (const i of t)
    s.has(i.text) || s.set(i.text, []), s.get(i.text).push(i);
  for (const [i, c] of s)
    for (const h of c.sort((u, b) => b.start - u.start)) {
      let u = 0, b = {};
      for (const w of i.toDelta()) {
        const p = typeof w.insert == "string" ? w.insert.length : 1;
        if (h.start < u + p) {
          b = w.attributes || {};
          break;
        }
        u += p;
      }
      i.delete(h.start, h.length), r && i.insert(h.start, r, b);
    }
}
function ai({ root: t, Y: r, getDocument: s, getEntries: i, jump: c, transact: h, canEdit: u, selectedText: b, report: w, onError: p }) {
  const m = t.ownerDocument, k = t.querySelector(".slide-menu-right") || t.querySelector(".tools"), l = t.querySelectorAll(".slide-menu-bar")[1] || t.querySelector(".tools"), v = m.createElement("button");
  v.className = "clist-action-btn btn-small btn-interior", v.type = "button", v.dataset.control = "open-find", v.title = "Find and replace across slides (Ctrl/Cmd+F)", v.setAttribute("aria-label", v.title);
  const x = m.createElement("span");
  x.className = "material-icons md-18 md-light", x.textContent = "search", v.append(x), k.append(v);
  const a = m.createElement("div");
  a.className = "slide-search-panel", a.dataset.panel = "find", a.setAttribute("role", "search"), a.setAttribute("aria-label", "Find and replace slide text"), a.hidden = !0, a.open = !1;
  const A = m.createElement("div");
  A.className = "slide-search-content", a.append(A), l.append(a);
  function C(j) {
    a.open = j, a.hidden = !j, l.dataset.searchOpen = String(j), v.setAttribute("aria-expanded", String(j)), j || (clearTimeout(ee), ee = null);
  }
  function T(j, G, R) {
    const D = m.createElement("label"), Y = m.createElement("input");
    return Y.type = G, Y.dataset.control = R, Y.setAttribute("aria-label", j), G !== "checkbox" ? (Y.maxLength = 512, Y.autocomplete = "off", Y.placeholder = j, D.append(Y)) : D.append(m.createTextNode(j), Y), A.append(D), Y;
  }
  const y = T("Find in slide text", "search", "find-query"), z = T("Replace with", "text", "find-replacement"), U = T("Match case", "checkbox", "find-case"), se = T("Whole words", "checkbox", "find-word"), X = m.createElement("div");
  X.className = "slide-search-actions", A.append(X);
  const te = m.createElement("p");
  te.className = "helper slide-search-feedback", te.setAttribute("role", "status"), A.append(te);
  const N = m.createElement("div");
  N.className = "object-list", N.dataset.control = "find-results", N.setAttribute("aria-label", "Matching slide text"), A.append(N);
  const $ = m.createElement("p");
  $.className = "helper", $.hidden = !0, $.textContent = "Searches text boxes on all slides. Locked boxes can be found but are not replaced. Enter/F3 finds next; Shift+F3 finds previous.", A.append($);
  let V = [], J = -1, ne = null, ee = null, L = !1;
  function P(j) {
    return () => {
      if (!L)
        try {
          j();
        } catch (G) {
          p(G);
        }
    };
  }
  function K(j, G, R) {
    const D = m.createElement("button");
    return D.type = "button", D.className = "btn btn-small btn-interior", D.textContent = j, D.title = j, D.dataset.control = G, D.addEventListener("click", P(R)), X.append(D), D;
  }
  function oe(j) {
    ne = j ? r.createRelativePositionFromTypeIndex(j.text, j.start) : null;
  }
  function ie() {
    te.textContent = y.value ? V.length ? (J >= 0 ? J + 1 + " of " : "") + V.length + " matches" + (J >= 0 ? " · Slide " + V[J].entry.slideNumber : "") : "No matches." : "Enter text to search.", Ze.disabled = xe.disabled = !V.length || !u(), Le.disabled = J < 0 || !V[J] || V[J].entry.locked || !u(), qe.disabled = !V.some((j) => !j.entry.locked) || !u(), N.replaceChildren(), N.hidden = !V.length;
    for (const [j, G] of V.slice(0, 100).entries()) {
      const R = m.createElement("button");
      R.type = "button", R.className = "btn btn-small btn-interior", R.textContent = "Slide " + G.entry.slideNumber + (G.entry.locked ? " (locked)" : "") + ": " + G.snippet, R.title = R.textContent, R.setAttribute("aria-pressed", String(j === J)), R.addEventListener("click", P(() => {
        le();
        const D = V.findIndex((Y) => Y.text === G.text && Y.start === G.start);
        D >= 0 && Ee(D);
      })), N.append(R);
    }
    V.length > 100 && (te.textContent += ". First 100 results shown; Next/Previous visit all matches.");
  }
  function le(j = !1) {
    clearTimeout(ee), ee = null;
    const G = !j && ne ? r.createAbsolutePositionFromRelativePosition(ne, s()) : null;
    V = ii(r, i(), y.value, { matchCase: U.checked, wholeWord: se.checked }), J = G ? V.findIndex((R) => R.text === G.type && R.start === G.index) : -1, J < 0 && (ne = null), ie();
  }
  function Ee(j) {
    !u() || !V.length || (J = (j + V.length) % V.length, oe(V[J]), c(V[J]), C(!0), ie());
  }
  function he(j) {
    le(), Ee(J < 0 ? j > 0 ? 0 : V.length - 1 : J + j);
  }
  function je() {
    if (le(), !u() || J < 0 || V[J].entry.locked) return;
    const j = V[J], G = j.from + z.value.length;
    h([j], () => jo([j], z.value)), le(!0);
    const R = V.findIndex((D) => D.order > j.order || D.order === j.order && D.from >= G);
    V.length && Ee(R < 0 ? 0 : R), w("Replaced one match.");
  }
  function $e() {
    if (le(), !u()) return;
    const j = V.filter((R) => !R.entry.locked), G = V.length - j.length;
    j.length && (h(j, () => jo(j, z.value)), le(!0), w("Replaced " + j.length + " matches." + (G ? " Skipped " + G + " matches in locked text boxes." : "")));
  }
  const Ze = K("Previous", "find-previous", () => he(-1)), xe = K("Next", "find-next", () => he(1)), Le = K("Replace", "find-replace", je), qe = K("Replace all", "find-replace-all", $e);
  function ze(j = !1) {
    if (!u()) return;
    const G = b();
    G && G.length <= 512 && !G.includes(`
`) && (y.value = G), C(!0), le(!0), a.scrollIntoView({ block: "nearest" }), (j ? z : y).focus(), (j ? z : y).select();
  }
  K("Done", "find-done", () => {
    C(!1), v.focus();
  }).classList.add("btn-secondary"), v.addEventListener("click", P(() => ze())), y.addEventListener("input", P(() => {
    ne = null, clearTimeout(ee), ee = setTimeout(P(() => le(!0)), 150);
  }));
  for (const j of [U, se]) j.addEventListener("change", P(() => le(!0)));
  function Qe(j) {
    (j.ctrlKey || j.metaKey) && !j.altKey && ["f", "h"].includes(j.key.toLowerCase()) && u() ? (j.preventDefault(), j.stopImmediatePropagation(), P(() => ze(j.key.toLowerCase() === "h"))()) : j.key === "F3" && a.open && y.value && u() ? (j.preventDefault(), j.stopImmediatePropagation(), P(() => he(j.shiftKey ? -1 : 1))()) : a.contains(j.target) && (j.key === "Escape" ? (j.preventDefault(), j.stopImmediatePropagation(), C(!1), v.focus()) : j.key === "Enter" && [y, z].includes(j.target) && (j.preventDefault(), j.stopImmediatePropagation(), P(() => j.target === y ? he(j.shiftKey ? -1 : 1) : je())()));
  }
  return t.addEventListener("keydown", Qe, !0), C(!1), ie(), {
    isOpen: () => a.open,
    changed() {
      !L && a.open && y.value && (clearTimeout(ee), ee = setTimeout(P(() => le()), 150));
    },
    presenting(j) {
      v.disabled = j, j && C(!1);
    },
    destroy() {
      L = !0, C(!1), clearTimeout(ee), t.removeEventListener("keydown", Qe, !0), a.remove(), v.remove();
    }
  };
}
const si = `
:root { --highlight-color:#2e7d32; --highlight-hover:#1b5e20; --highlight-text-color:#fff; font-family:system-ui,sans-serif; }
* { box-sizing:border-box; margin:0; padding:0; }
body { background:#151b23; color:#fff; }
.stage { display:grid; justify-items:center; gap:16px; padding:16px; }
.slide { position:relative; width:min(100%,1280px); aspect-ratio:16/9; overflow:hidden; container-type:inline-size; color:#202b3d; background:#fff; font-family:Inter,ui-sans-serif,system-ui,sans-serif; }
.slide[hidden] { display:none; }
.slide [data-font-size][data-slide-text-style] { font-size:calc(var(--slide-text-size)*var(--slide-text-unit,.078125cqw)) !important; }
.slide-object { position:absolute; border:0; min-height:0; overflow:visible; }
.text-content { height:100%; width:100%; overflow:hidden; padding:5px 8px; }
.text-content .tiptap { height:100%; line-height:1.2; font-size:var(--slide-font-size,2.6cqw); color:inherit; text-align:inherit; }
.text-content p { margin:0 0 8px; font:inherit; color:inherit; }
.text-content h1 { font-size:1em; } .text-content h2 { font-size:1.5rem; } .text-content h3 { font-size:1.25rem; } .text-content h4 { font-size:1.125rem; }
.text-content h1,.text-content h2,.text-content h3,.text-content h4 { font-weight:650; line-height:1.2; }
.text-content ul,.text-content ol { margin:0 0 .3em; padding:0 0 0 1.5em; font:inherit; color:inherit; list-style-position:outside; }
.text-content ul { list-style-type:disc; } .text-content ol { list-style-type:decimal; }
.text-content li { display:list-item; margin:0; padding:0; font:inherit; color:inherit; }
.text-content li::marker { font-size:1em; color:inherit; } .text-content li>p { margin:0 0 .2em; }
.text-content a { color:#2365bf; text-decoration:underline; }
.image-content { width:100%; height:100%; overflow:hidden; }
.image-content img { width:100%; height:100%; object-fit:contain; display:block; }
.shape-content,.shape-content svg { display:block; width:100%; height:100%; }
.shape-content { container-type:inline-size; }
.controls { position:fixed; inset:auto 0 0; min-height:64px; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px; padding:8px; background:#151b23; z-index:1; font-size:14px; }
.controls[hidden] { display:none; }
button { font:inherit; cursor:pointer; border:0; }
.btn { display:inline-block; background:var(--highlight-color); color:var(--highlight-text-color); padding:6px 10px; border-radius:4px; }
.btn:hover { background:var(--highlight-hover); } .btn:disabled { opacity:.45; cursor:default; }
.btn:focus-visible,a:focus-visible { outline:2px solid #fff; outline-offset:2px; }
.interactive .stage { position:fixed; inset:0 0 64px; display:flex; align-items:center; justify-content:center; padding:0; }
.interactive .slide { flex:none; width:min(100vw,calc((100dvh - 64px)*16/9)); }
.viewer-status { position:fixed; bottom:68px; left:8px; right:8px; text-align:center; background:#151b23; }
@media print {
  @page { size:1280px 720px; margin:0; }
  html,body { width:1280px; height:auto; overflow:visible; background:#fff; }
  .stage,.interactive .stage { position:static; display:block; padding:0; }
  .slide,.interactive .slide,.slide[hidden] { display:block!important; width:1280px; height:720px; margin:0; break-inside:avoid; break-after:page; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
  .slide:last-child { break-after:auto; }
  .controls,.viewer-status { display:none!important; }
}
`;
function li() {
  const t = [...document.querySelectorAll(".stage > .slide")], r = document.querySelector('[data-action="previous"]'), s = document.querySelector('[data-action="next"]'), i = document.querySelector('[data-action="fullscreen"]'), c = document.querySelector("output"), h = document.querySelector(".viewer-status");
  let u = 0, b;
  function w(m) {
    u = Math.max(0, Math.min(t.length - 1, m)), t.forEach((k, l) => {
      k.hidden = l !== u;
    }), r.disabled = u === 0, s.disabled = u === t.length - 1, c.textContent = u + 1 + " / " + t.length, ["http:", "https:", "file:"].includes(location.protocol) && history.replaceState(null, "", location.href.split("#")[0] + "#slide-" + (u + 1));
  }
  function p() {
    const m = location.hash.match(/^#slide-(\d+)$/);
    return m ? Number(m[1]) - 1 : 0;
  }
  r.addEventListener("click", () => w(u - 1)), s.addEventListener("click", () => w(u + 1)), i.disabled = !document.documentElement.requestFullscreen, i.addEventListener("click", async () => {
    try {
      document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
    } catch (m) {
      console.error("Fullscreen failed:", m), h.textContent = "Full screen is unavailable. You can continue viewing in this window.", clearTimeout(b), b = setTimeout(() => {
        h.textContent = "";
      }, 3e3);
    }
  }), document.addEventListener("fullscreenchange", () => {
    i.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  }), window.addEventListener("hashchange", () => w(p())), document.addEventListener("keydown", (m) => {
    m.ctrlKey || m.metaKey || m.altKey || m.isComposing || m.target.closest?.('input,textarea,[contenteditable="true"]') || m.key === " " && m.target.closest?.("button") || ["ArrowRight", "ArrowDown", "PageDown", " ", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End"].includes(m.key) && (m.preventDefault(), m.key === "Home" ? w(0) : m.key === "End" ? w(t.length - 1) : w(u + (["ArrowRight", "ArrowDown", "PageDown", " "].includes(m.key) ? 1 : -1)));
  }), document.body.classList.add("interactive"), document.querySelector(".controls").hidden = !1, w(p());
}
async function $o({ slideIds: t, renderSlide: r, title: s = "CList presentation" }) {
  if (!t.length) throw new Error("There are no slides to export.");
  const i = document.implementation.createHTMLDocument(s);
  i.documentElement.lang = "en";
  const c = i.createElement("meta");
  c.setAttribute("charset", "utf-8"), i.head.prepend(c);
  const h = i.createElement("meta");
  h.name = "viewport", h.content = "width=device-width, initial-scale=1", i.head.append(h);
  const u = i.createElement("style");
  u.textContent = si, i.head.append(u);
  const b = i.createElement("main");
  b.className = "stage", b.setAttribute("aria-label", s), i.body.append(b);
  for (const [l, v] of t.entries()) {
    const x = r(v, i);
    x.id = "slide-" + (l + 1), x.setAttribute("role", "group"), x.setAttribute("aria-label", "Slide " + (l + 1) + " of " + t.length), b.append(x);
  }
  const w = i.createElement("nav");
  w.className = "controls", w.hidden = !0, w.setAttribute("aria-label", "Slide navigation");
  for (const [l, v] of [["Previous", "previous"], ["Next", "next"], ["Full screen", "fullscreen"]]) {
    const x = i.createElement("button");
    x.type = "button", x.className = "btn", x.textContent = l, x.title = l, x.dataset.action = v, w.append(x);
  }
  const p = i.createElement("output");
  p.setAttribute("aria-live", "polite"), w.insertBefore(p, w.children[1]), i.body.append(w);
  const m = i.createElement("p");
  m.className = "viewer-status", m.setAttribute("role", "status"), i.body.append(m);
  const k = i.createElement("script");
  return k.textContent = "(" + li.toString() + ")();", i.body.append(k), await Promise.all([...b.querySelectorAll("img")].map((l) => new Promise((v, x) => {
    const a = l.getAttribute("src") || "";
    if (!/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(a)) {
      x(new Error("A slide image is missing or is not embedded."));
      return;
    }
    const A = new Image();
    A.onload = v, A.onerror = () => x(new Error("A slide image could not be read.")), A.src = a;
  }))), `<!doctype html>
` + i.documentElement.outerHTML;
}
async function ci(t) {
  const r = await $o(t), s = (t.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/[. ]+$/, "").slice(0, 120) || "CList presentation") + ".html", i = URL.createObjectURL(new Blob([r], { type: "text/html;charset=utf-8" })), c = document.createElement("a");
  c.href = i, c.download = s, document.body.append(c);
  try {
    c.click();
  } finally {
    c.remove(), setTimeout(() => URL.revokeObjectURL(i), 6e4);
  }
}
async function di({ slideIds: t, renderSlide: r }) {
  const s = document.implementation.createHTMLDocument(""), i = t.map((k) => r(k, s)), c = s.createElement("div"), h = /* @__PURE__ */ new Set(["p", "strong", "em", "s", "u", "code", "pre", "blockquote", "ul", "ol", "li", "hr", "br"]);
  function u(k) {
    if (k.nodeType === 3) return s.createTextNode(k.textContent);
    const l = k.nodeName.toLowerCase();
    let v;
    /^h[1-6]$/.test(l) ? v = s.createElement("h3") : l === "a" && /^(https?:|mailto:|tel:)/i.test(k.getAttribute("href") || "") ? (v = s.createElement("a"), v.setAttribute("href", k.getAttribute("href"))) : h.has(l) ? v = s.createElement(l) : v = s.createDocumentFragment(), l === "ol" && /^\d+$/.test(k.getAttribute("start") || "") && v.setAttribute("start", k.getAttribute("start"));
    for (const x of k.childNodes) v.append(u(x));
    return v;
  }
  async function b(k) {
    return await new Promise((l, v) => {
      const x = new Image();
      x.onload = () => l(x), x.onerror = () => v(new Error("A slide image could not be read.")), x.src = k;
    });
  }
  function w(k, l) {
    const v = document.createElement("canvas"), x = Math.min(2, 4096 / Math.max(k, l));
    v.width = Math.max(1, Math.round(k * x)), v.height = Math.max(1, Math.round(l * x));
    const a = v.getContext("2d");
    if (!a) throw new Error("The browser could not prepare a slide image.");
    return a.scale(v.width / k, v.height / l), { element: v, context: a };
  }
  function p(k, l, v, x) {
    const a = s.createElement("p"), A = s.createElement("img"), C = Math.min(1, 720 / v);
    A.width = Math.max(1, Math.round(v * C)), A.height = Math.max(1, Math.round(x * C)), A.style.maxWidth = "100%", A.style.height = "auto", A.src = k, A.alt = l, a.append(A), c.append(a);
  }
  async function m(k) {
    const l = k.cloneNode(!0);
    l.style.width = "1280px", l.style.height = "720px";
    for (const y of l.children) {
      const z = parseFloat(y.style.width) * 12.8;
      for (const U of [y, ...y.querySelectorAll("[style]")]) {
        const se = U.closest(".shape-content") ? z / 100 : 12.8;
        U.setAttribute("style", U.getAttribute("style").replace(/([\d.]+)cqw/g, (X, te) => Number(te) * se + "px"));
      }
    }
    const v = s.createElement("div"), x = s.createElement("style");
    x.textContent = `
      * {box-sizing:border-box;} .slide {position:relative;overflow:hidden;font-family:Arial,sans-serif;color:#202b3d;}
      .slide-object {position:absolute;} .text-content {width:100%;height:100%;overflow:hidden;padding:5px 8px;}
      .tiptap {font-size:var(--slide-font-size,33.28px);line-height:1.2;}
      p {margin:0 0 8px;} h1 {font-size:1em;} h2 {font-size:24px;} h3 {font-size:20px;}
      ul,ol {margin:0 0 .3em;padding-left:1.5em;} li p {margin-bottom:.2em;}
      .image-content {width:100%;height:100%;overflow:hidden;}
      .image-content img {display:block;width:100%;height:100%;object-fit:contain;}
      .shape-content,.shape-content svg {display:block;width:100%;height:100%;}
    `, v.append(x, l);
    const a = new XMLSerializer().serializeToString(v), A = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><foreignObject width="1280" height="720">' + a + "</foreignObject></svg>"), C = await b(A), T = w(1280, 720);
    return T.context.drawImage(C, 0, 0, 1280, 720), T.element.toDataURL("image/png");
  }
  for (const [k, l] of i.entries()) {
    const v = s.createElement("h2");
    v.textContent = "Slide " + (k + 1), c.append(v);
    const x = [...l.children].sort((A, C) => parseFloat(A.style.top) - parseFloat(C.style.top) || parseFloat(A.style.left) - parseFloat(C.style.left)), a = !!l.querySelector("svg");
    if (a) {
      const A = x.map((C) => C.querySelector(".tiptap")?.textContent.trim()).filter(Boolean);
      p(await m(l), "Slide " + (k + 1) + " diagram" + (A.length ? ": " + A.join("; ") : ""), 1280, 720);
    }
    for (const A of x) {
      const C = A.querySelector(".text-content .tiptap");
      if (C) {
        for (const te of C.childNodes) c.append(u(te));
        continue;
      }
      if (a) continue;
      let T, y;
      const z = A.querySelector("img"), U = A.querySelector("svg");
      let se = parseFloat(A.style.width) * 12.8, X = parseFloat(A.style.height) * 7.2;
      if (z) {
        if (T = z.getAttribute("src") || "", y = z.alt, !/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(T)) throw new Error("A slide image is missing or is not embedded.");
        const te = await b(T);
        if (z.style.position === "absolute") {
          const N = w(se, X);
          N.context.drawImage(te, parseFloat(z.style.left) * 12.8, parseFloat(z.style.top) * 12.8, parseFloat(z.style.width) * 12.8, parseFloat(z.style.height) * 12.8), T = N.element.toDataURL("image/png");
        } else {
          const N = Math.min(se / te.width, X / te.height);
          se = te.width * N, X = te.height * N;
        }
      } else if (U) {
        const te = U.cloneNode(!0);
        te.setAttribute("width", se), te.setAttribute("height", X);
        for (const V of te.querySelectorAll("[vector-effect]")) {
          const J = parseFloat(V.style.strokeWidth) * se / 100;
          V.style.removeProperty("stroke-width"), V.setAttribute("stroke-width", Number.isFinite(J) ? J : 0);
        }
        const N = await b("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(te))), $ = w(se, X);
        $.context.drawImage(N, 0, 0, se, X), T = $.element.toDataURL("image/png"), y = "Diagram on slide " + (k + 1);
      } else continue;
      p(T, y || "Image on slide " + (k + 1), se, X);
    }
    k < i.length - 1 && c.append(s.createElement("hr"));
  }
  return c.innerHTML;
}
function pi(t, r = {}) {
  if (!(t instanceof HTMLElement)) throw new TypeError("A container element is required");
  const { Y: s, Editor: i, StarterKit: c, Collaboration: h, HocuspocusProvider: u, Link: b } = r.dependencies, { shapes: w, layouts: p, themes: m } = pn(r.catalogs), k = /* @__PURE__ */ new Map(), l = document.createElement("div");
  l.className = "clist-slides app", l.innerHTML = Tr, t.append(l);
  const v = 1280, x = 720, a = (e) => l.querySelector(`[data-control="${e}"]`);
  for (const e of l.querySelectorAll(".tools button")) No(e);
  for (const e of w.values()) {
    const n = document.createElement("button");
    n.className = "btn-small btn-interior", n.dataset.control = "add-" + e.id, n.title = "Add " + e.label, No(n, e), n.addEventListener("click", () => io(e.id)), a("shape-tools").append(n);
  }
  for (const e of p.values()) {
    const n = document.createElement("option");
    n.value = e.id, n.textContent = e.label, a("slide-layout").append(n);
  }
  const A = a("slide"), C = document.createElement("div"), T = document.createElement("div");
  C.className = "alignment-guide vertical", T.className = "alignment-guide horizontal", C.hidden = T.hidden = !0, A.append(C, T);
  let y = new s.Doc(), z = null, U = null, se = null, X = null, te = null, N = y.getMap("slide-objects"), $ = y.getMap("slide-pages"), V = y.getMap("slide-backgrounds"), J = y.getMap("slide-notes"), ne = y.getMap("clist_refs"), ee = y.getMap("slide-design"), L = null, P = null, K = null, oe = null;
  const ie = Ro({ getDocument: () => y, Y: s, catalogs: r.catalogs, status: re }), { currentTheme: le, boxStyle: Ee, textStyle: he, objectLayer: je, imageCrop: $e, cropImageSize: Ze, styleImage: xe, shapeDefinition: Le, drawShape: qe, slideBackground: ze, slideIds: be, safeImageSource: Qe, imageAspectRatio: j, presenterSlide: G } = ie, R = (e = D) => ie.orderedObjectIds(e);
  let D = "first", Y = /* @__PURE__ */ new Set(["first"]), Z = "first", Me = "first";
  const W = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Map(), Te = /* @__PURE__ */ new Map(), De = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Set();
  let Fe = /* @__PURE__ */ new WeakMap(), de = /* @__PURE__ */ new WeakMap(), fe = !0, me = "", Se = null, Oe = null;
  const ot = /* @__PURE__ */ new WeakSet();
  let st = !1;
  const O = /* @__PURE__ */ new Set();
  let Q = null, et = null, tt = !1, ge = null, Ke = 0, lt = null, rt = !1, Ue = null, Ne = null, Je = null, ut = null, ct = null, q = null, Ve = !1, B = !1, Dt = null, pt = null, fn = null, $t = null, Bn = null, At = !1, Kt = null, hn = !1;
  const mn = ni({
    getDocument: () => y,
    encode: s.encodeStateAsUpdate,
    getName: () => a("doc-name").value,
    onError: (e) => {
      console.error("Background recovery failed:", e), re("Background recovery failed: " + e.message, "error");
    }
  }), qn = $r(l, () => B);
  let Pt = null, Ft = [], gn = null;
  a("server-url").value = r.url || "", a("doc-name").value = r.documentName || "clist-slide-demo";
  function re(e, n = "") {
    a("connection-status").textContent = e, a("connection-status").className = `status ${n}`;
  }
  function Rt(e) {
    mn.changed(e), Kt?.changed(), r.onChange?.();
  }
  function bn(e) {
    r.onStatus ? r.onStatus(e) : re(e);
  }
  function xt(e, n, o, d, f, g = null, E = "") {
    const S = new s.Map();
    S.set("x", n), S.set("y", o), S.set("width", d), S.set("height", f), S.set("rotation", 0), S.set("slide", D), S.set("layer", Math.max(-1, ...R().map((M) => je(N.get(M)))) + 1), g && (S.set("kind", "image"), S.set("source", g), S.set("alt", E), S.set("imageRatio", d / f), S.set("aspectRatio", d / f), S.set("keepAspectRatio", !0)), N.set(e, S);
  }
  function Hn() {
    N.size || tt || (tt = !0, y.transact(() => {
      N.size || (ee.has("theme") || ee.set("theme", structuredClone(le())), xt("title", 105, 98, 820, 135), xt("body", 108, 296, 690, 240));
    }, "init"), W.get("title")?.editor.commands.setContent("<h1>Collaborative slides</h1>"), W.get("body")?.editor.commands.setContent("<p>Click here to edit together.</p><p>Click and drag over text to select it. Hold on text or drag a box border to move it, or resize it from the lower-right corner.</p>"));
  }
  function Ko(e, n) {
    const o = document.createElement("div");
    o.className = n.get("kind") === "shape" ? "slide-object shape-object" : n.get("kind") === "image" ? "slide-object image-object" : "slide-object", o.dataset.id = e, o.tabIndex = 0, o.setAttribute("aria-label", n.get("kind") === "shape" ? "Shape object. Arrow keys move; Delete removes." : n.get("kind") === "image" ? "Image object. Arrow keys move; Delete removes." : "Text object. Arrow keys move; Enter edits.");
    const d = document.createElement("div");
    d.className = n.get("kind") === "shape" ? "shape-content" : n.get("kind") === "image" ? "image-content" : "text-content";
    const f = document.createElement("div");
    f.className = "resize-handle", o.append(d, f);
    for (const S of ["left", "right", "top", "bottom"]) {
      const M = document.createElement("div");
      M.className = "object-resize-edge object-resize-" + S, M.dataset.resizeEdge = S, M.title = "Resize " + S + " edge", M.addEventListener("pointerdown", (F) => _t(F, e, "edge-" + S)), o.append(M);
    }
    {
      const S = n.get("kind") === "image" ? "image" : n.get("kind") === "shape" ? "shape" : "text box", M = document.createElement("div");
      M.className = "rotation-handle", M.title = "Rotate " + S + ": drag right clockwise, left counterclockwise", M.setAttribute("role", "slider"), M.setAttribute("aria-label", "Rotate " + S), M.setAttribute("aria-valuemin", "-180"), M.setAttribute("aria-valuemax", "180"), M.tabIndex = 0, M.addEventListener("pointerdown", (F) => _t(F, e, "rotate")), M.addEventListener("keydown", (F) => {
        ["ArrowLeft", "ArrowRight"].includes(F.key) && (F.preventDefault(), F.stopPropagation(), !(B || n.get("locked") === !0) && n.set("rotation", Ao(n.get("rotation"), F.key === "ArrowRight" ? 1 : -1)));
      }), o.append(M);
    }
    A.append(o);
    let g = null;
    if (n.get("kind") === "shape")
      d.append(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    else if (n.get("kind") === "image") {
      const S = document.createElement("img");
      S.src = Qe(n.get("source")), S.alt = typeof n.get("alt") == "string" ? n.get("alt") : "", S.draggable = !1, S.addEventListener("load", () => {
        W.has(e) && wn(e);
      }), d.append(S);
    } else {
      const S = y.getXmlFragment(`slide-text-${e}`);
      q?.addToScope(S), Ve = !0;
      try {
        g = new i({
          element: d,
          editable: !B,
          extensions: [
            c.configure({ undoRedo: !1, history: !1, link: !1 }),
            xr(b.constructor),
            b.extend({ addAttributes() {
              return { ...this.parent?.(), title: { default: null, parseHTML: (M) => M.getAttribute("title") }, ariaLabel: { default: null, parseHTML: (M) => M.getAttribute("aria-label"), renderHTML: (M) => M.ariaLabel ? { "aria-label": M.ariaLabel } : {} } };
            } }).configure({ openOnClick: !1, HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" } }),
            h.configure({ document: y, field: `slide-text-${e}` })
          ],
          editorProps: {
            attributes: { "aria-label": `Edit text in ${e}` }
          },
          onFocus: () => {
            et = e, Re(e, !1, O.has(e));
          },
          onSelectionUpdate: () => {
            W.get(e)?.editor === g && bt();
          },
          onUpdate: () => {
            W.get(e)?.editor === g && bt();
          },
          onBlur: () => {
            et === e && (et = null), q?.stopCapturing();
          }
        });
      } finally {
        Ve = !1;
      }
    }
    const E = Dr(o, f, {
      current: () => !B && W.get(e)?.node === o,
      text: () => !!g,
      select: (S) => Re(e, S, !1, !0),
      focus: () => {
        l.tabIndex = -1, l.focus({ preventScroll: !0 });
      },
      move: (S) => _t(S, e, "move")
    });
    o.addEventListener("dblclick", (S) => {
      n.get("kind") === "image" && !S.target.closest(".rotation-handle") && (S.preventDefault(), S.stopPropagation(), Re(e), lo());
    }), o.addEventListener("focus", () => {
      Re(e, !1, O.has(e)), g && !g.state.selection.empty && g.commands.setTextSelection(g.state.selection.from);
      const S = document.getSelection();
      S?.anchorNode && l.contains(S.anchorNode) && S.removeAllRanges();
    }), f.addEventListener("pointerdown", (S) => _t(S, e, "resize")), W.set(e, { node: o, editor: g, box: n, content: d, disposePointer: E }), wn(e), Q === e && o.classList.add("selected");
  }
  function yn() {
    const e = new Map(m);
    for (const [o, d] of ee.entries())
      if (o.startsWith("saved-theme:"))
        try {
          const f = un(d);
          e.set(f.id, f);
        } catch (f) {
          console.error("Invalid saved theme:", f), re("A saved theme could not be read. Other themes are still available.", "error");
        }
    const n = le();
    return e.set(n.id, n), e;
  }
  function Un(e) {
    const n = yn().get(e);
    !n || B || (q?.stopCapturing(), ee.set("theme", structuredClone(n)), q?.stopCapturing(), re("Theme applied: " + n.label));
  }
  a("theme").addEventListener("change", (e) => Un(e.target.value));
  function Vo() {
    const e = le(), n = a("theme");
    n.replaceChildren();
    for (const d of yn().values()) {
      const f = document.createElement("option");
      f.value = d.id, f.textContent = d.label, n.append(f);
    }
    n.value = e.id;
    const o = a("theme-preview");
    if (o) {
      o.replaceChildren();
      for (const d of [e.background, e.textColour, e.fillColour, e.borderColour]) {
        const f = document.createElement("span");
        f.style.backgroundColor = d, o.append(f);
      }
    }
  }
  function Wn(e) {
    if (e.get("kind") !== "image" || e.get("imageFit") !== "cover") return;
    const n = W.get([...N.keys()].find((d) => N.get(d) === e))?.content.querySelector("img"), o = Ze(e, n);
    e.set("cropImageWidth", o.width), e.set("cropImageHeight", o.height);
  }
  function Xn(e) {
    const { fillColour: n, borderColour: o, ...d } = e.defaults;
    return { kind: "shape", shapeType: e.id, shapeDefinition: structuredClone(e), ...d };
  }
  function wn(e) {
    const n = W.get(e);
    if (!n) return;
    const { node: o, box: d } = n;
    if (o.style.left = `${100 * Number(d.get("x") || 0) / v}%`, o.style.top = `${100 * Number(d.get("y") || 0) / x}%`, o.style.width = `${100 * Number(d.get("width") || 0) / v}%`, o.style.height = `${100 * Number(d.get("height") || 0) / x}%`, o.style.transform = `rotate(${Number(d.get("rotation") || 0)}deg)`, o.querySelector(".rotation-handle")?.setAttribute("aria-valuenow", String(Number(d.get("rotation")) || 0)), o.classList.toggle("locked", d.get("locked") === !0), o.title = d.get("locked") === !0 ? "Locked object: select it and click Unlock to move, resize or delete." : "", o.style.zIndex = String(R().indexOf(e)), d.get("kind") === "shape") qe(n.content.querySelector("svg"), d);
    else if (!n.editor) {
      const f = n.content.querySelector("img"), g = Qe(d.get("source"));
      f.getAttribute("src") !== g && (f.src = g), f.alt = typeof d.get("alt") == "string" ? d.get("alt") : "", xe(f, d, !0);
    }
    if (n.editor) {
      const f = he(d);
      o.style.setProperty("--slide-font-size", f.size / 12.8 + "cqw"), o.style.fontFamily = Ct[f.family], o.style.color = f.colour, o.style.textAlign = f.align;
      const g = Ee(d);
      n.content.style.backgroundColor = g.fill ? g.fillColour : "transparent", n.content.style.border = g.border ? g.width / 12.8 + "cqw solid " + g.borderColour : "none";
    }
  }
  function Ot() {
    const e = J.get(D), n = typeof e == "string" ? e : "";
    a("speaker-notes").value !== n && (a("speaker-notes").value = n);
  }
  a("speaker-notes").addEventListener("input", (e) => {
    B || J.set(D, e.target.value);
  }), a("slide-background").addEventListener("change", (e) => {
    if (B) return;
    const n = e.target.value;
    /^#[0-9a-f]{6}$/i.test(n) && V.set(D, n);
  });
  function xn(e) {
    const n = Te.get(e), o = N.get(e);
    if (n !== void 0 && (we.add(n), De.get(n)?.delete(e), De.get(n)?.size || De.delete(n), Te.delete(e)), o instanceof s.Map) {
      const d = o.get("slide") || "first";
      Te.set(e, d), Fe.set(o, e), De.has(d) || De.set(d, /* @__PURE__ */ new Set()), De.get(d).add(e), we.add(d);
    }
  }
  function Go() {
    Te.clear(), De.clear(), we.clear(), Fe = /* @__PURE__ */ new WeakMap(), de = /* @__PURE__ */ new WeakMap(), N.forEach((e, n) => xn(n)), fe = !0;
  }
  function Vt(e) {
    for (const n of e.changed.get(N) || []) n !== null && xn(n);
    for (const [n, o] of e.changed)
      if (n === ee) fe = !0;
      else if (n === V) for (const d of o) we.add(d);
      else if (Fe.has(n)) xn(Fe.get(n));
      else {
        let d = n;
        for (; d.parent; ) d = d.parent;
        if (!(d instanceof s.XmlFragment)) continue;
        if (!de.has(d))
          for (const [g, E] of y.share) g.startsWith("slide-text-") && de.set(E, g.slice(11));
        const f = Te.get(de.get(d));
        f !== void 0 && we.add(f);
      }
  }
  function $n() {
    return { activeId: D, selectedIds: [...Y], anchorId: Me };
  }
  function Gt(e = be()) {
    const n = To(e, $n(), { reset: Z !== D });
    D = n.activeId, Y = new Set(n.selectedIds), Me = n.anchorId, Z = D;
  }
  function Jt() {
    return Gt(), be().filter((e) => Y.has(e));
  }
  function Lt(e, n = e[0], o = n) {
    Y = new Set(e), D = n, Z = n, Me = o, Q = null, O.clear();
  }
  function Mt() {
    if (L?.mode === "outline") {
      L.focus(D);
      return;
    }
    a("slide-list").querySelector(`[data-slide-id="${D}"]`)?.focus({ preventScroll: !0 });
  }
  function Yt(e, n = {}) {
    const o = be();
    if (B || !o.includes(e)) return;
    Ae(), Gt(o);
    const d = pr(o, $n(), e, {
      range: !!n.shiftKey,
      additive: !!(n.ctrlKey || n.metaKey),
      toggle: !!(n.ctrlKey || n.metaKey)
    });
    Lt(d.selectedIds, d.activeId, d.anchorId), Ce(), Mt();
  }
  function Kn() {
    const e = a("object-list");
    if (!e) return;
    const n = R().reverse();
    for (const [o, d] of Pe)
      n.includes(o) || (d.remove(), Pe.delete(o));
    n.forEach((o, d) => {
      const f = N.get(o), g = f.get("kind") === "image", E = f.get("kind") === "shape", S = g ? f.get("alt") : W.get(o)?.editor?.getText(), M = (typeof S == "string" ? S : "").replace(/\s+/g, " ").trim().slice(0, 60), F = E ? "Shape: " + Le(f).label : (g ? "Image: " : "Text: ") + (M || (g ? "Untitled image" : "Empty text box"));
      let I = Pe.get(o);
      I || (I = document.createElement("button"), I.className = "btn-small btn-interior", I.dataset.objectId = o, I.addEventListener("click", (H) => {
        B || (Ae(), Re(o, H.shiftKey, !1, !0), l.tabIndex = -1, l.focus({ preventScroll: !0 }));
      }), Pe.set(o, I)), I.textContent = F + (f.get("groupId") ? " (Grouped)" : "") + (f.get("locked") === !0 ? " (Locked)" : ""), I.title = "Select " + F + ". Shift-click to add or remove from selection.", I.setAttribute("aria-pressed", String(O.has(o))), e.children[d] !== I && e.insertBefore(I, e.children[d] || null);
    });
  }
  function vn() {
    for (const e of l.querySelectorAll(".slide-drop-before, .slide-drop-after, .slide-dragging")) e.classList.remove("slide-drop-before", "slide-drop-after", "slide-dragging");
  }
  function kn() {
    vn(), Pt = null, Ft = [], gn = null;
  }
  const ft = l.querySelector(".rail");
  ft.addEventListener("dragstart", (e) => {
    const n = e.target.closest("[data-slide-id]");
    if (!n || B || be().length < 2 || !e.dataTransfer) {
      e.preventDefault();
      return;
    }
    Ae();
    const o = n.dataset.slideId;
    Gt(), Y.has(o) || Lt([o]), Pt = o, Ft = Jt(), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", "CList slide");
    for (const d of a("slide-list").querySelectorAll("[data-slide-id]")) Ft.includes(d.dataset.slideId) && d.classList.add("slide-dragging");
  }), ft.addEventListener("dragover", (e) => {
    if (!Pt || B) return;
    e.preventDefault(), e.dataTransfer.dropEffect = "move", vn();
    const n = [...a("slide-list").querySelectorAll(":scope > [data-slide-id]")], o = n[qr(n.map((g) => g.getBoundingClientRect()), e.clientX, e.clientY, L?.mode === "sorter")];
    gn = o?.dataset.slideId || null, (o || n.at(-1))?.classList.add(o ? "slide-drop-before" : "slide-drop-after");
    for (const g of n) Ft.includes(g.dataset.slideId) && g.classList.add("slide-dragging");
    const f = ft.getBoundingClientRect();
    e.clientY < f.top + 35 ? ft.scrollTop -= 18 : e.clientY > f.bottom - 35 && (ft.scrollTop += 18);
  }), ft.addEventListener("dragleave", (e) => {
    ft.contains(e.relatedTarget) || vn();
  }), ft.addEventListener("dragend", () => {
    kn(), Ce();
  }), ft.addEventListener("drop", (e) => {
    if (!Pt || B) return;
    e.preventDefault();
    const n = [...Ft], o = gn;
    kn();
    const d = be(), f = ri(d, n, o);
    f.every((g, E) => g === d[E]) || (Q = null, O.clear(), q?.stopCapturing(), y.transact(() => f.forEach((g, E) => $.set(g, E))), q?.stopCapturing(), Mt(), bn(n.length === 1 ? "Slide moved to position " + (f.indexOf(n[0]) + 1) : n.length + " slides moved"));
  }), ft.addEventListener("keydown", (e) => {
    if (B || e.isComposing) return;
    const n = be(), o = n.indexOf(D);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a")
      e.preventDefault(), e.stopPropagation(), Lt(n, D, Me), Ce(), Mt();
    else if (e.key === "Escape")
      e.preventDefault(), e.stopPropagation(), Yt(D);
    else if (e.key === "Delete" || e.key === "Backspace")
      e.preventDefault(), e.stopPropagation(), a("delete-slide").disabled || a("delete-slide").click();
    else if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault(), e.stopPropagation();
      const d = e.key === "ArrowUp" ? -1 : 1;
      e.altKey ? Zo(d) : n[o + d] && Yt(n[o + d], e);
    }
  });
  function Nt() {
    Nn(), Kn();
    const e = be(), n = JSON.stringify(e);
    Pt && n !== me && kn(), me = n, Gt(e);
    const o = a("slide-list"), d = new Set(e);
    for (const [S, M] of ue) d.has(S) || (M.button.remove(), ue.delete(S), we.delete(S));
    let f = o.firstElementChild;
    e.forEach((S, M) => {
      let F = ue.get(S);
      if (!F) {
        const Ye = document.createElement("button"), He = document.createElement("div"), ht = document.createElement("div"), Ge = document.createElement("span");
        Ye.className = "clist-action-btn btn-small", Ye.dataset.slideId = S, ht.className = "mini-slide", Ge.className = "slide-number", He.append(Ge, ht), Ye.append(He), Ye.addEventListener("click", (Be) => Yt(S, Be)), F = { button: Ye, thumb: He, preview: ht, label: Ge }, ue.set(S, F), we.add(S);
      }
      const { button: I, thumb: H, preview: _, label: pe } = F, Ie = "Slide " + (M + 1) + ". Ctrl/Cmd-click to toggle; Shift-click for a range. Drag to move selected slides.";
      I.title !== Ie && (I.title = Ie);
      const ce = e.length > 1 && !B;
      I.draggable !== ce && (I.draggable = ce);
      const Xe = String(Y.has(S));
      I.getAttribute("aria-pressed") !== Xe && I.setAttribute("aria-pressed", Xe), S === D ? I.hasAttribute("aria-current") || I.setAttribute("aria-current", "true") : I.hasAttribute("aria-current") && I.removeAttribute("aria-current");
      const We = "slide-thumb" + (Y.has(S) ? " selected" : "") + (S === D ? " active-slide" : "");
      H.className !== We && (H.className = We), (fe || we.has(S)) && (_.style.backgroundColor = ze(S), _.replaceChildren(), [...De.get(S) || []].sort((He, ht) => je(N.get(He)) - je(N.get(ht)) || He.localeCompare(ht)).forEach((He, ht) => {
        const Ge = N.get(He), Be = document.createElement("div");
        if (Be.className = "mini-object", Be.style.zIndex = String(ht), Be.style.transform = `rotate(${Number(Ge.get("rotation")) || 0}deg)`, Be.style.left = 100 * Ge.get("x") / v + "%", Be.style.top = 100 * Ge.get("y") / x + "%", Be.style.width = 100 * Ge.get("width") / v + "%", Be.style.height = 100 * Ge.get("height") / x + "%", Ge.get("kind") === "shape") {
          const nt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          qe(nt, Ge), Be.append(nt);
        } else if (Ge.get("kind") === "image") {
          const nt = document.createElement("img");
          nt.src = Qe(Ge.get("source")), nt.alt = "", nt.draggable = !1, xe(nt, Ge), Be.append(nt);
        } else {
          const nt = he(Ge);
          Be.style.color = nt.colour, Be.style.fontFamily = Ct[nt.family], Be.style.background = "transparent", Be.textContent = y.getXmlFragment("slide-text-" + He).toString().replace(/<[^>]*>/g, " ");
        }
        _.append(Be);
      })), pe.textContent !== String(M + 1) && (pe.textContent = String(M + 1)), f === I ? f = f.nextElementSibling : o.insertBefore(I, f);
    }), we.clear(), fe = !1;
    const g = e.indexOf(D), E = Y.size;
    a("slide-label").textContent = "Slide " + (g + 1) + " of " + e.length + (E > 1 ? " · " + E + " selected" : ""), a("duplicate-slide").disabled = B, a("duplicate-slide").title = E > 1 ? "Duplicate " + E + " selected slides" : "Duplicate the selected slide", a("delete-slide").disabled = B || E >= e.length, a("delete-slide").title = E >= e.length ? "At least one slide must remain" : E > 1 ? "Delete " + E + " selected slides" : "Delete selected slide", a("presentation-position").textContent = g + 1 + " / " + e.length, a("previous-slide").disabled = g <= 0, a("next-slide").disabled = g >= e.length - 1, L?.refresh();
  }
  function Ce() {
    Vo();
    const e = be();
    e.includes(D) || (Ae(), Q = null, O.clear(), D = e[0]), Ot(), A.style.backgroundColor = ze(D), a("slide-background").value = ze(D);
    for (const [n, o] of W)
      (!N.has(n) || (N.get(n).get("slide") || "first") !== D) && (o.disposePointer?.(), o.editor?.destroy(), o.node.remove(), W.delete(n), O.delete(n), Q === n && (Q = [...O].at(-1) || null));
    N.forEach((n, o) => {
      !(n instanceof s.Map) || (n.get("slide") || "first") !== D || (W.has(o) ? (W.get(o).box = n, wn(o)) : Ko(o, n));
    }), Re(Q, !1, !0), Nt();
  }
  function Sn(e) {
    if (!W.has(e)) return [];
    const n = N.get(e)?.get("groupId");
    return typeof n == "string" && n ? R().filter((o) => N.get(o).get("groupId") === n) : [e];
  }
  function Vn(e = !1) {
    if (B || it() || !O.size || !e && O.size < 2) return;
    Ae();
    const n = "group-" + crypto.randomUUID();
    q?.stopCapturing(), y.transact(() => {
      for (const o of O)
        e ? N.get(o).delete("groupId") : N.get(o).set("groupId", n);
    }), q?.stopCapturing(), re(e ? "Selected objects ungrouped." : "Selected objects grouped.");
  }
  a("group-objects").addEventListener("click", () => Vn()), a("ungroup-objects").addEventListener("click", () => Vn(!0));
  function En(e, n) {
    const o = { ...e };
    return typeof o.groupId == "string" && o.groupId && (n.has(o.groupId) || n.set(o.groupId, "group-" + crypto.randomUUID()), o.groupId = n.get(o.groupId)), o;
  }
  function Jo(e = !1) {
    if (hn || B) return;
    const n = [...O].sort().map((E) => E + ":" + (N.get(E)?.get("kind") || "text")).join("|");
    if (!e && n === Bn) return;
    Bn = n;
    const o = N.get(Q), d = O.size > 1 ? "arrange" : o ? o.get("kind") === "image" ? "images" : o.get("kind") === "shape" ? "appearance" : "text" : "slide", f = l.querySelector(".inspector"), g = f.querySelector('[data-panel="' + d + '"]');
    for (const E of f.querySelectorAll(":scope > .control-section")) E.open = E === g;
    g && (f.scrollTop += g.getBoundingClientRect().top - f.getBoundingClientRect().top - f.clientTop);
  }
  function Re(e, n = !1, o = !1, d = !1) {
    for (const ce of O) W.has(ce) || O.delete(ce);
    if (n && e && W.has(e)) {
      const ce = Sn(e), Xe = ce.every((We) => O.has(We));
      for (const We of ce)
        Xe ? O.delete(We) : O.add(We);
    } else if (!o) {
      O.clear();
      for (const ce of Sn(e)) O.add(ce);
    }
    if (o) for (const ce of [...O]) for (const Xe of Sn(ce)) O.add(Xe);
    Q = O.has(e) ? e : [...O].at(-1) || null;
    for (const [ce, Xe] of W) Xe.node.classList.toggle("selected", O.has(ce));
    oe && !oe.current() && oe.destroy();
    const f = O.size > 1, g = it();
    l.classList.toggle("multi-selection", f);
    const E = [...O].map((ce) => N.get(ce)?.get("groupId")), S = E.length > 1 && !!E[0] && E.every((ce) => ce === E[0]);
    a("group-objects").disabled = g || !f || S, a("ungroup-objects").disabled = g || !E.some(Boolean), a("lock-objects").disabled = !O.size || [...O].every((ce) => N.get(ce)?.get("locked") === !0), a("unlock-objects").disabled = !g, a("distribute-horizontal").disabled = a("distribute-vertical").disabled = g || O.size < 3;
    for (const ce of ["left", "center", "right", "top", "middle", "bottom"]) a("align-" + ce).disabled = g || !f;
    const M = Q ? N.get(Q) : null;
    te?.update(M?.get("kind") === "image" && !f, !g && !B), a("selection-details") && (a("selection-details").textContent = f ? O.size + " objects selected. Drag an object or use arrow keys to move together." : M ? `${Q}
Position: ${Math.round(M.get("x"))}, ${Math.round(M.get("y"))}
Size: ${Math.round(M.get("width"))} × ${Math.round(M.get("height"))}` : "Select an object"), a("keep-aspect-ratio").disabled = g || f || M?.get("kind") !== "image", a("keep-aspect-ratio").checked = M?.get("kind") === "image" && M.get("keepAspectRatio") !== !1;
    const F = M ? $e(M) : { fit: "contain" }, I = g || f || M?.get("kind") !== "image";
    a("image-description").disabled = I;
    const H = !f && M?.get("kind") === "image" && typeof M.get("alt") == "string" ? M.get("alt") : "";
    a("image-description").value !== H && (a("image-description").value = H), a("replace-image").disabled = I, a("crop-image").disabled = I, a("image-fit").disabled = I, a("image-fit").value = F.fit, a("cut-objects").disabled = !O.size || g, a("copy-objects").disabled = !O.size, co(), a("paste-objects").disabled = !Ne?.items.length, a("duplicate").disabled = !Q || f, a("delete").disabled = g || !Q;
    const _ = R(), pe = _.indexOf(Q);
    a("bring-forward").disabled = g || f || pe < 0 || pe === _.length - 1, a("send-backward").disabled = g || f || pe <= 0, a("bold").disabled = f || !W.get(Q)?.editor, a("italic").disabled = f || !W.get(Q)?.editor, a("edit-link").disabled = f || !W.get(Q)?.editor, a("remove-link").disabled = f || !W.get(Q)?.editor, ut && Q !== ut && ao(), a("bullet-list").disabled = f || !W.get(Q)?.editor, a("ordered-list").disabled = f || !W.get(Q)?.editor;
    for (const ce of ["font-family", "font-size", "text-colour", "text-align"]) a(ce) && (a(ce).disabled = f || !W.get(Q)?.editor);
    const Ie = M && !f && (!!W.get(Q)?.editor || M.get("kind") === "shape");
    for (const ce of ["fill-enabled", "fill-colour", "border-enabled", "border-colour", "border-width"]) a(ce).disabled = !Ie;
    if (Ie) {
      const ce = Ee(M);
      a("fill-enabled").checked = ce.fill, a("fill-colour").value = ce.fillColour, a("fill-colour").disabled = !ce.fill, a("border-enabled").checked = ce.border, a("border-colour").value = ce.borderColour, a("border-width").value = String(ce.width), a("border-colour").disabled = a("border-width").disabled = !ce.border;
    }
    if (M && !f && W.get(Q)?.editor) {
      const ce = he(M);
      a("font-family").value = ce.family, a("font-size").value = String(Math.round(ce.size)), a("text-colour").value = ce.colour, a("text-align") && (a("text-align").value = ce.align);
    }
    Kn(), Jo(d), fn?.schedule(), bt();
  }
  function bt() {
    const e = O.size === 1 ? W.get(Q) : null;
    z?.update(O.size === 0 && !B), U?.update(B ? [] : [...O].map((g) => N.get(g)).filter(Boolean), !!e && e.box.get("kind") !== "image");
    const n = e?.editor, o = !!n && !n.isDestroyed && !B, d = e ? he(e.box) : {}, f = o ? n.getAttributes("slideTextStyle") : {};
    se?.update(o, { family: f.fontFamily || d.family, size: f.fontSize || d.size, colour: f.textColour || d.colour, highlight: f.highlightColour }, !!n && n.isEditable && e.box.get("locked") !== !0);
  }
  function _t(e, n, o) {
    if (B || e.button !== 0) return;
    if (e.preventDefault(), e.stopPropagation(), q?.stopCapturing(), q && (q.captureTimeout = 1 / 0), Re(n, !1, o === "move" && O.has(n), !0), it()) {
      Ae(), re("Unlock selected objects before moving or resizing.", "error");
      return;
    }
    W.get(n)?.node.focus({ preventScroll: !0 });
    const d = N.get(n);
    if (!d) return;
    (o === "resize" || o.startsWith("edge-")) && Wn(d);
    const f = v / A.getBoundingClientRect().width, g = [...O].map((S) => ({ id: S, ...N.get(S).toJSON() })), E = Zt(g);
    ge = {
      imageMode: te?.mode || "resize",
      imageCrop: Ze(d),
      rotation: Number(d.get("rotation")) || 0,
      members: g,
      id: n,
      action: o,
      startX: e.clientX,
      startY: e.clientY,
      scale: f,
      original: o === "move" ? E : {
        x: d.get("x"),
        y: d.get("y"),
        width: d.get("width"),
        height: d.get("height")
      }
    }, ge.target = e.currentTarget, ge.pointerId = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId), e.currentTarget.addEventListener("pointermove", _n), e.currentTarget.addEventListener("pointerup", Ae, { once: !0 }), e.currentTarget.addEventListener("pointercancel", Ae, { once: !0 });
  }
  function Zt(e) {
    const n = Math.min(...e.map((d) => d.x)), o = Math.min(...e.map((d) => d.y));
    return { x: n, y: o, width: Math.max(...e.map((d) => d.x + d.width)) - n, height: Math.max(...e.map((d) => d.y + d.height)) - o };
  }
  function it() {
    return [...O].some((e) => N.get(e)?.get("locked") === !0);
  }
  function Gn(e) {
    B || !O.size || (Ae(), y.transact(() => {
      for (const n of O) N.get(n)?.set("locked", e);
    }), re(e ? "Selected objects locked." : "Selected objects unlocked."));
  }
  a("lock-objects").addEventListener("click", () => Gn(!0)), a("unlock-objects").addEventListener("click", () => Gn(!1));
  function Qt(e) {
    const n = (Number(e.rotation) || 0) * Math.PI / 180, o = Math.abs(e.width * Math.cos(n)) + Math.abs(e.height * Math.sin(n)), d = Math.abs(e.width * Math.sin(n)) + Math.abs(e.height * Math.cos(n));
    return { x: e.x + (e.width - o) / 2, y: e.y + (e.height - d) / 2, width: o, height: d };
  }
  function Yo(e) {
    if (B || it() || O.size < 2) return;
    Ae();
    const n = [...O].map((d) => ({ id: d, ...N.get(d).toJSON() })), o = Zt(n.map(Qt));
    q?.stopCapturing(), y.transact(() => {
      for (const d of n) {
        const f = N.get(d.id), g = Qt(d);
        let E = 0, S = 0;
        e === "left" && (E = o.x - g.x), e === "center" && (E = o.x + o.width / 2 - g.x - g.width / 2), e === "right" && (E = o.x + o.width - g.x - g.width), e === "top" && (S = o.y - g.y), e === "middle" && (S = o.y + o.height / 2 - g.y - g.height / 2), e === "bottom" && (S = o.y + o.height - g.y - g.height), ["left", "center", "right"].includes(e) ? f.set("x", d.x + E) : f.set("y", d.y + S);
      }
    }, "geometry"), q?.stopCapturing();
  }
  for (const e of ["left", "center", "right", "top", "middle", "bottom"])
    a("align-" + e).addEventListener("click", () => Yo(e));
  function Jn(e) {
    if (B || it() || O.size < 3) return;
    Ae();
    const n = e ? "y" : "x", o = e ? "height" : "width", d = [...O].map((I) => {
      const H = N.get(I).toJSON();
      return { id: I, box: H, bounds: Qt(H) };
    }).sort((I, H) => I.bounds[n] - H.bounds[n] || I.id.localeCompare(H.id)), f = d[0], g = d[d.length - 1], E = f.bounds[n], S = g.bounds[n] + g.bounds[o], M = d.reduce((I, H) => I + H.bounds[o], 0), F = (S - E - M) / (d.length - 1);
    if (F < -1e-6) {
      const H = "Not enough room " + (e ? "vertically" : "horizontally") + ": the objects need " + Math.ceil(M) + " px, but their outer edges span only " + Math.floor(S - E) + " px. Move the outermost objects farther apart or make the objects smaller.";
      a("distribution-status").textContent = H, re(H, "error");
      return;
    }
    q?.stopCapturing(), y.transact(() => {
      let I = E + f.bounds[o] + Math.max(0, F);
      for (let H = 1; H < d.length - 1; H++) {
        const _ = d[H];
        N.get(_.id).set(n, _.box[n] + I - _.bounds[n]), I += _.bounds[o] + Math.max(0, F);
      }
    }, "geometry"), q?.stopCapturing(), a("distribution-status").textContent = "Distributed " + d.length + " objects " + (e ? "vertically" : "horizontally") + " with " + Math.round(Math.max(0, F)) + " px gaps.";
  }
  a("distribute-horizontal").addEventListener("click", () => Jn(!1)), a("distribute-vertical").addEventListener("click", () => Jn(!0));
  function Cn() {
    if (B) return;
    if (it()) {
      re("Unlock selected objects before deleting.", "error");
      return;
    }
    const e = [...O];
    y.transact(() => e.forEach((n) => N.delete(n)));
  }
  function Yn(e, n, o, d, f) {
    let g = { position: e, guide: null }, E = d + 1e-6;
    for (const S of o)
      for (const M of [0, n / 2, n]) {
        const F = S - M, I = Math.abs(F - e);
        F >= 0 && F <= f - n && I < E && (E = I, g = { position: F, guide: S });
      }
    return g;
  }
  function _o(e, n, o, d, f, g) {
    const E = [0, v / 2, v], S = [0, x / 2, x];
    for (const M of R()) {
      if (M === e || O.has(M)) continue;
      const F = N.get(M), I = Number(F.get("x")), H = Number(F.get("y")), _ = Number(F.get("width")), pe = Number(F.get("height"));
      [I, H, _, pe].every(Number.isFinite) && (E.push(I, I + _ / 2, I + _), S.push(H, H + pe / 2, H + pe));
    }
    return { x: Yn(n, d, E, g, v), y: Yn(o, f, S, g, x) };
  }
  function _n(e) {
    if (!ge) return;
    if (it()) {
      Ae(), re("Movement stopped because an object was locked.", "error");
      return;
    }
    const { id: n, action: o, startX: d, startY: f, scale: g, original: E } = ge, S = N.get(n);
    if (!S) return;
    const M = (e.clientX - d) * g, F = (e.clientY - f) * g;
    y.transact(() => {
      if (o.startsWith("edge-")) {
        const I = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: v, height: x }, H = zr(E, o.slice(5), M, F, ge.rotation, {
          minWidth: W.get(n)?.editor ? 100 : 1,
          minHeight: W.get(n)?.editor ? 55 : 1,
          maxWidth: Math.max(E.width, I.width),
          maxHeight: Math.max(E.height, I.height)
        });
        for (const [_, pe] of Object.entries(H)) S.set(_, pe);
      } else if (o === "rotate")
        S.set("rotation", Ao(ge.rotation, e.clientX - d));
      else if (o === "move") {
        let I = Math.max(0, Math.min(v - E.width, E.x + M)), H = Math.max(0, Math.min(x - E.height, E.y + F));
        if (C.hidden = T.hidden = !0, !e.altKey) {
          const _ = _o(n, I, H, E.width, E.height, 6 * g);
          I = _.x.position, H = _.y.position, _.x.guide !== null && (C.hidden = !1, C.style.left = 100 * _.x.guide / v + "%"), _.y.guide !== null && (T.hidden = !1, T.style.top = 100 * _.y.guide / x + "%");
        }
        for (const _ of ge.members) {
          const pe = N.get(_.id);
          pe && (pe.set("x", Math.round(_.x + I - E.x)), pe.set("y", Math.round(_.y + H - E.y)));
        }
      } else if (S.get("kind") === "image" && (ge.imageMode === "resize" || S.get("keepAspectRatio") !== !1)) {
        const I = ge.imageMode === "resize" ? E.width / E.height : j(S), H = Math.abs(M / E.width) >= Math.abs(F / E.height) ? E.width + M : (E.height + F) * I, _ = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: v, height: x }, pe = nr(H, I, Math.min(v - E.x, _.width), Math.min(x - E.y, _.height));
        S.set("width", pe.width), S.set("height", pe.height);
      } else {
        const I = W.get(n)?.editor ? 100 : 1, H = W.get(n)?.editor ? 55 : 1, _ = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: v, height: x };
        S.set("width", Math.max(I, Math.min(v - E.x, _.width, E.width + M))), S.set("height", Math.max(H, Math.min(x - E.y, _.height, E.height + F)));
      }
      if (S.get("kind") === "image" && (o === "resize" || o.startsWith("edge-"))) {
        const I = { width: S.get("width"), height: S.get("height") };
        for (const [H, _] of Object.entries(Ir(E, I, ge.imageMode, ge.imageCrop))) S.set(H, _);
      }
    }, "geometry");
  }
  function Ae(e) {
    $t?.cancel(), C.hidden = T.hidden = !0;
    const n = ge?.target || e?.currentTarget;
    n?.removeEventListener("pointermove", _n), n?.removeEventListener("pointerup", Ae), n?.removeEventListener("pointercancel", Ae), ge && n?.hasPointerCapture(ge.pointerId) && n.releasePointerCapture(ge.pointerId), ge = null, q && (q.captureTimeout = 500, q.stopCapturing());
  }
  y.on("beforeObserverCalls", Vt), N.observeDeep(Ce), $.observe(Ce), ee.observe(Ce), V.observe(Ce), ne.observe(qt), J.observe(Ot), y.on("update", Nt), y.on("update", Rt), a("add-slide").addEventListener("click", () => {
    if (!B) {
      Ae();
      try {
        if (k.has(a("slide-layout").value)) {
          rr(k.get(a("slide-layout").value));
          return;
        }
        const e = be(), n = "slide-" + crypto.randomUUID(), o = p.get(a("slide-layout").value) || p.values().next().value, d = o.objects.map((g) => ({ ...g, id: at() })), f = /* @__PURE__ */ new Map();
        D = n, Q = null, O.clear(), q?.stopCapturing(), y.transact(() => {
          $.size || $.set("first", 0), $.set(n, Math.max(...e.map((g) => $.get(g) || 0)) + 1), o.background !== void 0 && V.set(n, o.background), o.notes !== void 0 && J.set(n, o.notes);
          for (const g of d) {
            const { id: E, text: S, shapeId: M, group: F, ...I } = g, _ = { ...g.kind === "shape" ? Xn(w.get(M)) : {}, rotation: 0, ...I, slide: n, layer: Math.max(-1, ...R().map((pe) => je(N.get(pe)))) + 1 };
            F && (f.has(F) || f.set(F, "group-" + crypto.randomUUID()), _.groupId = f.get(F)), g.kind === "image" && (_.aspectRatio = g.width / g.height), N.set(E, new s.Map(Object.entries(_)));
          }
        });
        for (const g of d) {
          if (g.kind !== "text") continue;
          const E = g.text.split(`
`).map((S) => ({ type: "paragraph", content: S ? [{ type: "text", text: S }] : [] }));
          W.get(g.id).editor.commands.setContent({ type: "doc", content: E });
        }
        q?.stopCapturing(), Ce();
      } catch (e) {
        console.error("Slides layout failed:", e), re("Could not create slide: " + e.message, "error");
      }
    }
  }), a("duplicate-slide").addEventListener("click", () => {
    if (!B) {
      Ae();
      try {
        const e = Jt(), n = be(), o = e.map((f) => {
          const g = "slide-" + crypto.randomUUID(), E = /* @__PURE__ */ new Map(), S = R(f).map((M) => {
            const F = new s.Map(Object.entries(En(N.get(M).toJSON(), E)));
            F.set("slide", g);
            const I = at(), H = y.getXmlFragment("slide-text-" + I), _ = y.getXmlFragment("slide-text-" + M).toArray().map((pe) => pe.clone());
            return q?.addToScope(H), { id: I, box: F, fragment: H, text: _ };
          });
          return { source: f, id: g, copies: S };
        }), d = o.map((f) => f.id);
        n.splice(n.indexOf(e.at(-1)) + 1, 0, ...d), Lt(d), q?.stopCapturing(), y.transact(() => {
          n.forEach((f, g) => $.set(f, g));
          for (const f of o) {
            V.has(f.source) && V.set(f.id, V.get(f.source)), typeof J.get(f.source) == "string" && J.set(f.id, J.get(f.source));
            for (const g of f.copies)
              N.set(g.id, g.box), g.text.length && g.fragment.insert(0, g.text);
          }
        }), q?.stopCapturing(), Ce(), bn(o.length === 1 ? "Slide duplicated" : o.length + " slides duplicated"), Mt();
      } catch (e) {
        console.error("Slides duplication failed:", e), re("Could not duplicate slide: " + e.message, "error");
      }
    }
  });
  function Zo(e) {
    if (B) return;
    Ae();
    const n = be(), o = oi(n, Jt(), e);
    o.every((d, f) => d === n[f]) || (q?.stopCapturing(), y.transact(() => o.forEach((d, f) => $.set(d, f))), q?.stopCapturing(), Mt());
  }
  a("delete-slide").addEventListener("click", () => {
    const e = Jt(), n = be();
    if (e.length >= n.length || B) return;
    const o = () => Qo(e);
    if (typeof window.buildDialogModal == "function") {
      const d = document.createElement("p");
      d.textContent = e.length === 1 ? "Delete slide " + (n.indexOf(e[0]) + 1) + "? Its objects and speaker notes will be removed." : "Delete " + e.length + " selected slides? Their objects and speaker notes will be removed.", window.buildDialogModal(e.length === 1 ? "Delete slide" : "Delete slides", d, [
        { label: "Cancel", secondary: !0, onClick: (f) => f() },
        { label: e.length === 1 ? "Delete slide" : "Delete slides", onClick: (f) => {
          f(), o();
        } }
      ]);
    } else {
      const d = document.createElement("dialog"), f = document.createElement("p");
      f.textContent = "Delete " + e.length + " selected slide(s)?", d.append(f);
      for (const [g, E, S] of [["Cancel", !0, () => {
      }], ["Delete slides", !1, o]]) {
        const M = document.createElement("button");
        M.className = E ? "btn-small btn-interior btn-secondary" : "btn-small btn-interior", M.textContent = g, M.addEventListener("click", () => {
          d.close(), d.remove(), S();
        }), d.append(M);
      }
      d.addEventListener("cancel", () => d.remove(), { once: !0 }), document.body.append(d), d.showModal();
    }
  });
  function Qo(e) {
    const n = be(), o = new Set(n.filter((E) => e.includes(E)));
    if (B || !o.size || o.size >= n.length) return;
    Ae();
    const d = n.filter((E) => !o.has(E)), f = d[Math.min(n.indexOf(D), d.length - 1)], g = [...N].filter(([, E]) => o.has(E.get("slide") || "first") && (!E.get("kind") || E.get("kind") === "text")).map(([E]) => y.getXmlFragment("slide-text-" + E));
    for (const E of g) q?.addToScope(E);
    Lt([f]), q?.stopCapturing(), y.transact(() => {
      N.forEach((E, S) => {
        o.has(E.get("slide") || "first") && N.delete(S);
      });
      for (const E of g) E.length && E.delete(0, E.length);
      $.size || n.forEach((E, S) => $.set(E, S));
      for (const E of o)
        $.delete(E), V.delete(E), J.delete(E);
    }), q?.stopCapturing(), Ce(), Mt();
  }
  a("save-layout").disabled = typeof r.onSaveLayout != "function", a("save-layout").addEventListener("click", () => r.onSaveLayout?.());
  async function An(e) {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(e.type)) throw new Error("Choose a PNG, JPEG, GIF, or WebP image.");
    const n = await new Promise((d, f) => {
      const g = new FileReader();
      g.onload = () => d(g.result), g.onerror = () => f(g.error || new Error("Could not read the image.")), g.onabort = () => f(new Error("Image reading was cancelled.")), g.readAsDataURL(e);
    });
    if (!Qe(n)) throw new Error("Unsupported image data.");
    const o = new Image();
    return o.src = n, await o.decode(), { source: n, image: o };
  }
  a("image-description").addEventListener("input", (e) => {
    const n = N.get(Q);
    B || O.size !== 1 || n?.get("kind") !== "image" || n.get("locked") === !0 || n.set("alt", e.target.value.slice(0, 2e3));
  }), a("replace-image").addEventListener("click", () => {
    const e = N.get(Q);
    B || O.size !== 1 || e?.get("kind") !== "image" || e.get("locked") === !0 || (lt = { document: y, id: Q }, a("replace-image-file").click());
  }), a("replace-image-file").addEventListener("change", async (e) => {
    const n = e.target.files[0], o = lt;
    if (lt = null, !(!n || !o))
      try {
        const { source: d, image: f } = await An(n), g = N.get(o.id);
        if (y !== o.document || g?.get("kind") !== "image") throw new Error("The original image is no longer available.");
        if (B || g.get("locked") === !0) throw new Error("Return to editing and unlock the image before replacing it.");
        q?.stopCapturing(), y.transact(() => {
          if (g.set("source", d), g.set("imageRatio", f.naturalWidth / f.naturalHeight), g.set("aspectRatio", g.get("width") / g.get("height")), g.delete("cropImageWidth"), g.delete("cropImageHeight"), g.get("imageFit") === "cover") {
            const E = Math.max(g.get("width"), g.get("height") * f.naturalWidth / f.naturalHeight);
            g.set("cropImageWidth", E), g.set("cropImageHeight", E * f.naturalHeight / f.naturalWidth);
          }
        }), q?.stopCapturing(), re("Image replaced.");
      } catch (d) {
        console.error("Slides image replacement failed:", d), re("Could not replace image: " + d.message, "error");
      } finally {
        e.target.value = "";
      }
  }), a("add-image").addEventListener("click", () => {
    try {
      K.image();
    } catch (e) {
      re("Could not open image picker: " + e.message, "error");
    }
  }), a("image-file").addEventListener("change", async (e) => {
    const n = e.target.files[0];
    if (!n) return;
    const o = y, d = D;
    try {
      const { source: f, image: g } = await An(n);
      if (y !== o || !be().includes(d)) throw new Error("The destination slide is no longer open.");
      if (B) throw new Error("Return to editing before adding an image.");
      D = d;
      const E = Math.min(1, 800 / g.naturalWidth, 500 / g.naturalHeight), S = Math.max(1, Math.round(g.naturalWidth * E)), M = Math.max(1, Math.round(g.naturalHeight * E)), F = at();
      xt(F, (v - S) / 2, (x - M) / 2, S, M, f, n.name), Re(F), re("Image added");
    } catch (f) {
      console.error("Slides image could not load:", f), re("Image could not load: " + f.message, "error");
    } finally {
      e.target.value = "";
    }
  });
  function Ln() {
    if (!(B || !O.size))
      try {
        const e = new s.Doc(), n = R().filter((d) => O.has(d)).map((d, f) => {
          const g = y.getXmlFragment("slide-text-" + d).toArray().map((E) => E.clone());
          return g.length && e.getXmlFragment("text-" + f).insert(0, g), { data: N.get(d).toJSON(), index: f };
        }), o = new Set(n.flatMap((d) => d.data.referenceUrls || []));
        for (const d of nn()) o.has(d.url) && e.getMap("clist_refs").set(d.url, JSON.stringify(d));
        return Ne?.document.destroy(), Ne = { document: e, items: n, sourceDocument: y, sourceSlide: D, pastes: 0, token: crypto.randomUUID() }, a("paste-objects").disabled = !1, re("Copied " + n.length + " object" + (n.length === 1 ? "." : "s.")), !0;
      } catch (e) {
        return console.error("Slides object copy failed:", e), re("Could not copy objects: " + e.message, "error"), !1;
      }
  }
  function Zn() {
    if (!(B || !Ne?.items.length)) {
      Ae();
      try {
        const e = Zt(Ne.items.map((M) => M.data)), n = Ne.cut && Ne.pastes === 0 ? 0 : Ne.sourceDocument === y && Ne.sourceSlide === D ? 28 * (Ne.pastes + 1) : 28 * Ne.pastes, o = Ue?.document === y && Ue.slide === D ? Ue : null, { x: d, y: f } = Lr(e, o, v, x, n), g = Math.max(-1, ...R().map((M) => je(N.get(M)))), E = /* @__PURE__ */ new Map(), S = Ne.items.map((M, F) => {
          const I = at(), H = new s.Map(Object.entries({ ...En(M.data, E), slide: D, x: M.data.x + d, y: M.data.y + f, layer: g + F + 1 })), _ = y.getXmlFragment("slide-text-" + I);
          q?.addToScope(_);
          const pe = Ne.document.getXmlFragment("text-" + M.index).toArray().map((Ie) => Ie.clone());
          return { id: I, box: H, fragment: _, text: pe };
        });
        q?.stopCapturing(), y.transact(() => {
          Ne.document.getMap("clist_refs").forEach((M) => {
            try {
              on([JSON.parse(M)]);
            } catch {
            }
          });
          for (const M of S)
            N.set(M.id, M.box), M.text.length && M.fragment.insert(0, M.text);
        }), q?.stopCapturing(), Ne.pastes++, O.clear();
        for (const M of S) O.add(M.id);
        Q = S[S.length - 1].id, Re(Q, !1, !0), l.tabIndex = -1, l.focus({ preventScroll: !0 }), re("Pasted " + S.length + " object" + (S.length === 1 ? "." : "s."));
      } catch (e) {
        console.error("Slides object paste failed:", e), re("Could not paste objects: " + e.message, "error");
      }
    }
  }
  function Qn(e = null) {
    if (!(B || !O.size)) {
      if (it()) {
        re("Unlock selected objects before cutting.", "error");
        return;
      }
      if (Ln())
        try {
          e && eo(e), Ne.cut = !0;
          const n = O.size;
          q?.stopCapturing(), Cn(), q?.stopCapturing(), l.tabIndex = -1, l.focus({ preventScroll: !0 }), re("Cut " + n + " object" + (n === 1 ? "." : "s."));
        } catch (n) {
          console.error("Slides object cut failed:", n), re("Could not cut objects: " + n.message, "error");
        }
    }
  }
  a("cut-objects").addEventListener("click", () => Qn()), a("copy-objects").addEventListener("click", Ln), a("paste-objects").addEventListener("click", Zn);
  function er(e) {
    return e.isContentEditable || !!e.closest?.('input, textarea, select, [contenteditable="true"]');
  }
  function eo(e) {
    e.clipboardData.setData("application/x-clist-slide-objects", Ne.token), e.clipboardData.setData("text/plain", Ne.items.map((n) => Ne.document.getXmlFragment("text-" + n.index).toString().replace(/<[^>]*>/g, " ") || n.data.alt || "Slide object").join(`
`)), e.preventDefault(), e.stopImmediatePropagation();
  }
  function to(e) {
    if (!(B || !O.size || !e.clipboardData || !l.getClientRects().length) && Co(l, e.target, document.activeElement, document) && Ln())
      try {
        eo(e);
      } catch (n) {
        console.error("Slides clipboard write failed:", n), re("Could not write objects to clipboard: " + n.message, "error");
      }
  }
  document.addEventListener("copy", to, !0);
  function no(e) {
    B || !O.size || !e.clipboardData || !l.getClientRects().length || Co(l, e.target, document.activeElement, document) && (e.preventDefault(), e.stopImmediatePropagation(), Qn(e));
  }
  document.addEventListener("cut", no, !0);
  function oo(e) {
    if (B || !e.clipboardData || !l.getClientRects().length) return;
    const n = l.contains(e.target), o = e.target === document.body || e.target === document.documentElement || e.target === document;
    if (!n && !(o && (l.contains(document.activeElement) || rt)) || !n && document.activeElement?.closest?.('input, textarea, select, [contenteditable="true"]') || e.target.closest?.("input, textarea, select")) return;
    const d = e.target.closest?.(".slide-object");
    if (er(e.target) && d && O.has(d.dataset.id) && et === d.dataset.id) return;
    const g = e.clipboardData.getData("application/x-clist-slide-objects");
    if (g && g === Ne?.token) {
      e.preventDefault(), e.stopImmediatePropagation(), Zn();
      return;
    }
    const E = e.clipboardData.getData("text/plain");
    if (E) {
      e.preventDefault(), e.stopImmediatePropagation();
      try {
        Ae(), q?.stopCapturing();
        const S = at(), M = E.replace(/\r\n?/g, `
`).split(`
`).map((pe) => ({
          type: "paragraph",
          content: pe ? [{ type: "text", text: pe }] : []
        })), F = M.reduce((pe, Ie) => pe + Math.max(1, Math.ceil((Ie.content[0]?.text.length || 0) / 45)), 0), I = 690, H = Math.min(500, Math.max(100, F * 42)), _ = Ue?.document === y && Ue.slide === D ? Ue : { x: 160, y: 160 };
        xt(S, Math.max(0, Math.min(v - I, _.x)), Math.max(0, Math.min(x - H, _.y)), I, H), W.get(S).editor.commands.setContent({ type: "doc", content: M }), q?.stopCapturing(), Re(S), W.get(S).editor.commands.focus("end"), re("Pasted text into a new text box.");
      } catch (S) {
        console.error("Slides text paste failed:", S), re("Could not paste text: " + S.message, "error");
      }
    }
  }
  document.addEventListener("paste", oo, !0);
  function ro(e) {
    const n = A.getBoundingClientRect();
    n.width <= 0 || n.height <= 0 || e.clientX < n.left || e.clientX > n.right || e.clientY < n.top || e.clientY > n.bottom || (Ue = { document: y, slide: D, x: Math.round((e.clientX - n.left) * v / n.width), y: Math.round((e.clientY - n.top) * x / n.height) });
  }
  l.addEventListener("pointermove", ro), fn = Wr(l, A, {
    views: () => [...W.values()],
    selected: () => [...O].map((e) => W.get(e)).filter(Boolean),
    presenting: () => B,
    size: (e) => he(e).size,
    error: (e) => re("Could not fit text: " + e.message, "error"),
    apply: (e) => {
      e.length && (q?.stopCapturing(), y.transact(() => {
        for (const { box: n, view: o, size: d, scale: f } of e) {
          n.set("fontSize", d);
          const g = o.editor, E = g.schema.marks.slideTextStyle, S = g.state.tr;
          g.state.doc.descendants((M, F) => {
            if (!M.isText) return;
            const I = M.marks.find((H) => H.type === E);
            I?.attrs.fontSize && S.addMark(F, F + M.nodeSize, E.create({ ...I.attrs, fontSize: Ho(I.attrs.fontSize, f) }));
          }), S.docChanged && g.view.dispatch(S);
        }
      }), q?.stopCapturing(), bt());
    }
  }), $t = Xr(l, A, {
    selected: () => [...O],
    slideId: () => D,
    objects: () => R().map((e) => ({ id: e, ...Qt(N.get(e).toJSON()) })),
    select: (e) => {
      O.clear();
      for (const n of e) W.has(n) && O.add(n);
      Re(e.at(-1) || null, !1, !0);
    }
  }), l.addEventListener("pointerdown", (e) => {
    const n = e.target;
    e.button !== 0 || B || !n.closest?.(".canvas-space") || n.closest(".slide-crop-stage, .slide-object, input, textarea, select, button, a") || (e.preventDefault(), rt = !0, ro(e), Ae(), n === A && $t.begin(e), e.shiftKey || Re(null), et = null, l.contains(document.activeElement) && document.activeElement.blur?.(), window.getSelection()?.removeAllRanges(), l.tabIndex = -1, l.focus({ preventScroll: !0 }));
  }, !0);
  function io(e) {
    if (B) return;
    const n = w.get(e);
    if (!n) {
      re("This shape is not available in the catalog.", "error");
      return;
    }
    const o = at(), { width: d, height: f } = n, g = new s.Map(Object.entries({ ...Xn(n), slide: D, x: Math.min(160, v - d), y: Math.min(180, x - f), width: d, height: f, rotation: 0, layer: Math.max(-1, ...R().map((E) => je(N.get(E)))) + 1 }));
    N.set(o, g), Re(o), W.get(o).node.focus({ preventScroll: !0 });
  }
  function at() {
    return `box-${crypto.randomUUID()}`;
  }
  a("add-text").addEventListener("click", () => {
    const e = at();
    xt(e, 160, 220, 430, 130), Re(e), W.get(e)?.editor.commands.focus();
  }), a("duplicate").addEventListener("click", () => {
    if (B || !Q) return;
    const e = Q, n = N.get(e), o = at(), d = new s.Map(Object.entries({ ...n.toJSON(), locked: !1, x: Math.min(v - n.get("width"), n.get("x") + 28), y: Math.min(x - n.get("height"), n.get("y") + 28), layer: Math.max(...R().map((E) => je(N.get(E)))) + 1 }));
    d.delete("groupId");
    const f = y.getXmlFragment("slide-text-" + o);
    q?.addToScope(f);
    const g = y.getXmlFragment("slide-text-" + e).toArray().map((E) => E.clone());
    y.transact(() => {
      N.set(o, d), g.length && f.insert(0, g);
    }), Re(o);
  }), a("delete").addEventListener("click", Cn);
  function Bt(e) {
    const n = W.get(Q), o = n?.editor;
    if (B || !o || O.size !== 1 || n.box.get("locked") === !0) return;
    const d = o.state.selection.empty;
    try {
      q?.stopCapturing(), e(d ? o.chain().selectAll() : o.chain()).run(), d && o.commands.setTextSelection(o.state.selection.from), q?.stopCapturing(), en(o), bt();
    } catch (f) {
      console.error("Slides text formatting:", f), re("Could not format selected text: " + f.message, "error");
    }
  }
  function en(e) {
    if (e.isDestroyed) return;
    const { from: n, to: o } = e.state.selection;
    e.commands.setTextSelection({ from: n, to: o }), e.view.focus();
  }
  a("bold").addEventListener("click", () => Bt((e) => e.toggleBold())), a("italic").addEventListener("click", () => Bt((e) => e.toggleItalic())), a("bullet-list").addEventListener("click", () => Bt((e) => e.toggleBulletList())), a("ordered-list").addEventListener("click", () => Bt((e) => e.toggleOrderedList()));
  function ao() {
    ct?.close(), ut = null;
  }
  a("edit-link").addEventListener("click", () => ct?.open()), a("remove-link").addEventListener("click", () => Bt((e) => e.unsetLink())), l.addEventListener("click", (e) => {
    const n = e.target.closest?.(".text-content a");
    if (!B || !n) return;
    e.preventDefault(), e.stopImmediatePropagation();
    const o = n.getAttribute("href") || "";
    Oo(o) ? window.open(o, "_blank", "noopener,noreferrer") : (console.error("Slides blocked unsupported link:", o), a("presentation-status").textContent = "This link has an unsupported URL.");
  }, !0);
  function so(e) {
    if (B || it() || !Q) return;
    const n = R(), o = n.indexOf(Q);
    o < 0 || !n[o + e] || ([n[o], n[o + e]] = [n[o + e], n[o]], y.transact(() => n.forEach((d, f) => N.get(d).set("layer", f)), "layer"));
  }
  a("bring-forward").addEventListener("click", () => so(1)), a("send-backward").addEventListener("click", () => so(-1));
  function tr(e, n) {
    const o = N.get(Q);
    B || O.size !== 1 || o?.get("kind") !== "image" || o.get("locked") === !0 || y.transact(() => {
      n === "cover" && o.get("imageFit") !== "cover" ? (o.delete("cropImageWidth"), o.delete("cropImageHeight"), o.set(e, n), Wn(o)) : o.set(e, n);
    });
  }
  a("image-fit").addEventListener("change", (e) => {
    ["contain", "cover"].includes(e.target.value) && tr("imageFit", e.target.value);
  });
  function lo() {
    const e = Q, n = N.get(e), o = W.get(e);
    if (B || O.size !== 1 || n?.get("kind") !== "image" || n.get("locked") || !o) return;
    oe?.destroy(), Ae();
    const d = Qe(n.get("source"));
    if (!d) return;
    const f = y, g = D, E = r.captureSession?.(), S = JSON.stringify(n.toJSON()), M = Number(n.get("imageRatio")) || n.get("width") / n.get("height"), F = Pr(n, M), I = Math.min(v, x * M, n.get("width") / F.width), H = I / M, _ = Math.max(0, Math.min(v - I, n.get("x") - I * F.x)), pe = Math.max(0, Math.min(x - H, n.get("y") - H * F.y)), Ie = document.createElement("div");
    Ie.className = "slide-direct-crop", Ie.style.left = 100 * _ / v + "%", Ie.style.top = 100 * pe / x + "%", Ie.style.width = 100 * I / v + "%", Ie.addEventListener("pointerdown", (He) => He.stopPropagation()), A.append(Ie), o.content.style.visibility = "hidden", l.classList.add("cropping-image");
    const ce = () => l.isConnected && !B && y === f && D === g && Q === e && O.size === 1 && N.get(e) === n && JSON.stringify(n.toJSON()) === S && (!r.sessionCurrent || r.sessionCurrent(E));
    let Xe = null, We = !1;
    const Ye = () => {
      We || (We = !0, Xe?.destroy(), Ie.remove(), o.content.style.visibility = "", l.classList.remove("cropping-image"), oe = null);
    };
    oe = { current: ce, destroy: Ye }, Xe = Bo({ container: Ie, actionsContainer: l.querySelectorAll(".slide-menu-bar")[1], source: d, ratio: M, initial: F, current: ce, onCancel: Ye, onDone: (He) => {
      if (!ce()) {
        Ye();
        return;
      }
      const ht = ["x", "y", "width", "height"].every((Be) => Math.abs(He[Be] - F[Be]) < 1e-8);
      if (Ye(), ht) return;
      const Ge = Pn(He, I, H);
      q?.stopCapturing(), y.transact(() => {
        for (const [Be, nt] of Object.entries(Ge)) n.set(Be, nt);
        n.set("x", _ + I * He.x), n.set("y", pe + H * He.y);
      }), q?.stopCapturing(), Re(e), re("Image cropped.");
    } });
  }
  a("crop-image").addEventListener("click", lo);
  function nr(e, n, o, d) {
    const f = Math.min(o, d * n), g = Math.max(Math.min(f, Math.max(1, n)), Math.min(f, e));
    return { width: g, height: g / n };
  }
  a("keep-aspect-ratio").addEventListener("change", (e) => {
    const n = N.get(Q);
    B || O.size !== 1 || n?.get("kind") !== "image" || n.get("locked") === !0 || y.transact(() => {
      e.target.checked && n.set("aspectRatio", n.get("width") / n.get("height")), n.set("keepAspectRatio", e.target.checked);
    });
  });
  function tn(e) {
    return e instanceof s.Map && e.get("kind") !== "image";
  }
  function co() {
    a("copy-format").disabled = B || O.size !== 1 || !tn(N.get(Q));
    const e = [...O].map((n) => N.get(n));
    a("paste-format").disabled = B || !Je || !e.length || it() || !e.some(tn);
  }
  a("copy-format").addEventListener("click", () => {
    const e = N.get(Q);
    if (B || O.size !== 1 || !tn(e)) return;
    const n = Ee(e), o = he(e);
    Je = {
      appearance: { fillEnabled: n.fill, fillColour: n.fillColour, borderEnabled: n.border, borderColour: n.borderColour, borderWidth: n.width },
      text: e.get("kind") === "shape" ? null : { fontFamily: o.family, fontSize: o.size, textColour: o.colour, textAlign: o.align }
    }, co(), re("Formatting copied. Select targets, then use Apply formatting.");
  }), a("paste-format").addEventListener("click", () => {
    if (B || !Je || it()) return;
    const e = [...O].map((n) => N.get(n)).filter(tn);
    e.length && (q?.stopCapturing(), y.transact(() => {
      for (const n of e) {
        const o = { ...Je.appearance, ...n.get("kind") === "shape" ? {} : Je.text || {} };
        for (const [d, f] of Object.entries(o)) n.set(d, f);
      }
    }), q?.stopCapturing(), re("Formatting applied to " + e.length + " object" + (e.length === 1 ? "." : "s.")));
  });
  function yt(e, n) {
    const o = N.get(Q), d = o?.get("kind") === "shape" && ["fillEnabled", "fillColour", "borderEnabled", "borderColour", "borderWidth"].includes(e);
    if (B || O.size !== 1 || !W.get(Q)?.editor && !d || o.get("locked") === !0) return;
    const f = W.get(Q)?.editor;
    if (f && ["fontFamily", "fontSize", "textColour", "highlightColour"].includes(e)) {
      const g = f.state.selection.empty;
      q?.stopCapturing();
      try {
        (g ? f.chain().selectAll() : f.chain()).setMark("slideTextStyle", { [e]: n }).run(), g && (e !== "highlightColour" && o.set(e, n), f.commands.setTextSelection(f.state.selection.from)), en(f);
      } catch (E) {
        console.error("Slides text formatting:", E), re("Could not format selected text: " + E.message, "error");
      }
      q?.stopCapturing(), bt();
      return;
    }
    N.get(Q).set(e, n);
  }
  for (const [e, n] of [["fill-enabled", "fillEnabled"], ["border-enabled", "borderEnabled"]])
    a(e).addEventListener("change", (o) => yt(n, o.target.checked));
  for (const [e, n] of [["fill-colour", "fillColour"], ["border-colour", "borderColour"]])
    a(e).addEventListener("change", (o) => {
      /^#[0-9a-f]{6}$/i.test(o.target.value) && yt(n, o.target.value);
    });
  a("border-width").addEventListener("change", (e) => {
    const n = Number(e.target.value);
    if (!Number.isInteger(n) || n < 1 || n > 20) {
      re("Border width must be a whole number between 1 and 20 pixels.", "error"), Re(Q);
      return;
    }
    yt("borderWidth", n);
  }), a("font-family").addEventListener("change", (e) => {
    Object.prototype.hasOwnProperty.call(Ct, e.target.value) && yt("fontFamily", e.target.value);
  }), a("font-size").addEventListener("change", (e) => {
    const n = Number(e.target.value);
    if (!Number.isFinite(n) || n < 8 || n > 200) {
      re("Font size must be between 8 and 200 pixels.", "error"), Re(Q);
      return;
    }
    yt("fontSize", n);
  }), a("text-colour").addEventListener("input", (e) => {
    /^#[0-9a-f]{6}$/i.test(e.target.value) && yt("textColour", e.target.value);
  }), a("text-align")?.addEventListener("change", (e) => {
    ["left", "center", "right", "justify"].includes(e.target.value) && yt("textAlign", e.target.value);
  });
  function It() {
    if (!a("saved-layout-hint")) return;
    const e = k.has(a("slide-layout").value), n = k.get(a("slide-layout").value), o = typeof r.onRenameSavedLayout == "function" && typeof r.onDeleteSavedLayout == "function";
    a("saved-layout-hint").textContent = At ? "Layout dialog is open." : k.size ? e ? o ? "Selected saved layout: " + n.label : "Layout management is available inside CList." : "Select an entry under Saved layouts to rename or delete it." : "Use CList’s Save menu to save the current slide as a layout.", a("rename-layout").disabled = At || !e || typeof r.onRenameSavedLayout != "function", a("delete-layout").disabled = At || !e || typeof r.onDeleteSavedLayout != "function";
  }
  function uo(e) {
    const n = "user:" + e;
    k.delete(n);
    const o = a("slide-layout").querySelector("optgroup[data-saved-layouts]");
    (o && [...o.children].find((f) => f.value === n))?.remove(), o && !o.children.length && o.remove(), a("slide-layout").value || (a("slide-layout").value = p.keys().next().value), It();
  }
  async function po(e) {
    const n = k.get(a("slide-layout").value), o = e ? r.onDeleteSavedLayout : r.onRenameSavedLayout;
    if (!(B || At || !n || typeof o != "function")) {
      At = !0, It();
      try {
        const d = await o({ ...n });
        e && d === !0 ? uo(n.id) : !e && d && ho(d);
      } catch (d) {
        console.error("Saved layout management failed:", d), re("Could not " + (e ? "delete" : "rename") + " layout: " + d.message, "error");
      } finally {
        At = !1, It();
      }
    }
  }
  a("slide-layout").addEventListener("change", It), a("rename-layout").addEventListener("click", () => po(!1).catch((e) => {
    console.error("Layout rename failed:", e), re(e.message, "error");
  })), a("delete-layout").addEventListener("click", () => po(!0).catch((e) => {
    console.error("Layout deletion failed:", e), re(e.message, "error");
  }));
  function or(e) {
    if (typeof e != "string" || !e.trim() || e.trim().length > 120) throw new Error("Enter a layout name of 1–120 characters.");
    const n = new s.Doc();
    try {
      n.getMap("slide-pages").set("first", 0), n.getMap("slide-backgrounds").set("first", ze(D)), typeof J.get(D) == "string" && n.getMap("slide-notes").set("first", J.get(D));
      for (const g of R()) {
        const E = N.get(g), S = he(E), M = Ee(E), F = { ...E.toJSON(), slide: "first", fontFamily: S.family, fontSize: S.size, textColour: S.colour, fillColour: M.fillColour, borderColour: M.borderColour };
        F.kind === "shape" && (F.shapeDefinition = structuredClone(Le(N.get(g)))), n.getMap("slide-objects").set(g, new s.Map(Object.entries(F)));
        const I = y.getXmlFragment("slide-text-" + g).toArray().map((H) => H.clone());
        I.length && n.getXmlFragment("slide-text-" + g).insert(0, I);
      }
      const o = new Set(R().flatMap((g) => N.get(g).get("referenceUrls") || []));
      for (const g of nn()) o.has(g.url) && n.getMap("clist_refs").set(g.url, JSON.stringify(g));
      const d = s.encodeStateAsUpdate(n);
      let f = "";
      for (const g of d) f += String.fromCharCode(g);
      return { format: "clist-slide-layout-v1", id: "saved-" + crypto.randomUUID(), label: e.trim(), update: btoa(f) };
    } finally {
      n.destroy();
    }
  }
  function fo(e) {
    if (!e || e.format !== "clist-slide-layout-v1" || typeof e.id != "string" || !/^saved-[a-z0-9-]+$/.test(e.id) || typeof e.label != "string" || !e.label.trim() || e.label.length > 120 || typeof e.update != "string") throw new Error("Invalid saved slide layout.");
    const n = new s.Doc();
    try {
      s.applyUpdate(n, Uint8Array.from(atob(e.update), (d) => d.charCodeAt(0)));
      const o = n.getMap("slide-pages");
      if (o.size !== 1 || !o.has("first")) throw new Error("A saved layout must contain one slide.");
      return n.getMap("slide-objects").forEach((d) => {
        if (!(d instanceof s.Map) || (d.get("slide") || "first") !== "first" || !["x", "y", "width", "height"].every((f) => typeof d.get(f) == "number" && Number.isFinite(d.get(f))) || d.get("width") <= 0 || d.get("height") <= 0) throw new Error("Invalid object in saved slide layout.");
        d.get("kind") === "shape" && d.get("shapeDefinition") && dn(d.get("shapeDefinition"));
      }), n;
    } catch (o) {
      throw n.destroy(), o;
    }
  }
  function ho(e, { select: n = !1 } = {}) {
    fo(e).destroy();
    const d = { format: e.format, id: e.id, label: e.label.trim(), update: e.update };
    k.set("user:" + d.id, d);
    let f = a("slide-layout").querySelector("optgroup[data-saved-layouts]");
    f || (f = document.createElement("optgroup"), f.label = "Saved layouts", f.dataset.savedLayouts = "", a("slide-layout").append(f));
    let g = [...f.children].find((E) => E.value === "user:" + d.id);
    return g || (g = document.createElement("option"), f.append(g)), g.value = "user:" + d.id, g.textContent = d.label, n && (a("slide-layout").value = g.value), It(), d;
  }
  function rr(e) {
    const n = fo(e);
    try {
      const o = n.getMap("slide-objects"), d = /* @__PURE__ */ new Map(), f = [...o.entries()].sort(([S, M], [F, I]) => je(M) - je(I) || S.localeCompare(F)).map(([S, M]) => {
        const F = at(), I = En(M.toJSON(), d), H = y.getXmlFragment("slide-text-" + F);
        return q?.addToScope(H), { id: F, data: I, fragment: H, text: n.getXmlFragment("slide-text-" + S).toArray().map((_) => _.clone()) };
      }), g = be(), E = "slide-" + crypto.randomUUID();
      D = E, Q = null, O.clear(), q?.stopCapturing(), y.transact(() => {
        $.size || $.set("first", 0), $.set(E, Math.max(...g.map((S) => $.get(S) || 0)) + 1), V.set(E, n.getMap("slide-backgrounds").get("first") || "#ffffff"), J.set(E, n.getMap("slide-notes").get("first") || ""), n.getMap("clist_refs").forEach((S) => {
          try {
            on([JSON.parse(S)]);
          } catch {
          }
        });
        for (const S of f)
          N.set(S.id, new s.Map(Object.entries({ ...S.data, slide: E }))), S.text.length && S.fragment.insert(0, S.text);
      }), q?.stopCapturing(), Ce();
    } finally {
      n.destroy();
    }
  }
  function nn() {
    const e = [];
    return ne.forEach((n) => {
      try {
        const o = jn(JSON.parse(n));
        o && e.push(o);
      } catch {
      }
    }), e;
  }
  function qt() {
    r.onReferencesChange?.(nn());
  }
  function on(e) {
    for (const n of e || []) {
      const o = jn(n);
      o && !ne.has(o.url) && ne.set(o.url, JSON.stringify(o));
    }
  }
  function ir(e, n = []) {
    if (B) throw new Error("Return to editing before importing content.");
    const o = [...new Map(n.map(jn).filter(Boolean).map((g) => [g.url, g])).values()], d = Hr(e, o);
    Ae();
    const f = at();
    return q?.stopCapturing(), y.transact(() => {
      xt(f, 100, 120, 1e3, 460), N.get(f).set("referenceUrls", o.map((g) => g.url)), on(o);
    }), W.get(f).editor.commands.setContent(d), q?.stopCapturing(), Re(f), l.tabIndex = -1, l.focus({ preventScroll: !0 }), re("Content imported into a new text box" + (o.length ? " with source references." : ".")), f;
  }
  function ar() {
    ee.has("theme") || y.transact(() => ee.set("theme", structuredClone(le())), "init");
    const e = s.encodeStateAsUpdate(y), n = [];
    for (let o = 0; o < e.length; o += 32768) n.push(String.fromCharCode(...e.subarray(o, o + 32768)));
    return { format: "clist-slides-yjs-v1", document: a("doc-name").value, update: btoa(n.join("")) };
  }
  async function sr(e, n) {
    if (Se) throw new Error("Disconnect from collaboration before importing a PowerPoint file.");
    if (B) throw new Error("Return to editing before importing a PowerPoint file.");
    const o = await ti(e, n);
    if (Se || B) throw new Error("Return to local editing before completing the import.");
    const d = new s.Doc();
    function f(g) {
      const E = new s.XmlElement(g.type);
      for (const [I, H] of Object.entries(g.attrs || {})) E.setAttribute(I, H);
      const S = [];
      let M = [];
      const F = () => {
        if (M.length) {
          const I = new s.XmlText();
          I.applyDelta(M), S.push(I), M = [];
        }
      };
      for (const I of g.content || [])
        if (I.type === "text") {
          const H = Object.fromEntries((I.marks || []).map((_) => [_.type, _.attrs || {}]));
          M.push({ insert: I.text, attributes: H });
        } else
          F(), S.push(f(I));
      return F(), S.length && E.insert(0, S), E;
    }
    try {
      const g = be(), E = d.getMap("pages"), S = d.getMap("objects"), M = Math.max(...g.map((I) => $.get(I) || 0)) + 1;
      for (const [I, H] of o.slides.entries()) {
        const _ = "slide-" + crypto.randomUUID();
        E.set(_, { order: M + I, background: H.background, notes: H.notes }), H.objects.forEach((pe, Ie) => {
          const ce = at(), { text: Xe, ...We } = pe;
          We.shapeDefinition && (We.shapeDefinition = dn(We.shapeDefinition)), S.set(ce, { ...We, slide: _, layer: Ie }), Xe && d.getXmlFragment("slide-text-" + ce).insert(0, Xe.map(f));
        });
      }
      const F = [...S].map(([I, H]) => {
        const _ = H.kind === "text" ? y.getXmlFragment("slide-text-" + I) : null;
        return _ && q?.addToScope(_), { id: I, box: new s.Map(Object.entries(H)), fragment: _, text: _ ? d.getXmlFragment("slide-text-" + I).toArray().map((pe) => pe.clone()) : [] };
      });
      return Ae(), q?.stopCapturing(), D = E.keys().next().value, Q = null, O.clear(), y.transact(() => {
        $.size || $.set("first", 0);
        for (const [I, H] of E)
          $.set(I, H.order), V.set(I, H.background), H.notes && J.set(I, H.notes);
        for (const I of F)
          N.set(I.id, I.box), I.fragment && I.text.length && I.fragment.insert(0, I.text);
      }), q?.stopCapturing(), Ce(), re(o.slides.length + " PowerPoint slides imported. Use Undo to remove the import."), { count: o.slides.length, warnings: o.warnings };
    } finally {
      d.destroy();
    }
  }
  function mo(e) {
    if (Se) throw new Error("Disconnect from Hocuspocus before replacing the document");
    if (!e || e.format !== "clist-slides-yjs-v1" || typeof e.update != "string")
      throw new Error("Unsupported document format");
    const n = atob(e.update), o = Uint8Array.from(n, (f) => f.charCodeAt(0)), d = new s.Doc();
    try {
      s.applyUpdate(d, o);
    } catch (f) {
      throw d.destroy(), f;
    }
    y.off("beforeObserverCalls", Vt), N.unobserveDeep(Ce), $.unobserve(Ce), ee.unobserve(Ce), V.unobserve(Ce), ne.unobserve(qt), J.unobserve(Ot), y.off("update", Nt), y.off("update", Rt);
    for (const f of W.values())
      f.disposePointer?.(), f.editor?.destroy(), f.node.remove();
    W.clear(), Q = null, O.clear(), et = null, Ue = null, Ae(), yo(), y.destroy(), y = d, N = y.getMap("slide-objects"), $ = y.getMap("slide-pages"), V = y.getMap("slide-backgrounds"), J = y.getMap("slide-notes"), ne = y.getMap("clist_refs"), ee = y.getMap("slide-design"), D = be()[0], Go(), y.on("beforeObserverCalls", Vt), N.observeDeep(Ce), $.observe(Ce), ee.observe(Ce), V.observe(Ce), ne.observe(qt), J.observe(Ot), y.on("update", Nt), y.on("update", Rt), tt = !0, e.document && (a("doc-name").value = e.document), Ce(), bo(), qt(), Rt();
  }
  function vt() {
    Ke++;
    const e = Se;
    Se = null, st = !1, Oe = null, e?.destroy(), re("Local only"), a("connect").textContent = "Connect";
  }
  async function Ht(e = null, n = () => !0, o = null) {
    e && !e.owner && ot.add(y), vt();
    const d = Ke, f = r.captureSession?.();
    try {
      const g = e ? e.wsUrl : a("server-url").value.trim();
      let E = e ? e.docId : a("doc-name").value.trim();
      if (!/^wss?:\/\//i.test(g) || !E) throw new Error("Enter a WebSocket URL and document name");
      !e && r.resolveDocumentName && (E = await r.resolveDocumentName(E, { localDraft: o, server: g }));
      const S = !e && r.prepareDocument ? await r.prepareDocument({ docId: E, wsUrl: g, localDraft: o, title: r.presentationTitle?.() || "Untitled presentation", current: () => d === Ke && n() }) : null;
      if (d !== Ke || !n()) return !1;
      a("doc-name").value = E;
      const M = e && !e.owner ? {} : typeof r.parameters == "function" ? r.parameters() : r.parameters;
      return Se = new u({
        url: g,
        name: E,
        document: y,
        token: e && !e.owner ? e.authorization.token : r.token || a("token").value || void 0,
        parameters: M || {},
        onStatus: ({ status: F }) => {
          d === Ke && re(F === "connected" ? "Synchronizing..." : F);
        },
        onSynced: ({ state: F }) => {
          d !== Ke || F === !1 || (st = !0, !e && r.seed !== !1 && Hn(), re("Synced", "connected"));
        },
        onAuthenticationFailed: ({ reason: F } = {}) => {
          if (d !== Ke) return;
          const I = typeof F == "string" && F.trim() ? F.trim() : "The server did not provide a reason.";
          console.error("Slides collaboration authentication failed:", I), vt(), re(`Authentication failed: ${I}`, "error");
        },
        onDisconnect: () => {
          d === Ke && (st = !1, re("Disconnected", "error"));
        }
      }), Oe = e && !e.owner ? null : { docId: E, server: g, owner: Se, document: y, metadata: e?.document || S, session: f }, a("connect").textContent = "Disconnect", re("Connecting..."), !0;
    } catch (g) {
      if (d !== Ke) return;
      if (console.error("Slides connection failed:", g), vt(), re(g.message, "error"), e || o) throw g;
      return !1;
    }
  }
  async function lr(e = () => !0) {
    if (!e()) return !1;
    if (Oe && Se === Oe.owner && y === Oe.document) return !0;
    if (ot.has(y)) throw new Error("Invitation forwarding is not available yet. Use the original editing link.");
    if (!r.prepareDocument) throw new Error("Sharing could not be prepared. The local slides were kept.");
    const n = y;
    return Ht(null, () => y === n && e(), n);
  }
  function jt(e) {
    console.error("Slides connection failed:", e), re(e.message, "error");
  }
  a("connect").addEventListener("click", () => {
    Se ? vt() : Ht().catch(jt);
  });
  function rn() {
    a("undo").disabled = B || !q?.undoStack.length, a("redo").disabled = B || !q?.redoStack.length;
  }
  function go(e) {
    e.local && e.origin !== "init" && !Ve && q.trackedOrigins.add(e.origin);
  }
  function bo() {
    q = new s.UndoManager([...y.share.values()], {
      trackedOrigins: /* @__PURE__ */ new Set([null, "geometry", "layer"]),
      captureTransaction: (e) => e.local && e.origin !== "init" && !Ve
    }), y.on("beforeTransaction", go);
    for (const e of ["stack-item-added", "stack-item-popped", "stack-cleared", "stack-item-updated"]) q.on(e, rn);
    rn();
  }
  function yo() {
    y.off("beforeTransaction", go), q?.destroy(), q = null;
  }
  function Mn(e = !1) {
    if (!(B || !q)) {
      Ae(), q.stopCapturing();
      try {
        e ? q.redo() : q.undo(), Ce(), rn();
      } catch (n) {
        console.error("Slides history failed:", n), re("Could not " + (e ? "redo" : "undo") + ": " + n.message, "error");
      }
    }
  }
  function cr(e) {
    if (B || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !Q) return;
    const n = e.target;
    if (n.isContentEditable || !!n.closest?.('[contenteditable="true"]')) {
      e.key === "Escape" && (e.preventDefault(), e.stopImmediatePropagation(), W.get(Q)?.node.focus({ preventScroll: !0 }), et = null);
      return;
    }
    if (n.closest?.("input, textarea, select, button")) return;
    if (it() && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Delete", "Backspace"].includes(e.key)) {
      e.preventDefault(), e.stopImmediatePropagation(), re("Unlock selected objects before moving or deleting.", "error");
      return;
    }
    const d = W.get(Q);
    if (!d) return;
    if (e.key === "Enter" && d.editor && O.size === 1) {
      e.preventDefault(), d.editor.commands.focus();
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault(), e.stopImmediatePropagation(), q?.stopCapturing(), Cn(), q?.stopCapturing(), l.tabIndex = -1, l.focus({ preventScroll: !0 });
      return;
    }
    const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!f) return;
    e.preventDefault(), e.stopImmediatePropagation(), e.repeat || q?.stopCapturing();
    const g = e.shiftKey ? 10 : 1, E = [...O].map((I) => ({ id: I, ...N.get(I).toJSON() })), S = Zt(E), M = Math.max(-S.x, Math.min(v - S.x - S.width, f[0] * g)), F = Math.max(-S.y, Math.min(x - S.y - S.height, f[1] * g));
    y.transact(() => {
      for (const I of E) {
        const H = N.get(I.id);
        H.set("x", I.x + M), H.set("y", I.y + F);
      }
    }, "geometry");
  }
  function dr(e) {
    if (e.target.closest?.(".slide-crop-stage, .rotation-handle") || (cr(e), B || !(e.ctrlKey || e.metaKey) || e.altKey || !l.contains(e.target))) return;
    const n = e.key.toLowerCase();
    n !== "z" && n !== "y" || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) && e.target !== a("speaker-notes") || (e.preventDefault(), e.stopImmediatePropagation(), Mn(n === "y" || e.shiftKey));
  }
  function an() {
    q?.stopCapturing();
  }
  a("undo").addEventListener("click", () => Mn()), a("redo").addEventListener("click", () => Mn(!0)), l.addEventListener("click", an, !0), l.addEventListener("click", an), l.addEventListener("change", an, !0), l.addEventListener("change", an), l.addEventListener("keydown", dr, !0);
  function ur() {
    return {
      title: r.presentationTitle?.() || a("doc-name").value || "CList presentation",
      slides: be().map((e) => ({
        background: ze(e),
        notes: typeof J.get(e) == "string" ? J.get(e) : "",
        objects: R(e).map((n) => {
          const o = N.get(n), d = o.get("kind") || "text", f = {
            id: n,
            kind: d,
            x: Number(o.get("x")) || 0,
            y: Number(o.get("y")) || 0,
            width: Number(o.get("width")),
            height: Number(o.get("height")),
            rotation: Number(o.get("rotation")) || 0,
            style: Ee(o)
          };
          if (!(f.width > 0 && f.height > 0)) throw new Error("An object has invalid dimensions: " + n);
          if (d === "text")
            f.format = he(o), f.runs = Jr(Fo(y.getXmlFragment("slide-text-" + n), document), f.format.size);
          else if (d === "image") {
            if (f.source = Qe(o.get("source")), !f.source) throw new Error("An image has no valid source: " + n);
            f.alt = typeof o.get("alt") == "string" ? o.get("alt") : "";
            const g = $e(o);
            f.crop = { ...g }, g.fit === "cover" && Object.assign(f.crop, Ze(o));
          } else if (d === "shape") {
            f.definition = structuredClone(Le(o));
            const g = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            qe(g, o), g.setAttribute("width", f.width), g.setAttribute("height", f.height);
            for (const E of g.querySelectorAll("[vector-effect]")) E.style.strokeWidth = (f.style.border ? Math.min(f.style.width, f.width, f.height) : 0) + "px";
            f.source = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(g));
          } else throw new Error("Unsupported slide object: " + d);
          return f;
        })
      }))
    };
  }
  function Nn() {
    if (!pt) return;
    if (pt.closed) {
      pt = null;
      return;
    }
    const e = be(), n = e.indexOf(D);
    pt.update({ id: D, nextId: e[n + 1], index: n, total: e.length, notes: typeof J.get(D) == "string" ? J.get(D) : "", presenting: B });
  }
  function wo() {
    try {
      if (pt && !pt.closed) {
        Nn(), pt.focus();
        return;
      }
      pt = kr({
        renderSlide: G,
        navigate: sn,
        jump: (e) => {
          const n = be();
          D = e === "first" ? n[0] : n[n.length - 1], Q = null, O.clear(), Ce();
        },
        present: xo,
        end: ln
      }), Nn();
    } catch (e) {
      console.error("Presenter view could not open:", e), re("Presenter view could not open: " + e.message, "error"), B && (a("presentation-status").textContent = e.message);
    }
  }
  a("presenter-view").addEventListener("click", wo), a("presentation-presenter-view").addEventListener("click", wo);
  function sn(e) {
    const n = be(), o = n[n.indexOf(D) + e];
    o && (D = o, Q = null, O.clear(), Ce());
  }
  function In(e) {
    Kt?.presenting(e), B = e, ao(), rn(), Ae(), Re(null), l.classList.toggle("presenting", e), qn.update(), a("presentation-controls").hidden = !e;
    for (const n of W.values()) n.editor?.setEditable(!e);
    e ? (Dt = document.activeElement, l.tabIndex = -1, l.focus()) : (Dt?.focus?.(), Dt = null), Nt();
  }
  async function xo() {
    In(!0), a("presentation-status").textContent = "";
    try {
      l.requestFullscreen && await l.requestFullscreen();
    } catch (e) {
      console.error("Slides fullscreen failed:", e), a("presentation-status").textContent = "Full screen unavailable. Presenting in this window.";
    }
  }
  async function ln() {
    In(!1);
    try {
      document.fullscreenElement === l && await document.exitFullscreen();
    } catch (e) {
      console.error("Slides fullscreen exit failed:", e), re("Could not leave full screen. Press Escape.", "error");
    }
  }
  function vo(e) {
    if (!(!B || e.altKey || e.ctrlKey || e.metaKey)) {
      if (e.key === "Escape")
        e.preventDefault(), ln().catch(jt);
      else if (["ArrowRight", "ArrowDown", "PageDown", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End", " "].includes(e.key)) {
        if (e.key === " " && e.target?.tagName === "BUTTON") return;
        if (e.preventDefault(), e.key === "Home" || e.key === "End") {
          const n = be();
          D = e.key === "Home" ? n[0] : n[n.length - 1], Ce();
        } else sn(["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) ? -1 : 1);
      }
    }
  }
  function ko() {
    B && document.fullscreenElement !== l && In(!1);
  }
  a("present").addEventListener("click", () => xo().catch(jt)), a("exit-presentation").addEventListener("click", () => ln().catch(jt)), a("previous-slide").addEventListener("click", () => sn(-1)), a("next-slide").addEventListener("click", () => sn(1)), document.addEventListener("keydown", vo), document.addEventListener("fullscreenchange", ko);
  function So(e) {
    return typeof e.toDelta == "function" ? e.toDelta().map((n) => typeof n.insert == "string" ? n.insert : "").join("") : typeof e.toArray == "function" ? e.toArray().map(So).join(e.nodeName === "paragraph" ? "" : `
`) : "";
  }
  if (K = Fr({
    root: l,
    shapes: [...w.values()],
    readImage: An,
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the insertion modal.");
      return r.openInsertModal(e);
    },
    capture() {
      const e = y, n = D, o = r.captureSession?.();
      return () => l.isConnected && !B && y === e && D === n && be().includes(n) && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    insertShape: io,
    insertImage(e) {
      Ae();
      const n = at();
      q?.stopCapturing(), y.transact(() => {
        xt(n, (v - e.width) / 2, (x - e.height) / 2, e.width, e.height, e.source, e.alt);
        const o = N.get(n);
        o.set("imageRatio", e.image.naturalWidth / e.image.naturalHeight);
        for (const d of ["imageFit", "cropX", "cropY", "cropImageWidth", "cropImageHeight", "aspectRatio"]) o.set(d, e[d]);
      }), q?.stopCapturing(), Re(n), re("Image added");
    },
    log: (e) => console.error("Slides insertion failed:", e)
  }), typeof r.onShare == "function") {
    const e = document.createElement("button");
    e.className = "btn btn-small btn-interior", e.textContent = "Share", e.title = "Share this presentation", e.dataset.control = "share", e.addEventListener("click", async () => {
      if (!e.disabled) {
        e.disabled = !0;
        try {
          await r.onShare();
        } catch (n) {
          console.error("Could not share slides:", n), re("Could not share slides: " + n.message, "error");
        } finally {
          l.isConnected && (e.disabled = !1);
        }
      }
    }), l.querySelector(".tools").append(e);
  }
  return P = Rr(l, () => !B, () => {
    try {
      K.shape();
    } catch (e) {
      re("Could not open shape picker: " + e.message, "error");
    }
  }), te = jr(l, () => !B, () => Ae()), U = Er(l), se = vr(l, (e, n) => {
    try {
      yt(e, n);
    } catch (o) {
      console.error("Slides text formatting:", o), re("Could not format text: " + o.message, "error");
    }
  }), X = Nr({
    root: l,
    current: () => !B && l.isConnected,
    capture() {
      const e = y, n = D, o = r.captureSession?.();
      return () => l.isConnected && !B && y === e && D === n && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    theme: le,
    themes: () => [...yn().values()],
    apply: Un,
    designs: () => [...p.values(), ...k.values()].map((e) => ({ label: e.label })),
    save(e) {
      const n = un(e);
      q?.stopCapturing(), y.transact(() => {
        ee.set("saved-theme:" + n.id, structuredClone(n)), ee.set("theme", structuredClone(n));
      }, "theme"), q?.stopCapturing();
    },
    canSaveLayout: () => typeof r.onSaveLayout == "function",
    saveLayout: () => r.onSaveLayout?.(),
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the Themes dialog.");
      return r.openInsertModal(e);
    },
    error: (e) => re("Could not open Themes: " + e.message, "error")
  }), z = Sr(l, () => {
    try {
      if (B) return;
      q?.stopCapturing(), V.delete(D), q?.stopCapturing();
    } catch (e) {
      console.error("Slides colour:", e), re("Could not reset slide colour: " + e.message, "error");
    }
  }), l.querySelector('[data-panel="layouts"]')?.remove(), l.querySelector('[data-panel="text"]')?.remove(), ct = Ar({
    root: l,
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the link dialog.");
      return r.openInsertModal(e, { wide: !1 });
    },
    closed: () => {
      ut = null;
    },
    error: (e) => re("Could not edit link: " + e.message, "error"),
    capture() {
      const e = Q, n = W.get(e), o = n?.editor, d = y, f = D, g = r.captureSession?.();
      if (B || !o || n.box.get("locked") === !0) throw new Error("Select editable text to link.");
      const E = o.state.selection.empty, S = o.state.selection.from;
      E && o.commands.selectAll();
      const { from: M, to: F } = o.state.selection;
      if (M === F) throw new Error("Select the text to link first.");
      const I = o.state.doc, H = I.textBetween(M, F, `
`), _ = o.getAttributes("link"), pe = () => !B && y === d && D === f && Q === e && W.get(e)?.editor === o && !o.isDestroyed && n.box.get("locked") !== !0 && (!r.sessionCurrent || r.sessionCurrent(g));
      return ut = e, {
        values: { href: _.href || "", text: H, title: _.title || "", alt: _.ariaLabel || "", newTab: _.target !== "_self" },
        current: () => pe() && o.state.doc.eq(I),
        restore() {
          pe() && (o.commands.setTextSelection(E ? S : { from: M, to: F }), en(o), bt());
        },
        focus() {
          pe() && (E && o.commands.setTextSelection(o.state.selection.from), en(o), bt());
        },
        apply(Ie) {
          if (!pe() || !o.state.doc.eq(I)) throw new Error("The original text changed.");
          q?.stopCapturing();
          let ce = o.chain().setTextSelection({ from: M, to: F }), Xe = F;
          if (Ie.text !== H) {
            let We = [];
            I.nodesBetween(M, F, (Ye) => {
              Ye.isText && !We.length && (We = Ye.marks.filter((He) => He.type.name !== "link").map((He) => He.toJSON()));
            }), ce = ce.insertContentAt({ from: M, to: F }, { type: "text", text: Ie.text, marks: We }), Xe = M + Ie.text.length;
          }
          ce.setTextSelection({ from: M, to: Xe }).setLink({ href: Ie.href, title: Ie.title || null, ariaLabel: Ie.alt || null, target: Ie.newTab ? "_blank" : "_self", rel: "noopener noreferrer" }).setTextSelection({ from: M, to: Xe }).run(), q?.stopCapturing();
        }
      };
    }
  }), L = Br({
    root: l,
    canChange: () => !B,
    selectSlide: Yt,
    getSlides: () => be().map((e) => ({
      id: e,
      active: e === D,
      text: R(e).filter((n) => !["image", "shape"].includes(N.get(n)?.get("kind"))).map((n) => So(y.getXmlFragment("slide-text-" + n))).filter(Boolean).join(`

`)
    }))
  }), r.url ? Ht().catch(jt) : r.seed !== !1 && Hn(), Ce(), bo(), It(), Kt = ai({
    root: l,
    Y: s,
    getDocument: () => y,
    canEdit: () => !B,
    getEntries: () => be().flatMap((e, n) => [...De.get(e) || []].sort((o, d) => je(N.get(o)) - je(N.get(d)) || o.localeCompare(d)).filter((o) => !N.get(o).get("kind") || N.get(o).get("kind") === "text").map((o) => ({ id: o, slideId: e, slideNumber: n + 1, locked: N.get(o).get("locked") === !0, fragment: y.getXmlFragment("slide-text-" + o) }))),
    selectedText: () => {
      const e = W.get(Q)?.editor;
      return e ? e.state.doc.textBetween(e.state.selection.from, e.state.selection.to, `
`) : "";
    },
    jump: (e) => {
      hn = !0;
      try {
        Ae(), Lt([e.entry.slideId]), Ce(), Re(e.entry.id);
        const n = W.get(e.entry.id);
        n?.editor && (n.editor.commands.setTextSelection({ from: e.from, to: e.to }), n.editor.view.focus()), n?.node.scrollIntoView({ block: "nearest", inline: "nearest" });
      } finally {
        hn = !1;
      }
    },
    transact: (e, n) => {
      if (!B) {
        for (const o of new Set(e.map((d) => d.entry.fragment))) q?.addToScope(o);
        q?.stopCapturing(), y.transact(n), q?.stopCapturing();
      }
    },
    report: bn,
    onError: (e) => {
      console.error("Slides find/replace failed:", e), typeof window.showErrorModal == "function" ? window.showErrorModal(e.message, { title: "Find and replace failed" }) : re("Find and replace failed: " + e.message, "error");
    }
  }), {
    getArticleHtml: () => di({ slideIds: be(), renderSlide: G }),
    getHtml: () => $o({ slideIds: be(), renderSlide: G, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    exportHtml: () => ci({ slideIds: be(), renderSlide: G, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    snapshotRecovery: mn.snapshot,
    importPowerPoint: sr,
    exportPowerPoint: () => Qr(ur()),
    exportPdf: () => Gr({ slideIds: be(), renderSlide: G, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    async openSharedDocument(e, n = () => !0) {
      if (!n()) return !1;
      if (e.mode !== "edit" || !e.owner && (e.authorization?.kind !== "invitation" || e.authorization.role !== "edit" || !e.authorization.token?.startsWith("clist-invite-v1:"))) throw new Error("This invitation does not allow slide editing.");
      e = { ...e, ...e.authorization ? { authorization: { ...e.authorization } } : {} }, vt();
      const o = new s.Doc();
      try {
        const d = s.encodeStateAsUpdate(o);
        let f = "";
        for (const g of d) f += String.fromCharCode(g);
        mo({ format: "clist-slides-yjs-v1", document: e.docId, update: btoa(f) });
      } finally {
        o.destroy();
      }
      return Ht(e, n);
    },
    prepareSharing: lr,
    snapshot: ar,
    loadSnapshot: mo,
    importContent: ir,
    getReferences: nn,
    addReferences: on,
    connect: Ht,
    disconnect: vt,
    createSavedLayout: or,
    registerSavedLayout: ho,
    removeSavedLayout: uo,
    setView: (e) => L.setMode(e),
    get viewMode() {
      return L.mode;
    },
    get document() {
      return y;
    },
    getSharing() {
      const e = Oe;
      return !e || Se !== e.owner || r.sessionCurrent && !r.sessionCurrent(e.session) ? null : { docId: e.docId, server: e.server, title: e.docId, current: () => Se === e.owner && y === e.document && (!r.sessionCurrent || r.sessionCurrent(e.session)) };
    },
    captureConnectionCurrent() {
      const e = Se, n = y, o = r.captureSession?.();
      return () => !!e && Se === e && y === n && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    get connected() {
      return st;
    },
    destroy() {
      oe?.destroy(), K?.destroy(), ct?.destroy(), z?.destroy(), U?.destroy(), se?.destroy(), X?.destroy(), te?.destroy(), P?.destroy(), L?.destroy(), Kt?.destroy(), mn.destroy(), fn.destroy(), $t.destroy(), qn.destroy(), pt?.close(), pt = null, document.removeEventListener("copy", to, !0), document.removeEventListener("cut", no, !0), document.removeEventListener("paste", oo, !0), document.removeEventListener("keydown", vo), document.removeEventListener("fullscreenchange", ko), B && ln().catch(jt), vt(), Ae(), y.off("beforeObserverCalls", Vt), N.unobserveDeep(Ce), $.unobserve(Ce), ee.unobserve(Ce), V.unobserve(Ce), ne.unobserve(qt), J.unobserve(Ot), y.off("update", Nt), y.off("update", Rt);
      for (const e of W.values())
        e.disposePointer?.(), e.editor?.destroy();
      W.clear(), yo(), Ne?.document.destroy(), Ne = null, Je = null, y.destroy(), l.remove();
    }
  };
}
function fi(t, { document: r, Y: s, catalogs: i, onError: c = () => {
} }) {
  const h = t.ownerDocument, u = h.createElement("div");
  u.className = "clist-slides shared-slide-reader";
  const b = h.createElement("nav");
  b.setAttribute("aria-label", "Slides");
  const w = h.createElement("button"), p = h.createElement("button");
  w.className = p.className = "btn btn-small btn-interior", w.textContent = "Previous", p.textContent = "Next";
  const m = h.createElement("span"), k = h.createElement("div");
  m.setAttribute("aria-live", "polite"), b.append(w, m, p), u.append(b, k), t.append(u);
  let l = null, v = !1;
  const x = Ro({ getDocument: () => r, Y: s, catalogs: i, status: (C) => c(C) });
  function a() {
    if (!v)
      try {
        const C = x.slideIds();
        C.includes(l) || (l = C[0]);
        const T = C.indexOf(l);
        m.textContent = "Slide " + (T + 1) + " of " + C.length, w.disabled = T <= 0, p.disabled = T >= C.length - 1, k.replaceChildren(x.presenterSlide(l, h));
      } catch (C) {
        console.error("Could not render shared slides:", C), c("The shared slides could not be displayed. Try opening the invitation again.");
      }
  }
  function A(C) {
    if (v) return;
    const T = x.slideIds(), y = T.indexOf(l), z = T[y + C];
    z !== void 0 && (l = z, a());
  }
  return w.onclick = () => A(-1), p.onclick = () => A(1), r.on("update", a), a(), { destroy() {
    v || (v = !0, r.off("update", a), w.onclick = p.onclick = null, u.remove());
  } };
}
export {
  pi as createSlideEditor,
  Ro as createSlidePresentation,
  fi as createSlideReader,
  ui as loadSlideCatalogs
};
