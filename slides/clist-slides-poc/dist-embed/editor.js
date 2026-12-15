const cr = [{ id: "rectangle", label: "Rectangle", width: 320, height: 220, defaults: { fillEnabled: !0, fillColour: "#51b158", borderEnabled: !0, borderColour: "#202b3d", borderWidth: 2 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "rect", attributes: { x: 0, y: 0, width: 1e3, height: 1e3 } }] }, { id: "circle", label: "Circle", width: 220, height: 220, defaults: { fillEnabled: !0, fillColour: "#51b158", borderEnabled: !0, borderColour: "#202b3d", borderWidth: 2 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "ellipse", attributes: { cx: 500, cy: 500, rx: 500, ry: 500 } }] }, { id: "line", label: "Line", width: 360, height: 4, defaults: { fillEnabled: !1, borderEnabled: !0, borderColour: "#202b3d", borderWidth: 4 }, viewBox: [0, 0, 1e3, 1e3], elements: [{ tag: "line", attributes: { x1: 0, y1: 0, x2: 1e3, y2: 1e3 } }] }], dr = {
  shapes: cr
}, ur = [{ id: "blank", label: "Blank", objects: [] }, { id: "title", label: "Title", objects: [{ kind: "text", x: 100, y: 260, width: 1080, height: 140, text: "Presentation title", fontSize: 64, textAlign: "center" }] }, { id: "title-body", label: "Title and body", objects: [{ kind: "text", x: 100, y: 70, width: 1080, height: 110, text: "Slide title", fontSize: 52, textAlign: "left" }, { kind: "text", x: 100, y: 220, width: 1080, height: 400, text: "Add your content here.", fontSize: 32, textAlign: "left" }] }, { id: "two-columns", label: "Two columns", objects: [{ kind: "text", x: 100, y: 70, width: 1080, height: 110, text: "Slide title", fontSize: 52, textAlign: "left" }, { kind: "text", x: 100, y: 220, width: 500, height: 400, text: "Left column", fontSize: 32, textAlign: "left" }, { kind: "text", x: 680, y: 220, width: 500, height: 400, text: "Right column", fontSize: 32, textAlign: "left" }] }], pr = {
  layouts: ur
}, fr = [{ id: "classic", label: "Classic", fontFamily: "system", fontSize: 33.28, textColour: "#202b3d", background: "#ffffff", fillColour: "#51b158", borderColour: "#202b3d" }, { id: "midnight", label: "Midnight", fontFamily: "arial", fontSize: 33.28, textColour: "#f1f5f9", background: "#142033", fillColour: "#397ab8", borderColour: "#a6caed" }, { id: "paper", label: "Paper", fontFamily: "georgia", fontSize: 33.28, textColour: "#392f28", background: "#fff8e8", fillColour: "#dbb571", borderColour: "#76573a" }, { id: "ocean", label: "Ocean", fontFamily: "verdana", fontSize: 33.28, textColour: "#13354b", background: "#edf8fc", fillColour: "#56b6bd", borderColour: "#216479" }], mr = {
  themes: fr
}, So = {
  rect: ["x", "y", "width", "height", "rx", "ry"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  polygon: ["points"],
  polyline: ["points"],
  path: ["d"]
}, Pn = (n) => typeof n == "string" && /^#[0-9a-f]{6}$/i.test(n), Ct = (n) => typeof n == "number" && Number.isFinite(n);
function ve(n, r) {
  if (!n) throw new Error("Slide catalog: " + r);
}
function Rn(n) {
  ve(n && typeof n.id == "string" && /^[a-z][a-z0-9-]{0,79}$/.test(n.id), "invalid entry ID"), ve(typeof n.label == "string" && n.label.trim().length > 0 && n.label.length <= 120, n.id + " needs a label");
}
function zo(n, r) {
  const s = {};
  for (const i of ["fillEnabled", "borderEnabled", "keepAspectRatio", "locked"])
    n[i] !== void 0 && (ve(typeof n[i] == "boolean", r + ": invalid " + i), s[i] = n[i]);
  for (const i of ["fillColour", "borderColour", "textColour"])
    n[i] !== void 0 && (ve(Pn(n[i]), r + ": invalid " + i), s[i] = n[i]);
  for (const [i, d, h] of [["fontSize", 8, 200], ["borderWidth", 1, 20], ["rotation", -180, 180], ["cropX", 0, 100], ["cropY", 0, 100]])
    n[i] !== void 0 && (ve(Ct(n[i]) && n[i] >= d && n[i] <= h, r + ": invalid " + i), s[i] = n[i]);
  for (const [i, d] of [["textAlign", ["left", "center", "right", "justify"]], ["fontFamily", ["system", "arial", "verdana", "georgia", "times", "courier"]], ["imageFit", ["contain", "cover"]]])
    n[i] !== void 0 && (ve(d.includes(n[i]), r + ": invalid " + i), s[i] = n[i]);
  return s;
}
function dn(n) {
  Rn(n), ve(Ct(n.width) && n.width > 0 && n.width <= 1280 && Ct(n.height) && n.height > 0 && n.height <= 720, n.id + ": invalid default dimensions"), ve(Array.isArray(n.viewBox) && n.viewBox.length === 4 && n.viewBox.every(Ct) && n.viewBox[2] > 0 && n.viewBox[3] > 0, n.id + ": invalid SVG viewBox"), ve(Array.isArray(n.elements) && n.elements.length > 0 && n.elements.length <= 64, n.id + ": needs 1–64 SVG elements");
  const r = n.elements.map((s) => {
    ve(s && Object.hasOwn(So, s.tag), n.id + ": unsupported SVG element"), ve(s.attributes && typeof s.attributes == "object", n.id + ": missing SVG attributes");
    const i = {};
    for (const [d, h] of Object.entries(s.attributes))
      ve(So[s.tag].includes(d), n.id + ": unsupported SVG attribute " + d), d === "d" ? ve(typeof h == "string" && h.length <= 65536 && /^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(h), n.id + ": invalid path") : d === "points" ? ve(typeof h == "string" && h.length <= 65536 && /^[0-9eE+.,\s-]+$/.test(h), n.id + ": invalid points") : ve(Ct(h), n.id + ": invalid SVG coordinate"), i[d] = h;
    return { tag: s.tag, attributes: i };
  });
  return { id: n.id, label: n.label, width: n.width, height: n.height, defaults: zo(n.defaults || {}, n.id), viewBox: [...n.viewBox], elements: r };
}
function hr(n, r) {
  Rn(n), ve(Array.isArray(n.objects) && n.objects.length <= 100, n.id + ": invalid objects array"), n.background !== void 0 && ve(Pn(n.background), n.id + ": invalid background"), n.notes !== void 0 && ve(typeof n.notes == "string", n.id + ": invalid notes");
  const s = n.objects.map((i) => {
    ve(i && ["text", "shape", "image"].includes(i.kind), n.id + ": unsupported object kind"), ve(["x", "y", "width", "height"].every((h) => Ct(i[h])) && i.x >= 0 && i.y >= 0 && i.width > 0 && i.height > 0 && i.x + i.width <= 1280 && i.y + i.height <= 720, n.id + ": object is outside the slide");
    const d = { kind: i.kind, x: i.x, y: i.y, width: i.width, height: i.height, ...zo(i, n.id) };
    return i.kind === "text" && (ve(typeof i.text == "string", n.id + ": text object needs text"), d.text = i.text), i.kind === "shape" && (ve(r.has(i.shapeId), n.id + ": unknown shape " + i.shapeId), d.shapeId = i.shapeId), i.kind === "image" && (ve(typeof i.source == "string" && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(i.source), n.id + ": image needs embedded image data"), d.source = i.source, d.alt = typeof i.alt == "string" ? i.alt : ""), i.group !== void 0 && (ve(typeof i.group == "string" && i.group.length <= 80, n.id + ": invalid group"), d.group = i.group), d;
  });
  return { id: n.id, label: n.label, objects: s, ...n.background !== void 0 ? { background: n.background } : {}, ...n.notes !== void 0 ? { notes: n.notes } : {} };
}
function un(n) {
  Rn(n), ve(["system", "arial", "verdana", "georgia", "times", "courier"].includes(n.fontFamily), n.id + ": invalid theme font"), ve(Ct(n.fontSize) && n.fontSize >= 8 && n.fontSize <= 200, n.id + ": invalid theme font size");
  const r = { id: n.id, label: n.label, fontFamily: n.fontFamily, fontSize: n.fontSize };
  for (const s of ["textColour", "background", "fillColour", "borderColour"])
    ve(Pn(n[s]), n.id + ": invalid theme " + s), r[s] = n[s];
  return r;
}
function pn(n = {}) {
  const r = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), d = n.shapes === void 0 ? dr.shapes : n.shapes, h = n.layouts === void 0 ? pr.layouts : n.layouts;
  ve(Array.isArray(d) && d.length > 0, "shapes must be a nonempty array"), ve(Array.isArray(h) && h.length > 0, "layouts must be a nonempty array");
  for (const y of d) {
    const k = dn(y);
    ve(!r.has(y.id), "duplicate shape ID " + y.id), r.set(y.id, k);
  }
  for (const y of h) {
    const k = hr(y, r);
    ve(!s.has(y.id), "duplicate layout ID " + y.id), s.set(y.id, k);
  }
  const u = n.themes === void 0 ? mr.themes : n.themes;
  ve(Array.isArray(u) && u.length > 0, "themes must be a nonempty array");
  for (const y of u) {
    const k = un(y);
    ve(!i.has(y.id), "duplicate theme ID " + y.id), i.set(y.id, k);
  }
  return { shapes: r, layouts: s, themes: i };
}
async function ai(n) {
  const r = await Promise.all(["shapes", "layouts", "themes"].map(async (i) => {
    const d = await fetch(new URL(i + ".json", n), { cache: "no-cache" });
    if (!d.ok) throw new Error("Could not load slide " + i + " catalog (HTTP " + d.status + ").");
    const h = await d.json();
    return ve(h && h.version === 1, "unsupported " + i + " catalog version"), ve(Array.isArray(h[i]), i + " catalog needs a " + i + " array"), h[i];
  })), s = { shapes: r[0], layouts: r[1], themes: r[2] };
  return pn(s), s;
}
const At = { system: "system-ui, sans-serif", arial: "Arial, Helvetica, sans-serif", verdana: "Verdana, Geneva, sans-serif", georgia: "Georgia, serif", times: '"Times New Roman", Times, serif', courier: '"Courier New", Courier, monospace' };
function On(n = {}) {
  const r = {};
  Object.hasOwn(At, n.fontFamily) && (r.fontFamily = n.fontFamily), n.fontSize != null && Number.isFinite(Number(n.fontSize)) && Number(n.fontSize) >= 8 && Number(n.fontSize) <= 200 && (r.fontSize = Number(n.fontSize));
  for (const s of ["textColour", "highlightColour"]) /^#[0-9a-f]{6}$/i.test(n[s] || "") && (r[s] = n[s]);
  return r;
}
function Io(n) {
  const r = On(n), s = { "data-slide-text-style": "" }, i = [];
  r.fontFamily && (s["data-font-family"] = r.fontFamily, i.push("font-family:" + At[r.fontFamily])), r.fontSize && (s["data-font-size"] = String(r.fontSize), i.push("font-size:" + r.fontSize + "px", "--slide-text-size:" + r.fontSize));
  for (const [d, h, u] of [["textColour", "text-colour", "color"], ["highlightColour", "highlight-colour", "background-color"]])
    r[d] && (s["data-" + h] = r[d], i.push(u + ":" + r[d]));
  return i.length && (s.style = i.join(";")), s;
}
function gr(n) {
  return n.create({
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
      return ["span", Io(r.attrs), 0];
    }
  });
}
function br(n, r) {
  const s = n.ownerDocument, i = n.querySelectorAll(".slide-menu-bar")[1], d = s.createElement("div");
  d.className = "slide-text-format", d.dataset.control = "text-format", d.hidden = !0, d.setAttribute("role", "group"), d.setAttribute("aria-label", "Selected text formatting");
  let h = !1;
  const u = {};
  for (const v of ["font-family", "font-size", "text-colour"]) {
    const l = n.querySelector('[data-control="' + v + '"]'), w = l.parentNode;
    d.append(l), w.remove(), u[v] = l;
  }
  u["font-family"].setAttribute("aria-label", "Font"), u["font-size"].setAttribute("aria-label", "Font size"), u["font-size"].step = "0.5", u["text-colour"].setAttribute("aria-label", "Text colour");
  for (const [v, l, w] of [[-1, "keyboard_arrow_down", "Decrease font size"], [1, "keyboard_arrow_up", "Increase font size"]]) {
    const x = s.createElement("button");
    x.className = "clist-action-btn btn-small", x.title = w, x.setAttribute("aria-label", w), x.dataset.control = v < 0 ? "font-smaller" : "font-larger";
    const a = s.createElement("span");
    a.className = "material-icons md-18 md-light", a.textContent = l, x.append(a), x.addEventListener("click", () => {
      !h && !d.hidden && !x.disabled && r("fontSize", Math.max(8, Math.min(200, Number(u["font-size"].value) + v)));
    }), d.insertBefore(x, u["text-colour"]), u[x.dataset.control] = x;
  }
  const y = s.createElement("input");
  y.type = "color", y.value = "#ffff00", y.dataset.control = "highlight-colour", y.title = "Highlighting colour", y.setAttribute("aria-label", "Highlighting colour"), y.addEventListener("input", () => {
    !h && !d.hidden && !y.disabled && r("highlightColour", y.value);
  }), d.append(y), u["highlight-colour"] = y;
  const k = s.createElement("button");
  k.className = "btn-small btn-secondary", k.textContent = "No highlight", k.title = "Remove highlighting", k.dataset.control = "clear-highlight", k.addEventListener("click", () => {
    !h && !d.hidden && !k.disabled && r("highlightColour", null);
  }), d.append(k), u["clear-highlight"] = k;
  for (const v of ["bold", "italic", "edit-link", "remove-link", "ordered-list", "bullet-list"]) {
    const l = n.querySelector('[data-control="' + v + '"]');
    d.append(l), u[v] = l;
  }
  const f = n.querySelector('[data-control="fit-text"]');
  f && (f.textContent = "Fit", f.title = "Grow or shrink text to fill the box", d.append(f), u["fit-text"] = f);
  const g = n.querySelector('[data-control="text-overflow-status"]');
  return g && (g.hidden = !0, d.append(g)), i.insertBefore(d, n.querySelector('[data-control="object-format"]')), { update(v, l, w) {
    if (!h) {
      d.hidden = !v, i.dataset.textFormatOpen = String(v);
      for (const x of Object.values(u)) x.disabled = !w;
      v && (u["font-family"].value = l.family, u["font-size"].value = String(Math.round(l.size * 2) / 2), u["text-colour"].value = l.colour, y.value = l.highlight || "#ffff00");
    }
  }, destroy() {
    h = !0, d.remove(), delete i.dataset.textFormatOpen;
  } };
}
function Do(n, r) {
  const s = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", codeBlock: "pre", horizontalRule: "hr", hardBreak: "br" }, i = { bold: "strong", italic: "em", strike: "s", code: "code", underline: "u" };
  function d(u) {
    if (typeof u.toDelta == "function") {
      const g = r.createDocumentFragment();
      for (const v of u.toDelta()) {
        if (typeof v.insert != "string") continue;
        let l = r.createTextNode(v.insert);
        for (const [w, x] of Object.entries(v.attributes || {})) {
          let a;
          if (i[w] ? a = r.createElement(i[w]) : w === "link" && typeof x?.href == "string" && /^(https?:|mailto:|tel:)/i.test(x.href) && (a = r.createElement("a"), a.href = x.href, a.target = x.target === "_self" ? "_self" : "_blank", typeof x.title == "string" && (a.title = x.title.slice(0, 500)), typeof x.ariaLabel == "string" && x.ariaLabel && a.setAttribute("aria-label", x.ariaLabel.slice(0, 500)), a.rel = "noopener noreferrer"), w === "slideTextStyle") {
            a = r.createElement("span");
            for (const [A, C] of Object.entries(Io(x))) a.setAttribute(A, C);
          }
          a && (a.append(l), l = a);
        }
        g.append(l);
      }
      return g;
    }
    const y = u.getAttributes?.() || {}, k = u.nodeName === "heading" ? "h" + Math.max(1, Math.min(6, Number(y.level) || 1)) : s[u.nodeName] || "div", f = r.createElement(k);
    u.nodeName === "orderedList" && Number.isInteger(y.start) && (f.start = y.start);
    for (const g of u.toArray?.() || []) f.append(d(g));
    return f;
  }
  const h = r.createDocumentFragment();
  for (const u of n.toArray()) h.append(d(u));
  return h;
}
function yr({ renderSlide: n, navigate: r, jump: s, present: i, end: d }) {
  const h = window.open("", "_blank", "popup,width=1200,height=850");
  if (!h) throw new Error("Allow pop-up windows for CList to open Presenter view.");
  const u = h.document;
  u.title = "CList Slides — Presenter view", u.documentElement.lang = "en";
  for (const L of document.querySelectorAll('link[rel="stylesheet"], style')) u.head.append(L.cloneNode(!0));
  u.body.className = "clist-presenter-page";
  const y = u.createElement("main");
  y.className = "clist-slides presenter-console", u.body.replaceChildren(y);
  const k = u.createElement("header");
  k.className = "presenter-header";
  const f = u.createElement("h1");
  f.textContent = "Presenter view";
  const g = u.createElement("span"), v = u.createElement("span"), l = u.createElement("p");
  g.dataset.control = "presenter-position", v.dataset.control = "presenter-timer", v.setAttribute("aria-label", "Elapsed presentation time"), l.setAttribute("role", "status"), k.append(f, g, v);
  function w(L) {
    console.error("Presenter view failed:", L), l.textContent = L.message;
  }
  function x(L, F, V) {
    const re = u.createElement("button");
    return re.className = "btn-small", re.textContent = L, re.title = L, re.dataset.control = F, re.addEventListener("click", () => {
      try {
        Promise.resolve(V()).catch(w);
      } catch (ae) {
        w(ae);
      }
    }), k.append(re), re;
  }
  const a = x("Previous", "presenter-previous", () => r(-1)), A = x("Next", "presenter-next", () => r(1)), C = x("Present", "presenter-start", i), T = x("End presentation", "presenter-end", d);
  let b = 0, I = null;
  function U() {
    const L = Math.floor((b + (I === null ? 0 : Date.now() - I)) / 1e3);
    v.textContent = "Elapsed " + String(Math.floor(L / 60)).padStart(2, "0") + ":" + String(L % 60).padStart(2, "0");
  }
  x("Reset timer", "presenter-reset-timer", () => {
    b = 0, I !== null && (I = Date.now()), U();
  });
  const Z = u.createElement("div");
  Z.className = "presenter-grid";
  function W(L, F) {
    const V = u.createElement("section"), re = u.createElement("h2"), ae = u.createElement("div");
    return re.textContent = L, ae.dataset.control = F, V.append(re, ae), Z.append(V), ae;
  }
  const ee = W("Current slide", "presenter-current"), M = W("Next slide", "presenter-upcoming"), X = u.createElement("h2"), G = u.createElement("div"), Y = u.createElement("p");
  X.textContent = "Speaker notes", G.className = "presenter-notes", G.dataset.control = "presenter-notes", Y.className = "helper", Y.textContent = "Keep this window on your screen. Present shows only the slides in the main window. Arrow keys navigate; Escape ends the presentation.", y.append(k, Y, l, Z, X, G), h.addEventListener("keydown", (L) => {
    if (!(L.ctrlKey || L.altKey || L.metaKey || L.isComposing || L.key === " " && L.target?.tagName === "BUTTON" || !["ArrowRight", "ArrowDown", "PageDown", " ", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End", "Escape"].includes(L.key))) {
      L.preventDefault();
      try {
        L.key === "Escape" ? Promise.resolve(d()).catch(w) : L.key === "Home" || L.key === "End" ? s(L.key === "Home" ? "first" : "last") : r(["ArrowLeft", "ArrowUp", "PageUp"].includes(L.key) ? -1 : 1);
      } catch (V) {
        w(V);
      }
    }
  });
  const oe = window.setInterval(() => {
    h.closed ? window.clearInterval(oe) : U();
  }, 250);
  function ne() {
    window.clearInterval(oe), h.closed || h.close(), window.removeEventListener("beforeunload", ne);
  }
  return h.addEventListener("unload", () => {
    window.clearInterval(oe), window.removeEventListener("beforeunload", ne);
  }), window.addEventListener("beforeunload", ne), U(), {
    get closed() {
      return h.closed;
    },
    focus() {
      h.focus();
    },
    close: ne,
    update({ id: L, nextId: F, index: V, total: re, notes: ae, presenting: le }) {
      if (!h.closed) {
        if (g.textContent = "Slide " + (V + 1) + " of " + re, G.textContent = ae || "No speaker notes for this slide.", ee.replaceChildren(n(L, u)), F) M.replaceChildren(n(F, u));
        else {
          const Ce = u.createElement("p");
          Ce.textContent = "End of presentation", M.replaceChildren(Ce);
        }
        a.disabled = V === 0, A.disabled = V === re - 1, C.disabled = le, T.disabled = !le, le && I === null ? I = Date.now() : !le && I !== null && (b += Date.now() - I, I = null), U();
      }
    }
  };
}
function To({ getDocument: n, Y: r, catalogs: s, status: i = () => {
} }) {
  const { shapes: d, themes: h } = pn(s), u = pn().shapes.values().next().value, y = /* @__PURE__ */ new WeakMap(), k = 1280, f = 720;
  let g, v, l, w, x;
  function a() {
    g = n(), v = g.getMap("slide-objects"), l = g.getMap("slide-pages"), w = g.getMap("slide-backgrounds"), x = g.getMap("slide-design");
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
    const F = A(), V = (ae, le) => /^#[0-9a-f]{6}$/i.test(L.get(ae) || "") ? L.get(ae) : le, re = Number(L.get("borderWidth"));
    return {
      fill: L.get("fillEnabled") === !0,
      fillColour: V("fillColour", L.get("kind") === "shape" ? F.fillColour : F.background),
      border: L.get("borderEnabled") === !0,
      borderColour: V("borderColour", F.borderColour),
      width: Number.isFinite(re) && re >= 1 && re <= 20 ? re : 2
    };
  }
  function T(L) {
    const F = A(), V = Number(L.get("fontSize")), re = L.get("textColour"), ae = L.get("textAlign");
    return {
      size: Number.isFinite(V) && V >= 8 && V <= 200 ? V : F.fontSize,
      colour: typeof re == "string" && /^#[0-9a-f]{6}$/i.test(re) ? re : F.textColour,
      align: ["left", "center", "right", "justify"].includes(ae) ? ae : "left",
      family: Object.prototype.hasOwnProperty.call(At, L.get("fontFamily")) ? L.get("fontFamily") : F.fontFamily
    };
  }
  function b(L) {
    const F = L.get("layer");
    return typeof F == "number" && Number.isFinite(F) ? F : 0;
  }
  function I(L = "first") {
    return [...v.keys()].filter((F) => {
      const V = v.get(F);
      return V instanceof r.Map && (V.get("slide") || "first") === L;
    }).sort((F, V) => b(v.get(F)) - b(v.get(V)) || F.localeCompare(V));
  }
  function U(L) {
    const F = (V) => {
      const re = L.get(V);
      return typeof re == "number" && Number.isFinite(re) ? Math.max(0, Math.min(100, re)) : 50;
    };
    return { fit: L.get("imageFit") === "cover" ? "cover" : "contain", x: F("cropX"), y: F("cropY") };
  }
  function Z(L, F) {
    const V = Number(L.get("cropImageWidth")), re = Number(L.get("cropImageHeight"));
    if (V > 0 && re > 0) return { width: V, height: re };
    const ae = F?.naturalWidth > 0 ? F.naturalWidth / F.naturalHeight : Number(L.get("imageRatio")) || oe(L), le = Math.max(L.get("width"), L.get("height") * ae);
    return { width: le, height: le / ae };
  }
  function W(L, F, V = !1) {
    const re = U(F);
    if (L.style.objectFit = "contain", L.style.objectPosition = re.x + "% " + re.y + "%", re.fit === "cover") {
      L.style.objectFit = "fill";
      const ae = Z(F, L);
      L.style.position = "absolute", L.style.width = V ? ae.width / 12.8 + "cqw" : 100 * ae.width / F.get("width") + "%", L.style.height = V ? ae.height / 12.8 + "cqw" : 100 * ae.height / F.get("height") + "%", L.style.left = V ? (F.get("width") - ae.width) * re.x / 1280 + "cqw" : (F.get("width") - ae.width) * re.x / F.get("width") + "%", L.style.top = V ? (F.get("height") - ae.height) * re.y / 1280 + "cqw" : (F.get("height") - ae.height) * re.y / F.get("height") + "%";
    } else
      L.style.position = "static", L.style.width = L.style.height = "100%", L.style.left = L.style.top = "";
  }
  function ee(L) {
    const F = L.get("shapeDefinition");
    if (F && typeof F == "object") {
      if (!y.has(F))
        try {
          y.set(F, dn(F));
        } catch (V) {
          console.error("Invalid saved shape definition:", V), i("A saved shape definition is invalid; showing a fallback shape.", "error"), y.set(F, u);
        }
      return y.get(F);
    }
    return d.get(L.get("shapeType")) || u;
  }
  function M(L, F) {
    const V = "http://www.w3.org/2000/svg", re = Math.max(1, Number(F.get("width")) || 1), ae = Math.max(1, Number(F.get("height")) || 1), le = C(F), Ce = ee(F), me = le.border ? Math.min(le.width, re, ae) : 0, [ze, $e, Ze, xe] = Ce.viewBox;
    L.setAttribute("viewBox", "0 0 " + re + " " + ae), L.setAttribute("preserveAspectRatio", "none");
    const Le = L.ownerDocument.createElementNS(V, "g");
    Le.setAttribute("transform", "translate(" + me / 2 + " " + me / 2 + ") scale(" + Math.max(1e-3, re - me) / Ze + " " + Math.max(1e-3, ae - me) / xe + ") translate(" + -ze + " " + -$e + ")");
    for (const qe of Ce.elements) {
      const Ie = L.ownerDocument.createElementNS(V, qe.tag);
      for (const [be, Qe] of Object.entries(qe.attributes)) Ie.setAttribute(be, String(Qe));
      Ie.setAttribute("fill", le.fill ? le.fillColour : "none"), Ie.setAttribute("stroke", le.border ? le.borderColour : "none"), Ie.setAttribute("vector-effect", "non-scaling-stroke"), Ie.style.strokeWidth = 100 * me / re + "cqw", Ie.setAttribute("stroke-linecap", "round"), Ie.setAttribute("stroke-linejoin", "round"), Le.append(Ie);
    }
    L.replaceChildren(Le);
  }
  function X(L) {
    const F = w.get(L);
    return typeof F == "string" && /^#[0-9a-f]{6}$/i.test(F) ? F : A().background;
  }
  function G() {
    return l.size ? [...l.keys()].sort((L, F) => l.get(L) - l.get(F) || L.localeCompare(F)) : ["first"];
  }
  function Y(L) {
    return typeof L == "string" && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(L) ? L : "";
  }
  function oe(L) {
    const F = Number(L.get("aspectRatio"));
    return Number.isFinite(F) && F > 0 ? F : Number(L.get("width")) / Number(L.get("height")) || 1;
  }
  function ne(L, F) {
    const V = F.createElement("div");
    V.className = "slide presenter-slide", V.style.backgroundColor = X(L), V.setAttribute("aria-label", "Slide preview");
    for (const re of I(L)) {
      const ae = v.get(re), le = F.createElement("div"), Ce = F.createElement("div");
      if (le.className = ae.get("kind") === "shape" ? "slide-object shape-object" : ae.get("kind") === "image" ? "slide-object image-object" : "slide-object", le.style.left = 100 * ae.get("x") / k + "%", le.style.top = 100 * ae.get("y") / f + "%", le.style.width = 100 * ae.get("width") / k + "%", le.style.height = 100 * ae.get("height") / f + "%", le.style.transform = "rotate(" + (Number(ae.get("rotation")) || 0) + "deg)", le.style.zIndex = String(I(L).indexOf(re)), ae.get("kind") === "image") {
        Ce.className = "image-content";
        const me = F.createElement("img");
        me.src = Y(ae.get("source")), me.alt = typeof ae.get("alt") == "string" ? ae.get("alt") : "", W(me, ae, !0), Ce.append(me);
      } else if (ae.get("kind") === "shape") {
        Ce.className = "shape-content";
        const me = F.createElementNS("http://www.w3.org/2000/svg", "svg");
        M(me, ae), Ce.append(me);
      } else {
        Ce.className = "text-content";
        const me = T(ae), ze = C(ae), $e = F.createElement("div");
        le.style.setProperty("--slide-font-size", me.size / 12.8 + "cqw"), le.style.fontFamily = At[me.family], le.style.color = me.colour, le.style.textAlign = me.align, Ce.style.backgroundColor = ze.fill ? ze.fillColour : "transparent", Ce.style.border = ze.border ? ze.width / 12.8 + "cqw solid " + ze.borderColour : "none", $e.className = "tiptap", $e.append(Do(g.getXmlFragment("slide-text-" + re), F)), Ce.append($e);
      }
      le.append(Ce), V.append(le);
    }
    return V;
  }
  return Object.fromEntries(Object.entries({ currentTheme: A, boxStyle: C, textStyle: T, objectLayer: b, orderedObjectIds: I, imageCrop: U, cropImageSize: Z, styleImage: W, shapeDefinition: ee, drawShape: M, slideBackground: X, slideIds: G, safeImageSource: Y, imageAspectRatio: oe, presenterSlide: ne }).map(([L, F]) => [L, (...V) => (a(), F(...V))]));
}
function wr(n, r) {
  const s = n.ownerDocument, i = n.querySelector(".slide-menu-bar"), d = n.querySelectorAll(".slide-menu-bar")[1], h = n.querySelector('[data-panel="slide"]'), u = n.querySelector('[data-control="slide-background"]'), y = s.createElement("div");
  y.className = "slide-slide-format", y.dataset.control = "slide-format", y.hidden = !0, y.setAttribute("aria-label", "Slide formatting");
  const k = s.createElement("label");
  k.append(s.createTextNode("Slide colour"), u), y.append(k), h.remove(), d.append(y);
  const f = s.createElement("button");
  f.className = "btn-small btn-secondary", f.textContent = "Use theme colour", f.title = "Remove the custom slide colour and use the theme background", f.dataset.control = "reset-slide-colour", y.append(f);
  const g = s.createElement("button");
  g.className = "btn-small", g.textContent = "Format Slide", g.title = "Format the current slide", g.dataset.control = "format-slide", i.insertBefore(g, n.querySelector(".slide-menu-right"));
  let v = !1, l = !1, w = !1;
  function x() {
    g.hidden = !l, g.setAttribute("aria-pressed", String(v)), y.hidden = !v, d.dataset.slideFormatOpen = String(v);
  }
  g.addEventListener("click", () => {
    !w && l && (v = !v, x());
  }), f.addEventListener("click", () => {
    !w && l && v && r();
  });
  const a = [...i.querySelectorAll("[data-menu]")], A = () => {
    !w && v && (v = !1, x());
  };
  for (const C of a) C.addEventListener("click", A);
  return x(), { update(C) {
    w || (l = C, l || (v = !1), x());
  }, destroy() {
    w = !0;
    for (const C of a) C.removeEventListener("click", A);
    y.remove(), g.remove(), delete d.dataset.slideFormatOpen;
  } };
}
function xr(n) {
  const r = n.ownerDocument, s = n.querySelectorAll(".slide-menu-bar")[1], i = n.querySelector(".slide-menu-bar"), d = r.createElement("div");
  d.className = "slide-object-format", d.dataset.control = "object-format", d.hidden = !0;
  const h = n.querySelector('[data-panel="appearance"]'), u = n.querySelector('[data-panel="arrange"]'), y = h.querySelector(".control-section-body"), k = u.querySelector(".control-section-body");
  y.classList.add("slide-object-colours"), k.classList.add("slide-arrange-controls"), k.setAttribute("aria-label", "Arrange selected objects");
  const f = r.createElement("span");
  f.textContent = "Arrange", k.insertBefore(f, k.firstChild);
  const g = n.querySelector('[data-panel="images"]'), v = g?.querySelector(".control-section-body");
  if (v) {
    v.classList.add("slide-image-properties");
    const T = v.querySelector("textarea");
    T && (T.rows = 1), d.append(v), g.remove();
  }
  d.append(y, k), h.remove(), u.remove(), s.append(d);
  const l = r.createElement("button");
  l.className = "btn-small", l.textContent = "Arrange", l.title = "Arrange selected objects", l.dataset.control = "arrange-objects", i.insertBefore(l, n.querySelector(".slide-menu-right"));
  let w = [], x = null, a = !1, A = !1;
  function C() {
    const T = !!x;
    l.hidden = !w.length, l.setAttribute("aria-pressed", String(T));
    const b = w.length === 1 && w[0]?.get?.("kind") === "image";
    v && (v.hidden = !b || T), d.hidden = !w.length || !a && !T && !b, y.hidden = !a || T, k.hidden = !T, s.dataset.objectSelected = String(!!w.length), s.dataset.arrangeOpen = String(T);
  }
  return l.addEventListener("click", () => {
    A || !w.length || (x = w[0], C());
  }), C(), { update(T, b) {
    A || (w = T, a = b, x && !w.includes(x) && (x = null), C());
  }, destroy() {
    A = !0, d.remove(), l.remove(), delete s.dataset.objectSelected, delete s.dataset.arrangeOpen;
  } };
}
function Fo(n) {
  try {
    return ["http:", "https:", "mailto:", "tel:"].includes(new URL(n).protocol);
  } catch {
    return !1;
  }
}
function vr(n) {
  const r = String(n.href || "").trim(), s = String(n.text || ""), i = String(n.title || "").trim(), d = String(n.alt || "").trim();
  if (!Fo(r)) throw new Error("Enter an http, https, mailto, or tel URL.");
  if (!s.trim()) throw new Error("Enter the link text.");
  if (i.length > 500) throw new Error("Keep the link title under 500 characters.");
  if (d.length > 500) throw new Error("Keep link alt text under 500 characters.");
  return { href: r, text: s, title: i, alt: d, newTab: !!n.newTab };
}
function kr(n) {
  const r = n.root.ownerDocument;
  let s = null, i = null, d = 0, h = !1;
  function u(k = !1) {
    const f = i;
    d++, s?.close(), s = null, i = null, n.closed(), k && f?.current() && f.restore();
  }
  function y() {
    if (!h)
      try {
        u(), i = n.capture();
        const k = i, f = ++d, g = r.createElement("form");
        g.className = "clist-slides slide-insert-picker slide-link-picker", g.dataset.control = "link-dialog";
        const v = r.createElement("h3");
        v.textContent = "Add or edit link", g.append(v);
        const l = {};
        for (const [Z, W, ee] of [["href", "url", "Link URL"], ["text", "text", "Link text"], ["title", "text", "Link title (optional)"], ["alt", "text", "Link alt text (optional)"]]) {
          const M = r.createElement("label"), X = r.createElement("input");
          X.type = W, X.placeholder = ee, X.setAttribute("aria-label", ee), X.dataset.linkField = Z, X.value = k.values[Z] || "", (Z === "title" || Z === "alt") && (X.maxLength = 500), M.append(X), g.append(M), l[Z] = X;
        }
        const w = r.createElement("label"), x = r.createElement("input");
        x.type = "checkbox", x.checked = k.values.newTab, x.dataset.linkField = "newTab", w.append(x, r.createTextNode("Open in new tab")), g.append(w);
        const a = r.createElement("p");
        a.setAttribute("role", "status"), a.dataset.control = "link-feedback", g.append(a);
        const A = r.createElement("div");
        A.className = "slide-picker-actions";
        const C = r.createElement("button");
        C.type = "submit", C.className = "btn-small", C.textContent = "Apply link", C.title = "Apply link", C.dataset.control = "submit-link";
        const T = r.createElement("button");
        T.type = "button", T.className = "btn-small btn-secondary", T.textContent = "Cancel", T.title = "Cancel link editing", T.dataset.control = "cancel-link-dialog", A.append(C, T), g.append(A);
        const b = n.openModal(g);
        s = b;
        let I = !1;
        const U = () => !h && f === d && b.current() && k.current();
        g.addEventListener("submit", (Z) => {
          if (Z.preventDefault(), !I)
            try {
              if (!U()) throw new Error("The selected text changed. Cancel and reopen Add link.");
              const W = vr({ href: l.href.value, text: l.text.value, title: l.title.value, alt: l.alt.value, newTab: x.checked });
              I = !0, k.apply(W), u(), k.focus();
            } catch (W) {
              console.error("Slides link:", W), b.current() && (a.textContent = W.message || String(W));
            } finally {
              I = !1;
            }
        }), T.addEventListener("click", () => {
          f === d && u(!0);
        }), g.addEventListener("keydown", (Z) => {
          Z.key === "Escape" && (Z.preventDefault(), Z.stopPropagation(), f === d && u(!0));
        }), l.href.focus();
      } catch (k) {
        console.error("Slides link:", k), u(), n.error(k);
      }
  }
  return { open: y, close: u, destroy() {
    h = !0, u();
  } };
}
function Sr(n, r, s, i, d = 0) {
  const h = r && Number.isFinite(r.x) && Number.isFinite(r.y), u = h ? r.x - n.x : d, y = h ? r.y - n.y : d;
  return {
    x: Math.max(-n.x, Math.min(s - n.x - n.width, u)),
    y: Math.max(-n.y, Math.min(i - n.y - n.height, y))
  };
}
function Eo(n, r, s, i) {
  return !s || !n.contains(s) || s.isContentEditable || s.closest?.('input, textarea, select, [contenteditable="true"]') ? !1 : n.contains(r) || r === i || r === i.body || r === i.documentElement;
}
const Wt = [["background", "Background"], ["textColour", "Text"], ["fillColour", "Fill"], ["borderColour", "Border"]];
function Er(n, r, s, i) {
  const d = String(r || "").trim();
  if (!d || d.length > 120) throw new Error("Enter a theme name of 1–120 characters.");
  for (const [h] of Wt) if (!/^#[0-9a-f]{6}$/i.test(s[h] || "")) throw new Error("Choose a valid colour for each swatch.");
  return { ...n, id: i, label: d, ...Object.fromEntries(Wt.map(([h]) => [h, s[h]])) };
}
function Cr(n) {
  const { root: r } = n, s = r.ownerDocument, i = (l, w, x) => {
    const a = s.createElement(l);
    return w !== void 0 && (a.textContent = w), x && (a.className = x), a;
  }, d = r.querySelector('[data-control="theme"]'), h = r.querySelector('[data-panel="themes"]'), u = i("div", void 0, "slide-menu-options slide-theme-controls"), y = i("button", "Themes", "btn-small");
  y.title = "Choose and customise presentation themes", y.dataset.control = "open-themes", u.append(y, d), h?.remove(), r.querySelectorAll(".slide-menu-bar")[1].append(u);
  let k = !1, f = null, g = 0;
  function v() {
    if (!(k || !n.current()))
      try {
        let ae = function() {
          C.replaceChildren();
          for (const xe of n.themes()) {
            const Le = i("option", xe.label);
            Le.value = xe.id, C.append(Le);
          }
          C.value = n.theme().id;
        }, le = function() {
          T.replaceChildren();
          for (const [xe, Le] of Wt) {
            const qe = i("span");
            qe.style.backgroundColor = M[xe].value, qe.title = Le, T.append(qe);
          }
        }, Ce = function() {
          V = n.theme(), re = JSON.stringify(V);
          for (const [xe] of Wt) M[xe].value = V[xe];
          ae(), le();
        };
        f?.close();
        const l = ++g, w = n.capture(), x = i("div", void 0, "clist-slides slide-insert-picker slide-theme-picker"), a = i("h2", "Themes"), A = i("label", "Presentation theme"), C = i("select"), T = i("div", void 0, "theme-preview");
        C.dataset.control = "modal-theme", A.append(C);
        const b = i("p");
        b.setAttribute("role", "status"), b.dataset.control = "theme-feedback";
        const I = i("button", "Save current slide as a new design", "btn-small");
        I.disabled = !n.canSaveLayout(), I.title = "Save the current slide as a new slide design", I.dataset.control = "save-slide-design";
        const U = i("h3", "Save a new colour theme"), Z = i("label", "Theme name"), W = i("input");
        W.type = "text", W.maxLength = 120, W.dataset.control = "theme-name", Z.append(W);
        const ee = i("div", void 0, "slide-theme-colours"), M = {};
        for (const [xe, Le] of Wt) {
          const qe = i("label", Le), Ie = i("input");
          Ie.type = "color", Ie.dataset.themeColour = xe, qe.append(Ie), ee.append(qe), M[xe] = Ie;
        }
        const X = i("div", void 0, "slide-picker-actions"), G = i("button", "Save as new theme", "btn-small"), Y = i("button", "Close", "btn-small btn-secondary");
        G.title = "Save and apply a new colour theme in this presentation", G.dataset.control = "save-theme", Y.title = "Close Themes", X.append(Y);
        const oe = i("div", void 0, "slide-theme-columns"), ne = i("section"), L = i("section");
        ne.dataset.control = "colour-themes", L.dataset.control = "slide-designs";
        const F = i("ul");
        F.dataset.control = "slide-design-list";
        for (const xe of n.designs()) {
          const Le = i("li", xe.label);
          F.append(Le);
        }
        ne.append(i("h3", "Colour Themes"), A, T, U, Z, ee, G), L.append(i("h3", "Slide designs"), F, i("p", "Slide designs can be selected when creating a new slide."), I), oe.append(ne, L), x.append(a, oe, b, X);
        let V = n.theme(), re = JSON.stringify(V);
        Ce();
        const me = n.openModal(x);
        f = me;
        const ze = () => !k && l === g && w() && me.current(), $e = (xe) => {
          console.error("Slides themes:", xe), me.current() && (b.textContent = xe.message || String(xe));
        }, Ze = () => {
          if (!ze()) throw new Error("The presentation changed. Close and reopen Themes.");
          if (JSON.stringify(n.theme()) !== re) throw new Error("The theme changed elsewhere. Close and reopen Themes before saving.");
        };
        for (const xe of Object.values(M)) xe.addEventListener("input", () => {
          ze() && le();
        });
        C.addEventListener("change", () => {
          try {
            Ze(), n.apply(C.value), Ce(), b.textContent = "Theme applied.";
          } catch (xe) {
            $e(xe);
          }
        }), G.addEventListener("click", () => {
          try {
            Ze(), n.save(Er(V, W.value, Object.fromEntries(Object.entries(M).map(([xe, Le]) => [xe, Le.value])), "custom-" + crypto.randomUUID())), Ce(), W.value = "", b.textContent = "Theme saved in this presentation.";
          } catch (xe) {
            $e(xe);
          }
        }), I.addEventListener("click", () => {
          try {
            Ze(), me.close(), n.saveLayout();
          } catch (xe) {
            $e(xe);
          }
        }), Y.addEventListener("click", () => {
          l === g && (g++, me.close());
        });
      } catch (l) {
        console.error("Slides themes:", l), n.error(l);
      }
  }
  return y.addEventListener("click", v), { destroy() {
    k = !0, g++, f?.close(), u.remove();
  } };
}
function Ar(n, r, s, i) {
  return s === "crop" ? { imageFit: "cover", cropImageWidth: i.width, cropImageHeight: i.height } : {
    imageFit: "cover",
    cropImageWidth: i.width * r.width / n.width,
    cropImageHeight: i.height * r.height / n.height,
    aspectRatio: r.width / r.height
  };
}
function Mr(n, r, s) {
  const i = n.ownerDocument, d = i.createElement("div");
  d.className = "slide-menu-options", d.dataset.control = "image-handle-mode", d.hidden = !0, d.setAttribute("role", "group"), d.setAttribute("aria-label", "Image handle behavior");
  let h = "resize", u = !1;
  const y = ["resize", "crop"].map((f) => {
    const g = i.createElement("button");
    return g.className = "btn-small", g.textContent = f === "resize" ? "Resize" : "Crop", g.dataset.imageHandleMode = f, g.title = f === "resize" ? "Handles resize the image" : "Handles crop the image", g.addEventListener("click", () => {
      u || d.hidden || !r() || (h = f, k(), s());
    }), d.append(g), g;
  });
  function k() {
    n.dataset.imageHandleMode = h, y.forEach((f) => {
      const g = f.dataset.imageHandleMode === h;
      f.setAttribute("aria-pressed", String(g)), f.className = g ? "btn-small" : "btn-small btn-secondary";
    });
  }
  return n.querySelectorAll(".slide-menu-bar")[1].append(d), k(), {
    get mode() {
      return h;
    },
    update(f, g) {
      d.hidden = !f, y.forEach((v) => v.disabled = !g);
    },
    destroy() {
      u = !0, d.remove();
    }
  };
}
function Lr(n, r, s, i, d = 0, h = {}) {
  const u = d * Math.PI / 180, y = Math.cos(u), k = Math.sin(u), f = s * y + i * k, g = -s * k + i * y, v = r === "left" || r === "right", l = r === "left" || r === "top", w = v ? "width" : "height", x = v ? f : g, a = v ? h.minWidth ?? 1 : h.minHeight ?? 1, A = v ? h.maxWidth ?? 1 / 0 : h.maxHeight ?? 1 / 0, C = Math.max(a, Math.min(A, n[w] + (l ? -x : x))), T = (C - n[w]) * (l ? -1 : 1) / 2, b = v ? T * y : -T * k, I = v ? T * k : T * y, U = v ? C : n.width, Z = v ? n.height : C;
  return {
    x: n.x + (n.width - U) / 2 + b,
    y: n.y + (n.height - Z) / 2 + I,
    width: U,
    height: Z
  };
}
function Co(n, r) {
  return ((Math.round((Number(n) || 0) + r) + 180) % 360 + 360) % 360 - 180;
}
const Nr = `
    <header class="toolbar">
      <div class="tools">
        <button class="btn-small" data-control="undo" title="Undo (Ctrl+Z)">Undo</button>
        <button class="btn-small" data-control="redo" title="Redo (Ctrl+Y or Ctrl+Shift+Z)">Redo</button>
        <button class="btn-small" data-control="add-text" title="Add a text box">+ Text box</button>
        <span data-control="shape-tools" class="shape-tools"></span>
        <button class="btn-small" data-control="add-image" title="Add an image to this slide">+ Image</button><input data-control="image-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden />
        <button class="btn-small" data-control="cut-objects" title="Cut selected objects (Ctrl+X outside text editing)">Cut objects</button><button class="btn-small" data-control="copy-objects" title="Copy selected objects (Ctrl+C outside text editing)">Copy objects</button><button class="btn-small" data-control="paste-objects" title="Paste copied objects on this slide (Ctrl+V outside text editing)">Paste objects</button>
        <button class="btn-small" data-control="duplicate" title="Duplicate selected box">Duplicate</button>
        <button class="btn-small" data-control="delete" title="Delete selected objects">Delete</button>
        <button class="btn-small" data-control="bring-forward" title="Move selected object forward one layer">Bring forward</button>
        <button class="btn-small" data-control="send-backward" title="Move selected object backward one layer">Send backward</button>
        <button data-control="copy-format" title="Copy formatting from the selected text box or shape" class="btn-small">Copy formatting</button><button data-control="paste-format" title="Apply copied formatting to selected text boxes or shapes" class="btn-small">Apply formatting</button><span class="rule"></span>
        <button class="btn-small" data-control="bold" title="Bold selected text"><b>B</b></button>
        <button class="btn-small" data-control="italic" title="Italic selected text"><i>I</i></button>
        <button class="btn-small" data-control="edit-link" title="Add or edit a link on selected text">Link</button><button class="btn-small" data-control="remove-link" title="Remove link from selected text">Remove link</button>
        <button class="btn-small" data-control="bullet-list" title="Toggle bullet list">Bullets</button>
        <button class="btn-small" data-control="ordered-list" title="Toggle numbered list">Numbered list</button>
        <span class="rule"></span>
        <button class="btn-small" data-control="presenter-view" title="Open presenter view with previews, notes and timer">Presenter view</button><button class="btn-small" data-control="present" title="Present slides full screen">Present</button>
      </div>
<div class="canvas-zoom" role="group" aria-label="Canvas zoom"><button class="btn-small btn-secondary" data-control="zoom-out" title="Zoom out" aria-label="Zoom out">−</button><select data-control="canvas-zoom" title="Canvas zoom" aria-label="Canvas zoom"><option value="fit">Fit</option><option value="25">25%</option><option value="50">50%</option><option value="75">75%</option><option value="100">100%</option><option value="125">125%</option><option value="150">150%</option><option value="200">200%</option></select><button class="btn-small btn-secondary" data-control="zoom-in" title="Zoom in" aria-label="Zoom in">+</button><button class="btn-small btn-secondary" data-control="zoom-fit" title="Fit the whole slide in the canvas">Fit slide</button></div>
      <span data-control="connection-status" class="status">Local only</span>
    </header>

    <section class="workspace">
      <aside class="rail"><div class="slide-create-actions"><button class="btn-small" data-control="add-slide" title="Add a slide">Add slide</button><button class="btn-small" data-control="duplicate-slide" title="Duplicate the current slide">Duplicate</button></div><div data-control="slide-list" class="slide-list" aria-label="Slides"></div><div class="slide-actions"><button class="btn-small btn-secondary" data-control="delete-slide" title="Delete selected slide">Delete</button></div></aside>
      <div class="canvas-space">

        <div class="canvas-viewport" data-control="canvas-viewport" tabindex="0" aria-label="Scrollable slide canvas"><div class="canvas-stage"><div data-control="slide" class="slide" aria-label="Editable 16:9 slide"></div></div></div>
        <label class="speaker-notes">Speaker notes<textarea data-control="speaker-notes" rows="4" title="Speaker notes for the current slide" placeholder="Notes for this slide"></textarea></label>
      </div>
      <aside class="inspector" aria-label="Slide controls" tabindex="0"><details class="control-section" data-panel="themes"><summary>Themes</summary><div class="control-section-body"><label>Presentation theme<select data-control="theme" title="Theme defaults for the whole presentation"></select></label><div data-control="theme-preview" class="theme-preview" aria-hidden="true"></div><p class="helper">Applies to every slide. Individual font, colour and background choices are preserved.</p></div></details><details class="control-section" data-panel="layouts"><summary>Layouts</summary><div class="control-section-body"><label class="slide-layout-label">New slide layout<select data-control="slide-layout" title="Layout for the next slide"></select></label><div class="saved-layout-actions"><button class="btn-small" data-control="rename-layout" title="Rename selected saved layout">Rename layout</button><button class="btn-small btn-secondary" data-control="delete-layout" title="Delete selected saved layout">Delete layout</button></div><p data-control="saved-layout-hint" class="helper" role="status"></p><button class="btn-small" data-control="save-layout" title="Save the current slide design as a layout">Save design as layout</button></div></details><details class="control-section" data-panel="text"><summary>Text</summary><div class="control-section-body"><button class="btn-small" data-control="fit-text" title="Reduce the selected text boxes’ font size until their text fits">Fit text</button><p class="helper" data-control="text-overflow-status" role="status" aria-live="polite"></p><div class="text-format-controls"><label>Font family<select data-control="font-family" title="Font family for the selected text box"><option value="system">System default</option><option value="arial">Arial</option><option value="verdana">Verdana</option><option value="georgia">Georgia</option><option value="times">Times New Roman</option><option value="courier">Courier New</option></select></label><label>Font size (px)<input data-control="font-size" type="number" min="8" max="200" step="1" value="33" title="Font size for the selected text box" /></label><label>Text colour<input data-control="text-colour" type="color" value="#202b3d" title="Text colour for the selected text box" /></label><label>Alignment<select data-control="text-align" title="Alignment for the selected text box"><option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option><option value="justify">Justify</option></select></label></div></div></details><details class="control-section" data-panel="appearance"><summary>Fill and border</summary><div class="control-section-body"><div class="text-format-controls"><label><input data-control="fill-enabled" type="checkbox" title="Enable text box fill" /> Fill</label><label>Fill colour<input data-control="fill-colour" type="color" value="#ffffff" title="Text box fill colour" /></label><label><input data-control="border-enabled" type="checkbox" title="Enable text box border" /> Border</label><label>Border colour<input data-control="border-colour" type="color" value="#202b3d" title="Text box border colour" /></label><label>Border width (px)<input data-control="border-width" type="number" min="1" max="20" step="1" value="2" title="Text box border width" /></label></div></div></details><details class="control-section" data-panel="images"><summary>Image</summary><div class="control-section-body"><label><input data-control="keep-aspect-ratio" type="checkbox" title="Keep image proportions when resizing" checked /> Keep aspect ratio (images)</label><label>Image description (alt text)<textarea data-control="image-description" rows="3" maxlength="2000" title="Description of the selected image" aria-describedby="slide-image-description-help"></textarea></label><p class="helper" id="slide-image-description-help">Describe the image for someone who cannot see it. Leave blank for a decorative image.</p><div class="image-crop-controls"><button class="btn-small" data-control="crop-image" title="Crop the image directly on the slide">Crop image</button><button class="btn-small" data-control="replace-image" title="Replace selected image while preserving its frame and position">Replace image</button><input data-control="replace-image-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden /><label>Image mode<select data-control="image-fit" title="Show the whole image or crop to fill the frame"><option value="contain">Fit (whole image)</option><option value="cover">Fill (crop)</option></select></label><p class="helper">Choose Crop image or double-click an image, adjust the rectangle, then choose Done.</p></div></div></details><details class="control-section" data-panel="arrange"><summary>Arrange</summary><div class="control-section-body"><div class="object-group-controls"><button class="btn-small" data-control="group-objects" title="Group selected objects so they select and move together">Group</button><button class="btn-small" data-control="ungroup-objects" title="Ungroup selected objects">Ungroup</button></div><div class="object-lock-controls"><button class="btn-small" data-control="lock-objects" title="Lock selected objects against movement, resizing and deletion">Lock</button><button class="btn-small" data-control="unlock-objects" title="Unlock selected objects">Unlock</button></div><div class="object-alignment"><p>Align selected objects</p><button class="btn-small" data-control="align-left" title="Align selected objects: left">Left</button><button class="btn-small" data-control="align-center" title="Align selected objects: centre">Centre</button><button class="btn-small" data-control="align-right" title="Align selected objects: right">Right</button><button class="btn-small" data-control="align-top" title="Align selected objects: top">Top</button><button class="btn-small" data-control="align-middle" title="Align selected objects: middle">Middle</button><button class="btn-small" data-control="align-bottom" title="Align selected objects: bottom">Bottom</button></div><div class="object-distribution"><p>Equal spacing (select 3 or more)</p><button class="btn-small" data-control="distribute-horizontal" title="Equal horizontal gaps; keep outermost objects in place">Distribute horizontally</button><button class="btn-small" data-control="distribute-vertical" title="Equal vertical gaps; keep outermost objects in place">Distribute vertically</button><p data-control="distribution-status" class="helper" role="status" aria-live="polite"></p></div></div></details><details class="control-section" data-panel="slide"><summary>Slide</summary><div class="control-section-body"><label>Background colour<input data-control="slide-background" type="color" value="#ffffff" title="Background colour for the current slide" /></label></div></details><details class="control-section" data-panel="collaboration"><summary>Collaboration</summary><div class="control-section-body"><label>Hocuspocus WebSocket URL<input data-control="server-url" placeholder="ws://localhost:1234" autocomplete="off" /></label><label>Document name<input data-control="doc-name" autocomplete="off" /></label><label>Auth token (optional)<input data-control="token" type="password" autocomplete="off" /></label><button class="btn-small" data-control="connect">Connect</button><p class="helper">Open this page in two tabs with the same URL and document name to test live collaboration.</p></div></details></aside>
    </section>
<footer hidden class="slide-editor-info" aria-label="Slide information"><div class="canvas-top"><span data-control="slide-label">Slide 1</span><span class="hint">Drag empty slide space to select. Shift adds. Alt bypasses snapping.</span></div></footer>
<div class="presentation-controls" data-control="presentation-controls" hidden><button class="btn-small" data-control="previous-slide" title="Previous slide">Previous</button><span data-control="presentation-position" aria-live="polite"></span><button class="btn-small" data-control="next-slide" title="Next slide">Next</button><button class="btn-small" data-control="presentation-presenter-view" title="Open presenter view">Presenter view</button><button class="btn-small btn-secondary" data-control="exit-presentation" title="Return to editing">Exit presentation</button><span data-control="presentation-status" role="status"></span></div>`;
function jr(n, r, s) {
  const i = n.ownerDocument || n, d = s.schedule || setTimeout, h = s.unschedule || clearTimeout;
  let u = null;
  const y = () => {
    u && h(u.timer), u = null, i.removeEventListener("pointermove", k, !0), i.removeEventListener("pointerup", f, !0), i.removeEventListener("pointercancel", f, !0), i.removeEventListener("pointerdown", y, !0), i.removeEventListener("visibilitychange", y), n.ownerDocument?.defaultView?.removeEventListener("blur", y);
  }, k = (v) => {
    u && v.pointerId === u.pointerId && Math.hypot(v.clientX - u.clientX, v.clientY - u.clientY) > 5 && y();
  }, f = (v) => {
    v.pointerId === u?.pointerId && y();
  }, g = (v) => {
    if (y(), !(!s.current() || v.button !== 0 || v.isPrimary === !1 || v.target === r)) {
      if (s.text() && v.target.closest?.(".text-content")) {
        s.select(!1);
        const l = {
          button: 0,
          pointerId: v.pointerId,
          clientX: v.clientX,
          clientY: v.clientY,
          currentTarget: n,
          preventDefault() {
          },
          stopPropagation() {
          }
        };
        u = { ...l, timer: d(() => {
          y(), !(!s.current() || !n.isConnected) && s.move(l);
        }, 450) }, i.addEventListener("pointermove", k, !0), i.addEventListener("pointerup", f, !0), i.addEventListener("pointercancel", f, !0), i.addEventListener("pointerdown", y, !0), i.addEventListener("visibilitychange", y), n.ownerDocument?.defaultView?.addEventListener("blur", y);
        return;
      }
      if (v.shiftKey) {
        v.preventDefault(), v.stopPropagation(), s.select(!0), s.focus();
        return;
      }
      s.move(v);
    }
  };
  return n.addEventListener("pointerdown", g), () => {
    y(), n.removeEventListener("pointerdown", g);
  };
}
const It = 0.02, ht = (n, r, s) => Math.max(r, Math.min(s, Number(n) || 0));
function Xt(n = {}) {
  n ||= {};
  const r = ht(n.width ?? 1, It, 1), s = ht(n.height ?? 1, It, 1);
  return { x: ht(n.x, 0, 1 - r), y: ht(n.y, 0, 1 - s), width: r, height: s };
}
function Ao(n, r, s, i) {
  if (n = Xt(n), r === "move") return { ...n, x: ht(n.x + s, 0, 1 - n.width), y: ht(n.y + i, 0, 1 - n.height) };
  let d = n.x, h = n.y, u = d + n.width, y = h + n.height;
  return r.includes("w") && (d = ht(d + s, 0, u - It)), r.includes("e") && (u = ht(u + s, d + It, 1)), r.includes("n") && (h = ht(h + i, 0, y - It)), r.includes("s") && (y = ht(y + i, h + It, 1)), { x: d, y: h, width: u - d, height: y - h };
}
function Fn(n, r, s) {
  return n = Xt(n), {
    width: r * n.width,
    height: s * n.height,
    imageFit: "cover",
    cropImageWidth: r,
    cropImageHeight: s,
    cropX: n.width < 1 ? 100 * n.x / (1 - n.width) : 50,
    cropY: n.height < 1 ? 100 * n.y / (1 - n.height) : 50,
    aspectRatio: r * n.width / (s * n.height)
  };
}
function zr(n, r) {
  if (n.get("imageFit") !== "cover") return Xt();
  const s = Number(n.get("cropImageWidth")) || Math.max(n.get("width"), n.get("height") * r), i = Number(n.get("cropImageHeight")) || s / r, d = Math.min(1, n.get("width") / s), h = Math.min(1, n.get("height") / i);
  return Xt({ width: d, height: h, x: (1 - d) * (Number.isFinite(Number(n.get("cropX"))) ? Number(n.get("cropX")) : 50) / 100, y: (1 - h) * (Number.isFinite(Number(n.get("cropY"))) ? Number(n.get("cropY")) : 50) / 100 });
}
function Po({ container: n, source: r, ratio: s, initial: i, current: d = () => !0, onDone: h, onCancel: u, actionsContainer: y = n }) {
  const k = n.ownerDocument;
  let f = Xt(i), g = null, v = !1;
  const l = k.createElement("div");
  l.className = "slide-crop-stage", l.style.aspectRatio = String(s);
  const w = k.createElement("img");
  w.src = r, w.alt = "Image to crop", w.draggable = !1;
  const x = k.createElement("div");
  x.className = "slide-crop-rectangle", x.tabIndex = 0, x.dataset.control = "crop-rectangle", x.setAttribute("role", "group"), x.setAttribute("aria-label", "Crop area. Arrow keys move; Shift plus arrows resizes.");
  for (const I of ["nw", "ne", "sw", "se"]) {
    const U = k.createElement("span");
    U.className = "slide-crop-handle " + I, U.dataset.corner = I, U.setAttribute("aria-hidden", "true"), x.append(U);
  }
  const a = k.createElement("div");
  a.className = "slide-picker-actions";
  const A = k.createElement("button"), C = k.createElement("button");
  A.className = "btn-small", A.textContent = "Done", A.title = "Apply the selected crop", A.dataset.control = "crop-done", C.className = "btn-small btn-secondary", C.textContent = "Cancel crop", C.title = "Cancel cropping", C.dataset.control = "crop-cancel", a.append(A, C), l.append(w, x), n.append(l), y.append(a);
  const T = () => {
    x.style.left = f.x * 100 + "%", x.style.top = f.y * 100 + "%", x.style.width = f.width * 100 + "%", x.style.height = f.height * 100 + "%";
  }, b = () => {
    g && x.hasPointerCapture?.(g.id) && x.releasePointerCapture(g.id), g = null;
  };
  return x.addEventListener("pointerdown", (I) => {
    if (v || !d() || I.isPrimary === !1 || I.button !== 0 || g) return;
    const U = l.getBoundingClientRect();
    !U.width || !U.height || (I.preventDefault(), I.stopPropagation(), g = { id: I.pointerId, x: I.clientX, y: I.clientY, rect: { ...f }, handle: I.target.dataset.corner || "move", bounds: U }, x.setPointerCapture?.(I.pointerId), x.focus({ preventScroll: !0 }));
  }), x.addEventListener("pointermove", (I) => {
    if (!(!g || I.pointerId !== g.id)) {
      if (!d()) {
        b();
        return;
      }
      I.preventDefault(), I.stopPropagation(), f = Ao(g.rect, g.handle, (I.clientX - g.x) / g.bounds.width, (I.clientY - g.y) / g.bounds.height), T();
    }
  }), x.addEventListener("pointerup", b), x.addEventListener("pointercancel", () => {
    g && (f = g.rect, T()), b();
  }), x.addEventListener("keydown", (I) => {
    v || !d() || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(I.key) || (I.preventDefault(), I.stopPropagation(), f = Ao(f, I.shiftKey ? "se" : "move", I.key === "ArrowLeft" ? -0.01 : I.key === "ArrowRight" ? 0.01 : 0, I.key === "ArrowUp" ? -0.01 : I.key === "ArrowDown" ? 0.01 : 0), T());
  }), A.addEventListener("click", () => {
    v || (b(), d() ? h({ ...f }) : u());
  }), C.addEventListener("click", () => {
    v || (b(), u());
  }), T(), { get rect() {
    return { ...f };
  }, destroy() {
    v = !0, b(), l.remove(), a.remove();
  } };
}
function Ir(n) {
  const r = n.root.ownerDocument;
  let s = 0, i = !1, d = null;
  const h = (f, g, v) => {
    const l = r.createElement(f);
    return g !== void 0 && (l.textContent = g), v && (l.className = v), l;
  };
  function u(f) {
    if (i) throw new Error("This slide editor is closed.");
    const g = ++s, v = n.capture();
    if (!v()) throw new Error("The destination slide is no longer active.");
    d?.close();
    const l = h("div", void 0, "clist-slides slide-insert-picker"), w = h("h2", f), x = h("div"), a = h("p"), A = h("div", void 0, "slide-picker-actions");
    a.setAttribute("role", "status"), a.dataset.control = "picker-feedback";
    const C = h("button", "Cancel", "btn-small btn-secondary");
    C.title = "Cancel insertion", l.append(w, x, a, A), A.append(C);
    const T = n.openModal(l);
    d = T;
    const b = () => !i && s === g && v() && T.current();
    return C.addEventListener("click", () => {
      s === g && (s++, T.close());
    }), { body: l, content: x, actions: A, current: b, error: (U) => {
      n.log(U), b() && (a.textContent = U.message || String(U));
    }, close: T.close };
  }
  function y() {
    const f = u("Choose a shape"), g = h("div", void 0, "slide-shape-grid");
    f.content.append(g);
    for (const v of n.shapes) {
      const l = h("div", void 0, "slide-shape-tile"), w = r.createElementNS("http://www.w3.org/2000/svg", "svg");
      w.setAttribute("viewBox", v.viewBox.join(" ")), w.setAttribute("aria-hidden", "true"), w.setAttribute("fill", "none"), w.setAttribute("stroke", "currentColor"), w.setAttribute("stroke-width", String(Math.max(v.viewBox[2], v.viewBox[3]) / 45));
      for (const a of v.elements) {
        const A = r.createElementNS("http://www.w3.org/2000/svg", a.tag);
        for (const [C, T] of Object.entries(a.attributes)) A.setAttribute(C, String(T));
        A.setAttribute("fill", "none"), w.append(A);
      }
      const x = h("button", void 0, "clist-action-btn btn-small slide-shape-choice");
      x.title = "Insert " + v.label, x.setAttribute("aria-label", v.label), x.dataset.shape = v.id, x.append(w), x.addEventListener("click", () => {
        if (f.current())
          try {
            n.insertShape(v.id), f.close();
          } catch (a) {
            f.error(a);
          }
      }), l.append(x), g.append(l);
    }
    return f.body;
  }
  function k() {
    const f = u("Insert image"), g = h("div", void 0, "slide-picker-actions"), v = h("button", "Choose image file", "btn-small"), l = h("button", "Image libraries", "btn-small btn-secondary");
    v.title = "Choose a PNG, JPEG, GIF or WebP image", l.disabled = !0, l.title = "Image libraries are not available yet";
    const w = h("input");
    w.type = "file", w.accept = "image/png,image/jpeg,image/gif,image/webp", w.hidden = !0, w.dataset.control = "picker-file";
    const x = h("p", "Image library connections can be added here in the future.");
    g.append(v, l, w), f.content.append(g, x);
    const a = h("div", void 0, "slide-image-preview"), A = h("div", void 0, "slide-image-fields");
    a.hidden = A.hidden = !0;
    const C = h("label", "Description (alt text)"), T = h("input");
    T.type = "text", T.maxLength = 2e3, T.dataset.control = "picker-alt", C.append(T), A.append(C);
    const b = h("button", "Insert image", "btn-small"), I = h("button", "Adjust crop", "btn-small");
    b.title = "Insert this image", b.disabled = !0, b.dataset.control = "picker-insert", I.title = "Adjust the crop rectangle", I.hidden = !0, I.dataset.control = "picker-adjust-crop", f.actions.insertBefore(b, f.actions.firstElementChild), f.actions.insertBefore(I, b), f.content.append(a, A);
    let U = null, Z = 0, W = !1, ee = null, M = null;
    function X() {
      const oe = Math.min(1, 800 / U.image.naturalWidth, 500 / U.image.naturalHeight);
      return { width: U.image.naturalWidth * oe, height: U.image.naturalHeight * oe };
    }
    function G(oe) {
      ee?.destroy(), ee = null, M = oe, a.textContent = "";
      const ne = X(), L = Fn(oe, ne.width, ne.height), F = h("div", void 0, "slide-cropped-preview"), V = h("img");
      F.style.aspectRatio = L.width + "/" + L.height, F.style.width = "min(100%, " + Math.min(640, 340 * L.width / L.height) + "px)", V.src = U.source, V.alt = "Cropped image preview", V.style.width = 100 / oe.width + "%", V.style.height = 100 / oe.height + "%", V.style.left = -100 * oe.x / oe.width + "%", V.style.top = -100 * oe.y / oe.height + "%", F.append(V), a.append(F), b.disabled = !1, I.hidden = !1;
    }
    function Y() {
      !f.current() || !U || W || (ee?.destroy(), a.textContent = "", b.disabled = !0, I.hidden = !0, a.style.width = "min(100%, " + Math.min(640, 340 * U.image.naturalWidth / U.image.naturalHeight) + "px)", ee = Po({
        container: a,
        source: U.source,
        ratio: U.image.naturalWidth / U.image.naturalHeight,
        initial: M,
        current: f.current,
        onDone: G,
        onCancel: () => G(M || { x: 0, y: 0, width: 1, height: 1 })
      }));
    }
    return I.addEventListener("click", Y), v.addEventListener("click", () => {
      f.current() && !W && w.click();
    }), w.addEventListener("change", async () => {
      if (!f.current() || W || !w.files?.[0]) return;
      const oe = ++Z, ne = w.files[0];
      U = null, M = null, ee?.destroy(), ee = null, b.disabled = !0, I.hidden = !0, a.hidden = A.hidden = !0;
      try {
        const L = await n.readImage(ne);
        if (!f.current() || oe !== Z) return;
        U = L, T.value = ne.name, a.hidden = A.hidden = !1, Y();
      } catch (L) {
        oe === Z && f.error(L);
      } finally {
        oe === Z && (w.value = "");
      }
    }), b.addEventListener("click", () => {
      if (!(!f.current() || !U || !M || ee || W)) {
        W = !0, b.disabled = !0;
        try {
          const oe = X(), ne = Fn(M, oe.width, oe.height);
          n.insertImage({ ...U, ...ne, alt: T.value.slice(0, 2e3) }), f.close();
        } catch (oe) {
          f.error(oe), W = !1, b.disabled = !1;
        }
      }
    }), f.body;
  }
  return { shape: y, image: k, destroy() {
    i = !0, s++, d?.close(), d = null;
  } };
}
function Dr(n, r = () => !0, s = null) {
  const i = n.ownerDocument, d = n.querySelector(".toolbar"), h = n.querySelector(".tools"), u = i.createElement("div");
  u.className = "slide-menu-bar tools", h.className = "slide-menu-bar tools", u.setAttribute("aria-label", "Slide menu"), h.setAttribute("aria-label", "Slide menu options"), d.insertBefore(u, h);
  let y = !1, k = "new";
  const f = i.createElement("div");
  f.className = "slide-menu-options", f.dataset.menuGroup = "insert";
  const g = i.createElement("button");
  g.className = "btn-small", g.textContent = "Insert", g.title = "Insert options", g.dataset.menu = "insert";
  const v = i.createElement("div");
  v.className = "slide-menu-options", v.dataset.menuGroup = "new";
  for (const W of ["add-slide", "duplicate-slide"]) {
    const ee = n.querySelector('[data-control="' + W + '"]');
    ee && (W === "add-slide" && (ee.textContent = "Blank Slide", ee.title = "Blank Slide"), v.append(ee));
  }
  const l = i.createElement("button");
  l.className = "btn-small", l.textContent = "New Slide", l.title = "New Slide options", l.dataset.menu = "new";
  const w = (W) => y || !r() || !["new", "insert"].includes(W) ? !1 : (k = W, v.hidden = W !== "new", f.hidden = W !== "insert", l.setAttribute("aria-pressed", String(W === "new")), g.setAttribute("aria-pressed", String(W === "insert")), n.dataset.slideMenu = W, !0);
  l.addEventListener("click", () => w("new")), u.append(l);
  for (const W of [...h.children]) u.append(W);
  h.append(v, f), g.addEventListener("click", () => w("insert")), u.insertBefore(g, l.nextSibling);
  const x = i.createElement("button");
  x.className = "btn-small", x.textContent = "Shape", x.title = "Choose a shape", x.dataset.control = "choose-shape", f.append(x);
  for (const [W, ee] of [["add-image", "Image"], ["add-text", "Text"]]) {
    const M = n.querySelector('[data-control="' + W + '"]');
    M && (M.className = "btn-small", M.textContent = ee, f.append(M));
  }
  const a = n.querySelector('[data-control="shape-tools"]');
  a && (a.hidden = !0, f.append(a)), x.addEventListener("click", () => {
    !y && r() && k === "insert" && s?.();
  });
  const A = i.createElement("button");
  A.className = "btn-small", A.textContent = "Slide Design", A.title = "Choose a design for the next slide", A.dataset.control = "choose-template";
  const C = n.querySelector('[data-control="slide-layout"]'), T = C?.parentNode;
  v.append(A), C && (C.hidden = !0, v.append(C), T?.classList.contains("slide-layout-label") && T.remove()), A.addEventListener("click", () => {
    !y && r() && C && (C.hidden = !C.hidden, C.hidden || (C.selectedIndex = -1, C.focus()));
  });
  const b = () => {
    y || !r() || k !== "new" || C.hidden || !C.value || (n.querySelector('[data-control="add-slide"]')?.click(), C.hidden = !0);
  };
  C?.addEventListener("change", b), n.querySelector(".slide-create-actions")?.remove();
  const I = n.querySelector(".canvas-zoom");
  I && u.append(I);
  const U = [...u.children].filter((W) => W.classList.contains("rule")).at(-1);
  if (U) {
    const W = i.createElement("div");
    W.className = "slide-menu-right";
    let ee = U.nextElementSibling;
    for (; ee; ) {
      const M = ee.nextElementSibling;
      W.append(ee), ee = M;
    }
    u.append(W);
  }
  const Z = n.querySelector('[data-control="connection-status"]');
  return Z && n.querySelector(".slide-editor-info")?.append(Z), w("new"), { choose: w, get active() {
    return k;
  }, destroy() {
    y = !0, C?.removeEventListener("change", b);
  } };
}
const Mo = [
  ["slide", "View slide only"],
  ["notes", "Slide + notes"],
  ["outline", "Outline"],
  ["sorter", "Slide sorter"]
];
function Tr({ root: n, getSlides: r, selectSlide: s, canChange: i = () => !0 }) {
  const d = n.ownerDocument;
  let h = "slide", u = !1;
  const y = d.createElement("label"), k = d.createElement("select");
  y.className = "slide-view-picker", k.dataset.control = "slide-view", k.title = "Choose slide editor view", k.setAttribute("aria-label", "Slide editor view");
  for (const [C, T] of Mo) {
    const b = d.createElement("option");
    b.value = C, b.textContent = T, k.append(b);
  }
  y.append(k);
  const f = n.querySelector(".tools");
  f.insertBefore(y, f.firstElementChild || null);
  const g = d.createElement("section");
  g.className = "slide-outline", g.setAttribute("aria-label", "Presentation outline"), n.querySelector(".workspace").append(g);
  const v = n.querySelector('[data-control="slide-list"]'), l = /* @__PURE__ */ new Map();
  function w() {
    if (u || h !== "outline") return;
    const C = r(), T = new Set(C.map((I) => I.id));
    for (const [I, U] of l) T.has(I) || (U.section.remove(), l.delete(I));
    let b = g.firstElementChild;
    C.forEach((I, U) => {
      let Z = l.get(I.id);
      if (!Z) {
        const ee = d.createElement("section"), M = d.createElement("button"), X = d.createElement("div");
        M.className = "btn-small", M.title = "Select this slide", X.className = "slide-outline-text", M.addEventListener("click", () => {
          !u && i() && s(I.id);
        }), ee.append(M, X), Z = { section: ee, button: M, text: X }, l.set(I.id, Z);
      }
      Z.button.textContent = "Slide " + (U + 1), Z.button.setAttribute("aria-current", String(I.active));
      const W = I.text || "(No text on this slide)";
      Z.text.textContent !== W && (Z.text.textContent = W), b === Z.section ? b = b.nextElementSibling : g.insertBefore(Z.section, b);
    });
  }
  function x(C) {
    return u || !i() || !Mo.some(([T]) => T === C) ? (k.value = h, !1) : (h = C, n.dataset.slideView = h, k.value = h, v.title = h === "sorter" ? "Drag to reorder. Double-click a slide or press Enter to edit it." : "Slides", w(), !0);
  }
  const a = () => x(k.value), A = (C) => {
    if (h !== "sorter" || !i() || C.type === "keydown" && C.key !== "Enter") return;
    const T = C.target.closest("[data-slide-id]");
    !T || !v.contains(T) || (C.preventDefault(), C.stopPropagation(), s(T.dataset.slideId), x("slide"), k.focus());
  };
  return k.addEventListener("change", a), v.addEventListener("dblclick", A), v.addEventListener("keydown", A, !0), x(h), {
    refresh: w,
    setMode: x,
    get mode() {
      return h;
    },
    focus(C) {
      l.get(C)?.button.focus({ preventScroll: !0 });
    },
    destroy() {
      u = !0, k.removeEventListener("change", a), v.removeEventListener("dblclick", A), v.removeEventListener("keydown", A, !0), y.remove(), g.remove(), l.clear(), delete n.dataset.slideView;
    }
  };
}
function Fr(n, r, s, i = !1) {
  return n.findIndex((d) => i ? s < d.top || s <= d.bottom && r < d.left + d.width / 2 : s < d.top + d.height / 2);
}
function Ro(n) {
  try {
    const r = new URL(n);
    return ["http:", "https:"].includes(r.protocol) ? r.href : "";
  } catch {
    return "";
  }
}
function zn(n) {
  if (!n || typeof n.url != "string") return null;
  const r = Ro(n.url);
  return r ? { ...JSON.parse(JSON.stringify(n)), url: r } : null;
}
function Pr(n, r) {
  if (!n || !["text/html", "text/plain"].includes(n.type) || typeof n.value != "string") throw new Error("Import HTML or plain text into Slides.");
  const s = document.createElement("div");
  if (n.type === "text/html") {
    const i = new DOMParser().parseFromString(n.value, "text/html");
    i.querySelectorAll("script, style, iframe, object, embed, template, form, button, input, select, textarea, .clist-actions, .status-actions, .material-icons").forEach((d) => d.remove());
    for (const d of i.querySelectorAll("img")) d.replaceWith(i.createTextNode(d.alt || ""));
    for (const d of i.body.querySelectorAll("*")) {
      for (const h of [...d.attributes]) h.name !== "href" && d.removeAttribute(h.name);
      if (d.hasAttribute("href")) {
        const h = Ro(d.getAttribute("href"));
        h ? d.setAttribute("href", h) : d.removeAttribute("href");
      }
    }
    s.innerHTML = i.body.innerHTML;
  } else
    for (const i of n.value.split(/\r?\n/)) {
      const d = document.createElement("p");
      d.textContent = i, s.append(d);
    }
  for (const i of r) {
    const d = document.createElement("p"), h = document.createElement("a");
    h.href = i.url, h.textContent = i.title || i.url, d.append(document.createTextNode("Source: "), h), s.append(d);
  }
  if (!s.textContent.trim()) throw new Error("There is no readable text to import.");
  return s.innerHTML;
}
function Rr(n, r = 8, s = 200) {
  let i = Math.ceil(r * 2), d = Math.floor(s * 2), h = i;
  for (; i <= d; ) {
    const u = Math.floor((i + d) / 2);
    n(u / 2) ? (h = u, i = u + 1) : d = u - 1;
  }
  return h / 2;
}
const Oo = (n, r) => Math.max(8, Math.min(200, Math.round(n * r * 2) / 2));
function Or(n, r, s) {
  let i = null, d = !1;
  const h = /* @__PURE__ */ new WeakMap(), u = n.querySelector('[data-control="fit-text"]'), y = n.querySelector('[data-control="text-overflow-status"]');
  function k(a) {
    const A = a.content.querySelector(".tiptap");
    return !!A && A.clientHeight > 0 && (A.scrollHeight > A.clientHeight + 1 || A.scrollWidth > A.clientWidth + 1);
  }
  function f() {
    if (i = null, d) return;
    let a = 0;
    const A = s.selected();
    for (const b of s.views()) {
      if (!b.editor) continue;
      const I = k(b);
      A.includes(b) && (a += Number(I));
      let U = h.get(b.node);
      !U && I && (U = document.createElement("span"), U.className = "text-overflow-badge", U.textContent = "Text overflow", U.title = "Text does not fit in this box. Use Fit text or enlarge the box.", b.node.append(U), h.set(b.node, U)), U && U.hidden === I && (U.hidden = !I);
    }
    const C = s.presenting() || !A.length || A.some((b) => b.box.get("locked") === !0) || !A.some((b) => b.editor);
    u.disabled !== C && (u.disabled = C);
    const T = a ? a + " selected text box" + (a === 1 ? " overflows." : "es overflow.") + " Use Fit text or enlarge the box." : A.some((b) => b.editor) ? "Selected text fits." : "Select a text box to check its fit.";
    y.textContent !== T && (y.textContent = T);
  }
  function g() {
    !d && i === null && (i = requestAnimationFrame(f));
  }
  function v() {
    const a = s.selected();
    if (s.presenting() || a.some((C) => C.box.get("locked") === !0)) return;
    const A = [];
    for (const C of a) {
      if (!C.editor || !C.editor.getText().trim()) continue;
      const T = C.node.style.getPropertyValue("--slide-font-size"), b = s.size(C.box), I = r.getBoundingClientRect().width / 1280;
      if (I <= 0) continue;
      const U = [...C.content.querySelectorAll("[data-slide-text-style][data-font-size]")].map((W) => ({ node: W, style: W.style.cssText, size: Number(W.getAttribute("data-font-size")) }));
      let Z = b;
      try {
        Z = Rr((W) => {
          C.node.style.setProperty("--slide-font-size", W * I + "px");
          for (const ee of U) ee.node.style.setProperty("font-size", Oo(ee.size, W / b) * I + "px", "important");
          return !k(C);
        });
      } finally {
        C.node.style.setProperty("--slide-font-size", T);
        for (const W of U) W.node.style.cssText = W.style;
      }
      Z !== b && A.push({ box: C.box, view: C, size: Z, scale: Z / b });
    }
    s.apply(A), f();
  }
  const l = () => {
    try {
      v();
    } catch (a) {
      console.error("Slides Fit:", a), s.error?.(a);
    }
  };
  u.addEventListener("click", l);
  const w = new MutationObserver(g);
  w.observe(r, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["style", "class"] });
  const x = new ResizeObserver(g);
  return x.observe(r), document.fonts?.addEventListener("loadingdone", g), g(), { schedule: g, destroy() {
    d = !0, i !== null && cancelAnimationFrame(i), w.disconnect(), x.disconnect(), document.fonts?.removeEventListener("loadingdone", g), u.removeEventListener("click", l);
  } };
}
function Br(n, r, s) {
  const i = document.createElement("div");
  i.className = "selection-marquee", i.hidden = !0, i.setAttribute("aria-hidden", "true"), r.append(i);
  let d = null;
  function h(l) {
    const w = r.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1280, (l.clientX - w.left) * 1280 / w.width)), y: Math.max(0, Math.min(720, (l.clientY - w.top) * 720 / w.height)) };
  }
  function u() {
    const l = d;
    d = null, i.hidden = !0, l && r.hasPointerCapture(l.pointer) && r.releasePointerCapture(l.pointer);
  }
  function y() {
    if (!d) return;
    const l = d.original;
    u(), s.select(l);
  }
  function k(l) {
    l.button !== 0 || l.isPrimary === !1 || (y(), d = { start: h(l), clientX: l.clientX, clientY: l.clientY, pointer: l.pointerId, original: s.selected(), additive: l.shiftKey, slide: s.slideId(), moved: !1 }, r.setPointerCapture(l.pointerId));
  }
  function f(l) {
    if (!d || l.pointerId !== d.pointer) return;
    if (s.slideId() !== d.slide) {
      y();
      return;
    }
    if (!d.moved && Math.hypot(l.clientX - d.clientX, l.clientY - d.clientY) < 4) return;
    d.moved = !0, l.preventDefault();
    const w = h(l), x = Math.min(d.start.x, w.x), a = Math.min(d.start.y, w.y), A = Math.abs(w.x - d.start.x), C = Math.abs(w.y - d.start.y);
    Object.assign(i.style, { left: x / 12.8 + "%", top: a / 7.2 + "%", width: A / 12.8 + "%", height: C / 7.2 + "%" }), i.hidden = !1;
    const T = new Set(d.additive ? d.original : []);
    for (const b of s.objects())
      b.x < x + A && b.x + b.width > x && b.y < a + C && b.y + b.height > a && T.add(b.id);
    s.select([...T]);
  }
  function g(l) {
    !d || l.pointerId !== d.pointer || (f(l), u());
  }
  function v(l) {
    d && l.key === "Escape" && (l.preventDefault(), l.stopPropagation(), y());
  }
  return r.addEventListener("pointermove", f), r.addEventListener("pointerup", g), r.addEventListener("pointercancel", y), r.addEventListener("lostpointercapture", y), n.addEventListener("keydown", v, !0), { begin: k, cancel: y, destroy() {
    u(), r.removeEventListener("pointermove", f), r.removeEventListener("pointerup", g), r.removeEventListener("pointercancel", y), r.removeEventListener("lostpointercapture", y), n.removeEventListener("keydown", v, !0), i.remove();
  } };
}
function qr(n, r) {
  const s = (l) => n.querySelector('[data-control="' + l + '"]'), i = s("canvas-viewport"), d = s("slide"), h = s("canvas-zoom"), u = [25, 50, 75, 100, 125, 150, 200];
  let y = "fit", k = 100;
  function f() {
    if (r() || !i.clientWidth || !i.clientHeight) return;
    const l = Math.max(1, i.clientWidth - 48), w = Math.max(1, i.clientHeight - 48);
    y === "fit" && (k = Math.min(100, l / 1280 * 100, w / 720 * 100));
    const x = 1280 * k / 100, a = 720 * k / 100;
    d.style.setProperty("--canvas-slide-width", x + "px"), d.style.setProperty("--slide-text-unit", x / 1280 + "px"), i.style.setProperty("--canvas-stage-width", x + 48 + "px"), i.style.setProperty("--canvas-stage-height", a + 48 + "px"), h.options[0].textContent = "Fit (" + Math.round(k) + "%)", h.value = y, s("zoom-out").disabled = k <= 25, s("zoom-in").disabled = k >= 200;
  }
  function g(l) {
    y = l, y !== "fit" && (k = Number(y)), f(), y === "fit" && (i.scrollLeft = 0, i.scrollTop = 0);
  }
  h.addEventListener("change", () => g(h.value)), s("zoom-fit").addEventListener("click", () => g("fit")), s("zoom-in").addEventListener("click", () => g(String(u.find((l) => l > k + 0.1) || 200))), s("zoom-out").addEventListener("click", () => g(String([...u].reverse().find((l) => l < k - 0.1) || 25)));
  const v = new ResizeObserver((l) => {
    l.some((x) => x.target === i) && f();
    const w = d.getBoundingClientRect().width;
    w > 0 && d.style.setProperty("--slide-text-unit", w / 1280 + "px");
  });
  return v.observe(i), v.observe(d), f(), { update: f, destroy() {
    v.disconnect();
  } };
}
const Hr = {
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
function Ur() {
  const n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  return n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("aria-hidden", "true"), n.setAttribute("focusable", "false"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "1.8"), n.setAttribute("stroke-linecap", "round"), n.setAttribute("stroke-linejoin", "round"), n;
}
function Lo(n, r = null) {
  const s = Ur();
  if (r) {
    s.setAttribute("viewBox", r.viewBox.join(" ")), s.setAttribute("stroke-width", String(Math.max(r.viewBox[2], r.viewBox[3]) / 12));
    for (const i of r.elements) {
      const d = document.createElementNS("http://www.w3.org/2000/svg", i.tag);
      for (const [h, u] of Object.entries(i.attributes)) d.setAttribute(h, String(u));
      s.append(d);
    }
  } else
    s.innerHTML = Hr[n.dataset.control] || '<circle cx="12" cy="12" r="8"/>';
  n.className = "clist-action-btn btn-small", n.type = "button", n.setAttribute("aria-label", n.title), n.replaceChildren(s);
}
async function Wr({ slideIds: n, renderSlide: r, title: s = "CList presentation" }) {
  const i = window.open("", "_blank");
  if (!i) throw new Error("Allow pop-up windows for CList to export slides as PDF.");
  const d = i.document;
  d.title = s, d.documentElement.lang = "en";
  const h = d.createElement("header");
  h.className = "slide-print-controls";
  const u = d.createElement("p");
  u.setAttribute("role", "status"), u.textContent = "Preparing slides…";
  const y = d.createElement("button");
  y.className = "btn", y.textContent = "Print / Save as PDF", y.title = "Open the print dialog to save this presentation as a PDF", y.disabled = !0, h.append(u, y);
  const k = d.createElement("main");
  k.className = "clist-slides slide-print-deck", d.body.replaceChildren(h, k);
  function f(g) {
    console.error("Slides PDF export failed:", g), u.className = "error-message", u.textContent = "Could not prepare PDF export: " + g.message;
  }
  y.addEventListener("click", () => {
    try {
      i.focus(), i.print();
    } catch (g) {
      f(g);
    }
  });
  try {
    const g = [];
    for (const l of document.querySelectorAll('link[rel="stylesheet"], style')) {
      const w = l.cloneNode(!0);
      l.tagName === "LINK" && (w.href = l.href, g.push(new Promise((x, a) => {
        w.addEventListener("load", x, { once: !0 }), w.addEventListener("error", () => a(new Error("A presentation stylesheet could not load.")), { once: !0 });
      }))), d.head.append(w);
    }
    const v = d.createElement("style");
    v.textContent = `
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
    `, d.head.append(v);
    for (const l of n) {
      const w = d.createElement("section");
      w.className = "slide-print-page", w.append(r(l, d)), k.append(w);
    }
    if (await Promise.all(g), await d.fonts.ready, await Promise.all([...k.querySelectorAll("img")].map((l) => l.decode())), i.closed) return;
    u.textContent = "Choose Save as PDF in the print dialog. Use all pages, no margins, no headers or footers, and enable background graphics. Each slide is one landscape page; speaker notes are excluded.", y.disabled = !1;
  } catch (g) {
    throw f(g), g;
  }
}
let Ut;
function Bo() {
  return window.PptxGenJS ? Promise.resolve(window.PptxGenJS) : (Ut || (Ut = new Promise((n, r) => {
    const s = document.createElement("script"), i = "../../../js/vendor/pptxgen.bundle.js";
    s.src = new URL(i, import.meta.url).href, s.onload = () => {
      window.PptxGenJS ? n(window.PptxGenJS) : (Ut = null, s.remove(), r(new Error("The PowerPoint export library did not initialize.")));
    }, s.onerror = () => {
      Ut = null, s.remove(), r(new Error("The PowerPoint export library could not load. Please retry."));
    }, document.head.append(s);
  })), Ut);
}
const Et = (n) => n / 96, dt = (n) => n * 0.75, Dt = (n) => n.replace("#", ""), qo = { system: "Arial", arial: "Arial", verdana: "Verdana", georgia: "Georgia", times: "Times New Roman", courier: "Courier New" };
function Xr(n, r) {
  const s = [];
  function i(u, y = {}) {
    if (u.nodeType === 3) {
      u.textContent && s.push({ text: u.textContent, options: { ...y } });
      return;
    }
    const k = u.nodeName.toLowerCase(), f = { ...y };
    if (["strong", "b"].includes(k) && (f.bold = !0), ["em", "i"].includes(k) && (f.italic = !0), k === "u" && (f.underline = { style: "sng" }), ["s", "strike"].includes(k) && (f.strike = "sngStrike"), ["code", "pre"].includes(k) && (f.fontFace = "Courier New"), k === "a" && /^(https?:|mailto:|tel:)/i.test(u.getAttribute("href") || "") && (f.hyperlink = { url: u.getAttribute("href") }, f.color = "2365BF", f.underline = { style: "sng" }), u.hasAttribute?.("data-slide-text-style")) {
      const g = On({ fontFamily: u.getAttribute("data-font-family"), fontSize: u.getAttribute("data-font-size"), textColour: u.getAttribute("data-text-colour"), highlightColour: u.getAttribute("data-highlight-colour") });
      g.fontFamily && (f.fontFace = qo[g.fontFamily]), g.fontSize && (f.fontSize = dt(g.fontSize)), g.textColour && (f.color = Dt(g.textColour)), g.highlightColour && (f.highlight = Dt(g.highlightColour));
    }
    if (k === "br") {
      s.push({ text: "", options: { ...f, breakLine: !0 } });
      return;
    }
    for (const g of u.childNodes) i(g, f);
  }
  function d(u, y = null) {
    const k = u.nodeName.toLowerCase();
    if (k === "ul" || k === "ol") {
      let f = Number(u.getAttribute("start")) || 1;
      for (const g of u.children) d(g, { ordered: k === "ol", index: f++, level: (y?.level ?? -1) + 1 });
      return;
    }
    if (k === "li" || k === "blockquote" || k === "div")
      for (const f of u.childNodes)
        f.nodeType === 3 ? f.textContent.trim() && h(f, y) : d(f, y);
    else h(u, y);
  }
  function h(u, y) {
    const k = s.length, f = {};
    /^H[1-6]$/.test(u.nodeName) && (f.bold = !0), i(u, f), s.length === k && s.push({ text: "​", options: {} });
    for (const g of s.slice(k))
      g.options.paraSpaceAfter = y ? dt(r * 0.2) : 6, y && (g.options.bullet = y.ordered ? { type: "number", startAt: y.index, indent: dt(r * 1.5) } : { indent: dt(r * 1.5) }, g.options.indentLevel = Math.min(8, y.level), g.options.hanging = dt(r * 0.3));
    s[s.length - 1].options.breakLine = !0;
  }
  for (const u of n.childNodes) d(u);
  return s.length && delete s[s.length - 1].options.breakLine, s;
}
function Ho(n) {
  return {
    fill: n.fill ? { color: Dt(n.fillColour) } : { color: "FFFFFF", transparency: 100 },
    line: n.border ? { color: Dt(n.borderColour), width: dt(n.width) } : { color: "FFFFFF", transparency: 100 }
  };
}
function $r(n, r, s, i) {
  const d = r.definition;
  if (d.elements.length !== 1) return !1;
  const { tag: h, attributes: u } = d.elements[0], [y, k, f, g] = d.viewBox, v = h === "rect" && !u.rx && !u.ry && (u.x || 0) === y && (u.y || 0) === k && u.width === f && u.height === g, l = h === "ellipse" && u.cx === y + f / 2 && u.cy === k + g / 2 && u.rx === f / 2 && u.ry === g / 2 || h === "circle" && f === g && u.cx === y + f / 2 && u.cy === k + g / 2 && u.r === f / 2, w = h === "line" && u.x1 === y && u.y1 === k && u.x2 === y + f && u.y2 === k + g;
  if (!v && !l && !w) return !1;
  const x = r.style.border ? Math.min(r.style.width, r.width, r.height) : 0, a = Et(x / 2), A = Ho({ ...r.style, width: x });
  return w && (A.fill.transparency = 100), n.addShape(v ? i.ShapeType.rect : l ? i.ShapeType.ellipse : i.ShapeType.line, {
    ...s,
    x: s.x + a,
    y: s.y + a,
    w: Math.max(1e-3, s.w - a * 2),
    h: Math.max(1e-3, s.h - a * 2),
    ...A
  }), !0;
}
async function Vr(n) {
  const r = new Image();
  r.src = n.source, await r.decode();
  const s = document.createElement("canvas"), i = Math.min(2, 4096 / Math.max(n.width, n.height));
  s.width = Math.max(1, Math.round(n.width * i)), s.height = Math.max(1, Math.round(n.height * i));
  const d = s.getContext("2d");
  if (!d) throw new Error("The browser could not prepare a presentation image.");
  d.scale(s.width / n.width, s.height / n.height);
  let h, u;
  if (n.crop?.fit === "cover")
    h = n.crop.width || Math.max(n.width, n.height * r.naturalWidth / r.naturalHeight), u = n.crop.height || h * r.naturalHeight / r.naturalWidth;
  else {
    const y = Math.min(n.width / r.naturalWidth, n.height / r.naturalHeight);
    h = r.naturalWidth * y, u = r.naturalHeight * y;
  }
  return d.drawImage(r, (n.width - h) * (n.crop?.x ?? 50) / 100, (n.height - u) * (n.crop?.y ?? 50) / 100, h, u), s.toDataURL("image/png");
}
async function Kr(n, r) {
  const s = await Bo(), i = new s();
  i.defineLayout({ name: "CLIST", width: Et(1280), height: Et(720) }), i.layout = "CLIST", i.title = n.title, i.subject = "CList presentation", i.author = "", i.company = "", i.lang = "en-CA";
  const d = /* @__PURE__ */ new Set();
  for (const h of n.slides) {
    const u = i.addSlide();
    u.background = { color: Dt(h.background) }, h.notes && u.addNotes(h.notes);
    for (const y of h.objects) {
      const k = { x: Et(y.x), y: Et(y.y), w: Et(y.width), h: Et(y.height), rotate: ((y.rotation || 0) % 360 + 360) % 360, objectName: y.id };
      if (y.kind === "text") {
        const f = y.format;
        u.addText(y.runs.length ? y.runs : "", {
          ...k,
          ...Ho(y.style),
          fontFace: qo[f.family],
          fontSize: dt(f.size),
          color: Dt(f.colour),
          align: f.align,
          valign: "top",
          margin: [dt(5), dt(8), dt(5), dt(8)],
          breakLine: !1,
          lineSpacingMultiple: 1.2,
          paraSpaceAfter: 6,
          wrap: !0,
          fit: "none"
        });
      } else y.kind === "shape" && $r(u, y, k, i) || (y.kind === "shape" && d.add("Custom SVG shapes were exported as images."), u.addImage({ ...k, data: await Vr(y), altText: y.alt || y.definition?.label || "" }));
    }
  }
  return { pptx: i, warnings: [...d] };
}
async function Gr(n) {
  const { pptx: r, warnings: s } = await Kr(n), i = (n.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/[. ]+$/, "").slice(0, 120) || "CList presentation") + ".pptx";
  return await r.writeFile({ fileName: i, compression: !0 }), s;
}
const No = "http://schemas.openxmlformats.org/presentationml/2006/main", In = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", se = (n, r) => [...n?.children || []].find((s) => s.localName === r), gt = (n, r) => [...n?.getElementsByTagNameNS("*", r) || []], ye = (n, r) => gt(n, r)[0], ke = (n, r, s = 0) => n?.hasAttribute(r) ? Number(n.getAttribute(r)) : s, St = (n) => n === "1" || n === "true", xt = (n) => ye(n, "ph"), Jr = (n, r, s) => ({ x: s[0] * n + s[2] * r + s[4], y: s[1] * n + s[3] * r + s[5] }), Dn = (n, r) => [n[0] * r[0] + n[2] * r[1], n[1] * r[0] + n[3] * r[1], n[0] * r[2] + n[2] * r[3], n[1] * r[2] + n[3] * r[3], n[0] * r[4] + n[2] * r[5] + n[4], n[1] * r[4] + n[3] * r[5] + n[5]], Tn = [1, 0, 0, 1, 0, 0], _e = (n) => n / 9525;
function cn(n, r) {
  if (!r || /[\\?#]/.test(r) || /^[a-z]+:/i.test(r)) throw new Error("The presentation contains an invalid internal relationship.");
  const s = r.startsWith("/") ? [] : n.split("/").slice(0, -1);
  for (const i of decodeURIComponent(r).split("/"))
    if (!(!i || i === "."))
      if (i === "..") {
        if (!s.length) throw new Error("A presentation relationship leaves the package.");
        s.pop();
      } else s.push(i);
  return s.join("/");
}
async function Yr(n, r = "Imported presentation.pptx") {
  if (!(n instanceof ArrayBuffer || n instanceof Uint8Array) || n.byteLength > 100 * 1024 * 1024) throw new Error("Choose a .pptx file smaller than 100 MB.");
  await Bo();
  const s = await window.JSZip.loadAsync(n), i = Object.values(s.files);
  if (i.length > 1e4 || i.reduce((X, G) => X + (G._data?.uncompressedSize || 0), 0) > 300 * 1024 * 1024) throw new Error("This presentation is too large to import in the browser.");
  const d = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Set();
  let k = 0;
  const f = (X) => y.add((k ? "Slide " + k + ": " : "") + X);
  async function g(X, G = !1) {
    if (d.has(X)) return d.get(X);
    const Y = s.file(X);
    if (!Y) {
      if (G) throw new Error("The presentation is missing " + X + ".");
      return null;
    }
    if (Y._data?.uncompressedSize > 20 * 1024 * 1024) throw new Error("A presentation XML part is too large: " + X);
    const oe = await Y.async("string");
    if (/<!DOCTYPE|<!ENTITY/i.test(oe)) throw new Error("XML document declarations are not supported in PowerPoint imports.");
    const ne = new DOMParser().parseFromString(oe, "application/xml");
    if (ne.getElementsByTagName("parsererror").length) throw new Error("The presentation contains invalid XML: " + X);
    return d.set(X, ne), ne;
  }
  async function v(X) {
    if (h.has(X)) return h.get(X);
    const G = X.split("/"), Y = G.pop(), oe = await g([...G, "_rels", Y + ".rels"].join("/")), ne = new Map(gt(oe, "Relationship").map((L) => [L.getAttribute("Id"), {
      type: L.getAttribute("Type").split("/").pop(),
      external: L.getAttribute("TargetMode") === "External",
      target: L.getAttribute("Target")
    }]));
    return h.set(X, ne), ne;
  }
  async function l(X, G) {
    const Y = [...(await v(X)).values()].find((ne) => ne.type === G && !ne.external), oe = Y && cn(X, Y.target);
    return oe ? { path: oe, doc: await g(oe, !0) } : null;
  }
  const x = [...(await v("")).values()].find((X) => X.type === "officeDocument" && !X.external), a = x ? cn("", x.target) : "ppt/presentation.xml", A = await g(a, !0);
  if (A.documentElement.namespaceURI !== No) throw new Error("This PowerPoint XML format is not supported. Save it as a standard .pptx file first.");
  const C = ye(A, "sldSz"), T = _e(ke(C, "cx")), b = _e(ke(C, "cy"));
  if (!(T > 0 && b > 0)) throw new Error("The presentation has invalid slide dimensions.");
  const I = Math.min(1280 / T, 720 / b), U = (1280 - T * I) / 2, Z = (720 - b * I) / 2;
  Math.abs(T / b - 16 / 9) > 0.01 && f("Slides were fitted and centred on CList’s 16:9 canvas.");
  const W = [...se(A.documentElement, "sldIdLst")?.children || []];
  if (!W.length || W.length > 500) throw new Error("Import supports presentations containing 1–500 slides.");
  ye(A, "custShowLst") && f("Custom slide shows were not imported.");
  const ee = [], M = await v(a);
  for (const X of W) {
    let ae = function(z, J = "#000000") {
      if (!z) return J;
      const R = z.localName === "srgbClr" || z.localName === "schemeClr" || z.localName === "sysClr" ? z : [...z.children || []].find((Q) => ["srgbClr", "schemeClr", "sysClr", "prstClr"].includes(Q.localName));
      if (!R)
        return f("An unsupported colour was replaced."), J;
      let D = R.localName === "schemeClr" ? V[re[R.getAttribute("val")] || R.getAttribute("val")] : R.localName === "sysClr" ? R.getAttribute("lastClr") : R.getAttribute("val");
      if (!/^[a-f0-9]{6}$/i.test(D || ""))
        return f("An unsupported colour was replaced."), J;
      let K = [0, 2, 4].map((Q) => parseInt(D.slice(Q, Q + 2), 16));
      for (const Q of R.children) {
        const Se = ke(Q, "val") / 1e5;
        Q.localName === "tint" ? K = K.map(($) => $ + (255 - $) * Se) : ["shade", "lumMod"].includes(Q.localName) ? K = K.map(($) => $ * Se) : Q.localName === "lumOff" ? K = K.map(($) => $ + 255 * Se) : Q.localName === "alpha" && Se !== 1 && Se !== 0 ? f("Transparency was simplified; image transparency is preserved.") : ["alpha"].includes(Q.localName) || f("Some theme colour adjustments were simplified.");
      }
      return "#" + K.map((Q) => Math.round(Math.max(0, Math.min(255, Q))).toString(16).padStart(2, "0")).join("");
    }, le = function(z, J) {
      const R = xt(z);
      if (!R || !J) return null;
      const D = gt(J, "sp").filter((K) => xt(K));
      return D.find((K) => (xt(K).getAttribute("idx") || "0") === (R.getAttribute("idx") || "0")) || D.find((K) => (xt(K).getAttribute("type") || "obj") === (R.getAttribute("type") || "obj"));
    }, Ce = function(z) {
      const J = le(z, ne?.doc);
      return [z, J, le(J || z, L?.doc)].filter(Boolean);
    }, me = function(z) {
      const J = z.map((ue) => se(ue, "spPr")).filter(Boolean), R = J.map((ue) => [...ue.children].find((De) => ["solidFill", "noFill", "gradFill", "pattFill", "blipFill", "grpFill"].includes(De.localName))).find(Boolean);
      R && !["solidFill", "noFill"].includes(R.localName) && f("A non-solid shape fill was simplified.");
      const D = z.map((ue) => ye(se(ue, "style"), "fillRef")).find(Boolean), K = J.map((ue) => se(ue, "ln")).find(Boolean), Q = z.map((ue) => ye(se(ue, "style"), "lnRef")).find(Boolean), Se = ae(R?.localName === "solidFill" ? R : D, "#51b158"), $ = ae(se(K, "solidFill") || Q, "#000000"), Fe = _e(ke(K, "w", 12700)) * I;
      return se(K, "prstDash")?.getAttribute("val") && se(K, "prstDash").getAttribute("val") !== "solid" && f("Dashed shape borders were imported as solid lines."), (se(K, "headEnd")?.getAttribute("type") !== void 0 && se(K, "headEnd").getAttribute("type") !== "none" || se(K, "tailEnd")?.getAttribute("type") !== void 0 && se(K, "tailEnd").getAttribute("type") !== "none") && f("Line arrowheads were not imported."), {
        fillEnabled: R ? R.localName !== "noFill" && !gt(R, "alpha").some((ue) => ke(ue, "val") === 0) : !!D && ke(D, "idx") !== 0,
        fillColour: Se,
        borderEnabled: K ? !se(K, "noFill") && !gt(K, "alpha").some((ue) => ke(ue, "val") === 0) : !!Q && ke(Q, "idx") !== 0,
        borderColour: $,
        borderWidth: Math.max(1, Math.min(20, Fe))
      };
    }, ze = function(z, J, R = [z]) {
      const D = R.map((he) => se(se(he, "spPr"), "xfrm")).find(Boolean);
      if (!D)
        return f("An object without a usable position was skipped."), null;
      const K = se(D, "off"), Q = se(D, "ext"), Se = _e(ke(K, "x")), $ = _e(ke(K, "y")), Fe = _e(ke(Q, "cx")), ue = _e(ke(Q, "cy"));
      if (![Se, $, Fe, ue].every(Number.isFinite) || Fe < 0 || ue < 0) throw new Error("Slide " + k + " contains an invalid object position.");
      const De = ke(D, "rot") / 6e4 * Math.PI / 180, Te = [Math.cos(De), Math.sin(De), -Math.sin(De), Math.cos(De), 0, 0], we = Dn(J, Te), Pe = Jr(Se + Fe / 2, $ + ue / 2, J), de = Math.max(1, Fe * Math.hypot(we[0], we[1]) * I), fe = Math.max(1, ue * Math.hypot(we[2], we[3]) * I);
      return Math.abs(we[0] * we[2] + we[1] * we[3]) > 1e-3 && f("A rotated object in a stretched group was approximated."), {
        x: Pe.x * I + U - de / 2,
        y: Pe.y * I + Z - fe / 2,
        width: de,
        height: fe,
        rotation: Math.atan2(we[1], we[0]) * 180 / Math.PI,
        flipH: St(D.getAttribute("flipH")) !== J[0] * J[3] - J[1] * J[2] < 0,
        flipV: St(D.getAttribute("flipV"))
      };
    }, Ze = function(z, J, R, D) {
      const K = se(z, "txBody");
      if (!K) return null;
      const Q = xt(z)?.getAttribute("type") || "body", Se = ye(L?.doc, "txStyles"), $ = se(Se, ["title", "ctrTitle"].includes(Q) ? "titleStyle" : ["body", "obj"].includes(Q) ? "bodyStyle" : "otherStyle"), Fe = (fe) => ye(ye(F?.doc, fe === "major" ? "majorFont" : "minorFont"), "latin")?.getAttribute("typeface") || "Arial";
      let ue = null;
      const De = { arial: "arial", "arial narrow": "arial", calibri: "system", aptos: "system", "aptos display": "system", "times new roman": "times", verdana: "verdana", georgia: "georgia", "courier new": "courier" }, Te = [], we = se(K, "bodyPr");
      we?.getAttribute("vert") && we.getAttribute("vert") !== "horz" && f("Vertical text was imported horizontally."), we?.getAttribute("anchor") && we.getAttribute("anchor") !== "t" && f("Vertically aligned text was moved to the top of its text box."), (R.flipH || R.flipV) && f("Mirrored text was imported without mirroring."), ["lIns", "rIns", "tIns", "bIns"].some((fe, he) => we?.hasAttribute(fe) && Math.abs(_e(ke(we, fe)) * I - (he < 2 ? 8 : 5)) > 1) && f("Text box padding was replaced with CList’s standard padding.");
      for (const fe of [...K.children].filter((he) => he.localName === "p")) {
        const he = se(fe, "pPr"), Ee = Math.max(0, Math.min(8, ke(he, "lvl"))), Oe = J.map((ge) => se(ye(ge, "lstStyle"), "lvl" + (Ee + 1) + "pPr")).filter(Boolean), ot = [se(he, "defRPr"), ...Oe.map((ge) => se(ge, "defRPr")), se(se($, "lvl" + (Ee + 1) + "pPr"), "defRPr")].filter(Boolean), st = [he, ...Oe, se($, "lvl" + (Ee + 1) + "pPr")].filter(Boolean), O = st.map((ge) => ge.getAttribute("algn")).find(Boolean) || "l", te = { l: "left", ctr: "center", r: "right", just: "justify" }[O] || "left";
        ["l", "ctr", "r", "just"].includes(O) || f("An unsupported paragraph alignment was replaced with left alignment."), he && (ke(he, "marL") || ke(he, "marR") || ke(he, "indent") || se(he, "tabLst") || se(he, "spcBef") || se(he, "lnSpc") || se(he, "spcAft")) && f("Paragraph spacing, indents or tab stops were replaced with CList’s standard text layout.");
        const et = [];
        for (const ge of fe.children) {
          if (ge.localName === "br") {
            et.push({ type: "hardBreak" });
            continue;
          }
          if (!["r", "fld"].includes(ge.localName)) continue;
          ge.localName === "fld" && f("Dynamic text fields were converted to plain text.");
          const Ve = se(ge, "t")?.textContent || "";
          if (!Ve) continue;
          const lt = [se(ge, "rPr"), ...ot].filter(Boolean), rt = (Ke, B) => lt.find((Tt) => Tt.hasAttribute(Ke))?.getAttribute(Ke) ?? B;
          let Ue = lt.map((Ke) => se(Ke, "latin")?.getAttribute("typeface")).find(Boolean) || "+mn-lt";
          /^\+mj/.test(Ue) && (Ue = Fe("major")), /^\+mn/.test(Ue) && (Ue = Fe("minor"));
          const Ne = De[Ue.toLowerCase()] || "arial";
          (!De[Ue.toLowerCase()] || Ne === "system") && f("Font “" + Ue + "” was replaced with a CList font.");
          const Je = Number(rt("sz", 2400)) / 100 / 0.75 * I;
          if (!Number.isFinite(Je) || Je <= 0) throw new Error("Slide " + k + " has an invalid text size.");
          const ut = { fontSize: Math.max(8, Math.min(200, Je)), fontFamily: Ne, textColour: ae(lt.map((Ke) => se(Ke, "solidFill")).find(Boolean), "#000000"), textAlign: te };
          ue ? JSON.stringify(ue) !== JSON.stringify(ut) && f("Mixed font sizes, fonts, colours or alignment within a text box were simplified to its first text style.") : ue = ut, (Je < 8 || Je > 200) && f("A text size was adjusted to CList’s 8–200 pixel range.");
          const ct = [];
          St(rt("b", "0")) && ct.push({ type: "bold" }), St(rt("i", "0")) && ct.push({ type: "italic" }), rt("u", "none") !== "none" && ct.push({ type: "underline" }), rt("strike", "noStrike") !== "noStrike" && ct.push({ type: "strike" }), Number(rt("baseline", 0)) && f("Superscript or subscript text was imported on the baseline.");
          const q = lt.map((Ke) => se(Ke, "hlinkClick")).find(Boolean);
          if (q) {
            const Ke = D.get(q.getAttributeNS(In, "id"));
            Ke?.external && /^(https?:|mailto:|tel:)/i.test(Ke.target) ? ct.push({ type: "link", attrs: { href: Ke.target } }) : f("An internal or unsupported hyperlink was removed.");
          }
          et.push({ type: "text", text: Ve, marks: ct });
        }
        const tt = st.map((ge) => [...ge.children].find((Ve) => ["buNone", "buChar", "buAutoNum", "buBlip"].includes(Ve.localName))).find(Boolean);
        tt?.localName === "buBlip" && f("Picture bullets were replaced with standard bullets."), tt?.localName === "buAutoNum" && tt.getAttribute("type") !== "arabicPeriod" && f("A numbering style was replaced with decimal numbering."), Te.push({ type: "paragraph", content: et, list: tt && tt.localName !== "buNone" ? { type: tt.localName === "buAutoNum" ? "orderedList" : "bulletList", level: Ee, start: ke(tt, "startAt", 1) } : null });
      }
      const Pe = [], de = [];
      for (const fe of Te) {
        const { list: he, ...Ee } = fe;
        if (!he) {
          de.length = 0, Pe.push(Ee);
          continue;
        }
        const Oe = Math.min(he.level, de.length);
        if (de.length = Math.min(de.length, Oe + 1), !de[Oe] || de[Oe].type !== he.type) {
          const ot = { type: he.type, ...he.type === "orderedList" ? { attrs: { start: he.start } } : {}, content: [] };
          Oe && de[Oe - 1]?.content.length ? de[Oe - 1].content.at(-1).content.push(ot) : Pe.push(ot), de[Oe] = ot;
        }
        de[Oe].content.push({ type: "listItem", content: [Ee] });
      }
      return { kind: "text", ...ue || { fontSize: 32, fontFamily: "arial", textColour: "#000000", textAlign: "left" }, text: Pe };
    }, xe = function(z, J) {
      const R = J.map((Se) => se(Se, "spPr")).find((Se) => se(Se, "prstGeom") || se(Se, "custGeom")) || se(z, "spPr"), D = se(R, "prstGeom"), K = D?.getAttribute("prst") || (z.localName === "cxnSp" ? "line" : "rect");
      if (se(R, "custGeom"))
        return f("A custom vector shape was skipped."), null;
      ye(D, "gd") && f("Custom adjustments to a preset shape were simplified.");
      const Q = {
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
      return Q[K] ? { id: "pptx-" + K.toLowerCase(), label: K, width: 100, height: 100, defaults: {}, viewBox: [0, 0, 1e3, 1e3], elements: [Q[K]] } : (f("Unsupported shape “" + K + "” was skipped; any text was retained."), null);
    };
    k++;
    const G = M.get(X.getAttributeNS(In, "id"));
    if (!G || G.external || G.type !== "slide") throw new Error("Slide " + k + " has no valid slide relationship.");
    const Y = cn(a, G.target), oe = await g(Y, !0), ne = await l(Y, "slideLayout"), L = ne && await l(ne.path, "slideMaster"), F = L && await l(L.path, "theme"), V = { dk1: "000000", lt1: "FFFFFF", dk2: "1F497D", lt2: "EEECE1", accent1: "4F81BD", accent2: "C0504D", hlink: "0000FF", folHlink: "800080" };
    for (const z of ye(F?.doc, "clrScheme")?.children || []) V[z.localName] = z.firstElementChild?.getAttribute("lastClr") || z.firstElementChild?.getAttribute("val") || V[z.localName];
    const re = { bg1: "lt1", tx1: "dk1", bg2: "lt2", tx2: "dk2" };
    for (const z of [ye(L?.doc, "clrMap"), ye(ne?.doc, "overrideClrMapping"), ye(oe, "overrideClrMapping")]) for (const J of z?.attributes || []) re[J.name] = J.value;
    async function $e(z, J, R) {
      const D = se(z, "blip"), K = (await v(J)).get(D?.getAttributeNS(In, "embed"));
      if (!K || K.external || K.type !== "image")
        return f("A linked or missing picture was skipped; no external images were fetched."), null;
      const Q = cn(J, K.target), Se = Q.split(".").pop().toLowerCase(), $ = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" }[Se];
      if (!$)
        return f("A picture in unsupported format ." + Se + " was skipped."), null;
      if (!u.has(Q)) {
        const fe = s.file(Q);
        if (!fe) throw new Error("A presentation picture is missing: " + Q);
        u.set(Q, "data:" + $ + ";base64," + await fe.async("base64"));
      }
      let Fe = u.get(Q);
      const ue = new Image();
      await new Promise((fe, he) => {
        ue.onload = fe, ue.onerror = () => he(new Error("Slide " + k + " contains an image the browser could not read.")), ue.src = Fe;
      });
      const De = se(z, "srcRect"), Te = ke(De, "l") / 1e5, we = ke(De, "t") / 1e5, Pe = ke(De, "r") / 1e5, de = ke(De, "b") / 1e5;
      if (Te + Pe >= 1 || we + de >= 1 || ![Te, we, Pe, de].every(Number.isFinite)) throw new Error("Slide " + k + " contains invalid image cropping.");
      if (Te || we || Pe || de || R.flipH || R.flipV || Math.abs(ue.naturalWidth / ue.naturalHeight - R.width / R.height) > 1e-3) {
        const fe = document.createElement("canvas"), he = Math.min(2, 4096 / Math.max(R.width, R.height));
        fe.width = Math.max(1, Math.round(R.width * he)), fe.height = Math.max(1, Math.round(R.height * he));
        const Ee = fe.getContext("2d");
        if (!Ee) throw new Error("The browser could not prepare an imported image.");
        Ee.translate(R.flipH ? fe.width : 0, R.flipV ? fe.height : 0), Ee.scale(R.flipH ? -1 : 1, R.flipV ? -1 : 1), Ee.drawImage(ue, Te * ue.naturalWidth, we * ue.naturalHeight, (1 - Te - Pe) * ue.naturalWidth, (1 - we - de) * ue.naturalHeight, 0, 0, fe.width, fe.height), Fe = fe.toDataURL("image/png");
      }
      return D?.children.length && f("Picture effects and SVG-specific extensions were not imported; the embedded raster picture was used."), (se(z, "tile") || [...ye(z, "fillRect")?.attributes || []].some((fe) => Number(fe.value))) && f("Picture tiling or fill offsets were simplified."), { kind: "image", source: Fe, alt: "", imageFit: "contain", imageRatio: R.width / R.height, keepAspectRatio: !0, aspectRatio: R.width / R.height };
    }
    const Le = { background: "#ffffff", notes: "", objects: [] };
    async function qe(z, J, R = Tn, D = !1) {
      if (!z) return;
      const K = await v(J);
      for (const Q of z?.children || []) {
        if (["nvGrpSpPr", "grpSpPr", "extLst"].includes(Q.localName)) continue;
        if (Q.namespaceURI !== No) {
          f("An extension object was skipped.");
          continue;
        }
        if (Q.localName === "grpSp") {
          const de = se(se(Q, "grpSpPr"), "xfrm"), fe = se(de, "off"), he = se(de, "ext"), Ee = se(de, "chOff"), Oe = se(de, "chExt"), ot = ke(he, "cx") / ke(Oe, "cx"), st = ke(he, "cy") / ke(Oe, "cy");
          if (!Number.isFinite(ot) || !Number.isFinite(st)) {
            f("A group with invalid dimensions was skipped.");
            continue;
          }
          const O = _e(ke(fe, "x")), te = _e(ke(fe, "y")), et = _e(ke(he, "cx")), tt = _e(ke(he, "cy")), ge = O + et / 2, Ve = te + tt / 2, lt = ke(de, "rot") / 6e4 * Math.PI / 180, rt = Math.cos(lt), Ue = Math.sin(lt), Ne = St(de.getAttribute("flipH")) ? -1 : 1, Je = St(de.getAttribute("flipV")) ? -1 : 1, ut = Dn([rt * Ne, Ue * Ne, -Ue * Je, rt * Je, ge, Ve], [ot, 0, 0, st, O - ge - _e(ke(Ee, "x")) * ot, te - Ve - _e(ke(Ee, "y")) * st]);
          f("Grouped objects were imported as individual editable objects."), await qe(Q, J, Dn(R, ut), D);
          continue;
        }
        if (!["sp", "pic", "cxnSp"].includes(Q.localName)) {
          f((Q.localName === "graphicFrame" ? "A chart, table or SmartArt object" : "Unsupported object “" + Q.localName + "”") + " was skipped.");
          continue;
        }
        if (Q.localName === "cxnSp" && (ye(Q, "stCxn") || ye(Q, "endCxn")) && f("An attached connector was imported as an ordinary line."), D && xt(Q)) {
          ["ftr", "hdr", "dt", "sldNum"].includes(xt(Q).getAttribute("type")) && gt(Q, "t").some((de) => de.textContent.trim()) && f("Template footer, header, date or slide-number placeholders were not imported.");
          continue;
        }
        if (St(ye(Q, "cNvPr")?.getAttribute("hidden"))) {
          f("A hidden object was skipped.");
          continue;
        }
        const Se = D ? [Q] : Ce(Q), $ = ze(Q, R, Se);
        if (!$) continue;
        const { flipH: Fe, flipV: ue, ...De } = $, Te = me(Se);
        if ((ye(Q, "effectLst")?.children.length || ye(Q, "effectDag") || ye(Q, "scene3d") || ye(Q, "sp3d")) && f("Shadows, 3D or other visual effects were not imported."), Q.localName === "pic") {
          const de = await $e(se(Q, "blipFill"), J, $);
          if (de) {
            de.alt = ye(Q, "cNvPr")?.getAttribute("descr") || ye(Q, "cNvPr")?.getAttribute("name") || "";
            const fe = ye(se(Q, "spPr"), "prstGeom")?.getAttribute("prst");
            fe && fe !== "rect" && f("A picture shape mask was replaced with a rectangular image."), Le.objects.push({ ...De, ...de });
          }
          continue;
        }
        const we = Ze(Q, Se, $, K), Pe = xe(Q, Se);
        if (Pe && (Te.fillEnabled || Te.borderEnabled)) {
          if ((Fe || ue) && !["rect", "ellipse", "roundRect"].includes(Pe.label)) {
            const [de] = Pe.elements;
            de.tag === "line" ? (Fe && ([de.attributes.x1, de.attributes.x2] = [de.attributes.x2, de.attributes.x1]), ue && ([de.attributes.y1, de.attributes.y2] = [de.attributes.y2, de.attributes.y1])) : de.tag === "polygon" && (de.attributes.points = de.attributes.points.split(" ").map((fe) => {
              const [he, Ee] = fe.split(",").map(Number);
              return (Fe ? 1e3 - he : he) + "," + (ue ? 1e3 - Ee : Ee);
            }).join(" "));
          }
          Le.objects.push({ ...De, ...Te, kind: "shape", shapeDefinition: Pe, shapeType: Pe.id });
        }
        we && Le.objects.push({ ...De, ...we, fillEnabled: !1, borderEnabled: !1 });
      }
    }
    const Ie = [ye(oe, "bg"), ye(ne?.doc, "bg"), ye(L?.doc, "bg")].find(Boolean);
    if (Ie) {
      const z = se(Ie, "bgPr"), J = se(z, "solidFill") || se(Ie, "bgRef");
      if (J) Le.background = ae(J, "#ffffff");
      else if (se(z, "blipFill")) {
        const R = ye(oe, "bg") ? Y : ye(ne?.doc, "bg") ? ne.path : L.path, D = { x: U, y: Z, width: T * I, height: b * I }, K = await $e(se(z, "blipFill"), R, D);
        K && Le.objects.push({ ...D, ...K });
      } else se(z, "noFill") || f("An unsupported slide background was replaced with white.");
    }
    oe.documentElement.getAttribute("showMasterSp") !== "0" && ne?.doc.documentElement.getAttribute("showMasterSp") !== "0" && await qe(ye(L?.doc, "spTree"), L?.path, Tn, !0), await qe(ye(ne?.doc, "spTree"), ne?.path, Tn, !0), await qe(ye(oe, "spTree"), Y);
    const be = await l(Y, "notesSlide");
    be && (Le.notes = gt(be.doc, "sp").filter((z) => !["sldImg", "sldNum", "hdr", "ftr", "dt"].includes(xt(z)?.getAttribute("type"))).map((z) => gt(se(z, "txBody"), "p").map((J) => gt(J, "t").map((R) => R.textContent).join("")).join(`
`)).filter(Boolean).join(`
`)), be && (ye(be.doc, "pic") || ye(be.doc, "graphicFrame")) && f("Images or other non-text content in speaker notes were not imported."), (ye(oe, "timing") || ye(oe, "transition")) && f("Animations and slide transitions were not imported."), oe.documentElement.getAttribute("show") === "0" && f("This hidden slide was imported as a visible slide.");
    const Qe = await v(Y);
    for (const z of Qe.values()) ["chart", "diagramData", "oleObject", "audio", "video", "media", "comments", "comment"].includes(z.type) && f("Charts, SmartArt, embedded files, media or comments are not supported.");
    if (Le.objects.length > 5e3 || ee.reduce((z, J) => z + J.objects.length, 0) + Le.objects.length > 2e4) throw new Error("This presentation contains too many objects to import in the browser.");
    ee.push(Le);
  }
  return { title: r.replace(/\.pptx$/i, ""), slides: ee, warnings: [...y] };
}
function _r({ getDocument: n, encode: r, getName: s, onError: i = () => {
}, createWorker: d = () => new Worker(new URL(
  /* @vite-ignore */
  "" + new URL("assets/recovery-worker-Dt1l0aQJ.js", import.meta.url).href,
  import.meta.url
), { type: "module" }) }) {
  let h = null, u = null, y = 0, k = !1;
  const f = /* @__PURE__ */ new Map();
  function g(w) {
    const x = !f.size && !k;
    h?.terminate(), h = null, u = null;
    for (const a of f.values()) a.reject(w);
    f.clear(), x && i(w);
  }
  function v(w) {
    if (!(!h || u !== n()) && w instanceof Uint8Array)
      try {
        h.postMessage({ type: "update", update: w });
      } catch (x) {
        g(x);
      }
  }
  function l() {
    return new Promise((w, x) => {
      try {
        if (k) throw new Error("The recovery snapshot worker is closed.");
        h || (h = d(), h.onmessage = ({ data: C }) => {
          if (C.error) {
            g(new Error(C.error));
            return;
          }
          const T = f.get(C.id);
          T && (f.delete(C.id), T.resolve(C.content));
        }, h.onerror = () => g(new Error("The background recovery worker could not run. Reload CList and use Save to protect your presentation.")), h.onmessageerror = () => g(new Error("The background recovery snapshot could not be read.")));
        const a = n();
        u !== a && (h.postMessage({ type: "reset", update: r(a) }), u = a);
        const A = ++y;
        f.set(A, { resolve: w, reject: x }), h.postMessage({ type: "snapshot", id: A, name: s() });
      } catch (a) {
        g(a), x(a);
      }
    });
  }
  return { changed: v, snapshot: l, destroy() {
    k = !0, g(new Error("The slide editor closed before recovery finished."));
  } };
}
function Zr(n, r, s) {
  const i = [...n], d = new Set(r), h = s < 0 ? i.map((u, y) => y) : i.map((u, y) => y).reverse();
  for (const u of h) {
    const y = u + s;
    y >= 0 && y < i.length && d.has(i[u]) && !d.has(i[y]) && ([i[u], i[y]] = [i[y], i[u]]);
  }
  return i;
}
function Qr(n, r, s) {
  const i = new Set(r);
  if (s && (!n.includes(s) || i.has(s))) return [...n];
  const d = n.filter((u) => i.has(u)), h = n.filter((u) => !i.has(u));
  return h.splice(s ? h.indexOf(s) : h.length, 0, ...d), h;
}
function ei(n, r, s, { matchCase: i = !1, wholeWord: d = !1 } = {}) {
  if (!s) return [];
  const h = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), u = new RegExp(d ? "(?<![\\p{L}\\p{N}_])" + h + "(?![\\p{L}\\p{N}_])" : h, i ? "gu" : "giu"), y = [];
  for (const [k, f] of r.entries()) {
    let g = function(l, w) {
      if (l instanceof n.XmlText) {
        const a = l.toDelta().map((A) => typeof A.insert == "string" ? A.insert : "￼").join("");
        u.lastIndex = 0;
        for (const A of a.matchAll(u)) y.push({
          entry: f,
          order: k,
          text: l,
          start: A.index,
          length: A[0].length,
          from: w + A.index,
          to: w + A.index + A[0].length,
          snippet: a.slice(Math.max(0, A.index - 25), A.index + A[0].length + 40).replace(/\s+/g, " ")
        });
        return l.length;
      }
      if (["hardBreak", "horizontalRule"].includes(l.nodeName)) return 1;
      let x = 1;
      for (const a of l.toArray()) x += g(a, w + x);
      return x + 1;
    }, v = 0;
    for (const l of f.fragment.toArray()) v += g(l, v);
  }
  return y;
}
function jo(n, r) {
  const s = /* @__PURE__ */ new Map();
  for (const i of n)
    s.has(i.text) || s.set(i.text, []), s.get(i.text).push(i);
  for (const [i, d] of s)
    for (const h of d.sort((u, y) => y.start - u.start)) {
      let u = 0, y = {};
      for (const k of i.toDelta()) {
        const f = typeof k.insert == "string" ? k.insert.length : 1;
        if (h.start < u + f) {
          y = k.attributes || {};
          break;
        }
        u += f;
      }
      i.delete(h.start, h.length), r && i.insert(h.start, r, y);
    }
}
function ti({ root: n, Y: r, getDocument: s, getEntries: i, jump: d, transact: h, canEdit: u, selectedText: y, report: k, onError: f }) {
  const g = n.ownerDocument, v = n.querySelector(".slide-menu-right") || n.querySelector(".tools"), l = n.querySelectorAll(".slide-menu-bar")[1] || n.querySelector(".tools"), w = g.createElement("button");
  w.className = "clist-action-btn btn-small", w.type = "button", w.dataset.control = "open-find", w.title = "Find and replace across slides (Ctrl/Cmd+F)", w.setAttribute("aria-label", w.title);
  const x = g.createElement("span");
  x.className = "material-icons md-18 md-light", x.textContent = "search", w.append(x), v.append(w);
  const a = g.createElement("div");
  a.className = "slide-search-panel", a.dataset.panel = "find", a.setAttribute("role", "search"), a.setAttribute("aria-label", "Find and replace slide text"), a.hidden = !0, a.open = !1;
  const A = g.createElement("div");
  A.className = "slide-search-content", a.append(A), l.append(a);
  function C(z) {
    a.open = z, a.hidden = !z, l.dataset.searchOpen = String(z), w.setAttribute("aria-expanded", String(z)), z || (clearTimeout(ne), ne = null);
  }
  function T(z, J, R) {
    const D = g.createElement("label"), K = g.createElement("input");
    return K.type = J, K.dataset.control = R, K.setAttribute("aria-label", z), J !== "checkbox" ? (K.maxLength = 512, K.autocomplete = "off", K.placeholder = z, D.append(K)) : D.append(g.createTextNode(z), K), A.append(D), K;
  }
  const b = T("Find in slide text", "search", "find-query"), I = T("Replace with", "text", "find-replacement"), U = T("Match case", "checkbox", "find-case"), Z = T("Whole words", "checkbox", "find-word"), W = g.createElement("div");
  W.className = "slide-search-actions", A.append(W);
  const ee = g.createElement("p");
  ee.className = "helper slide-search-feedback", ee.setAttribute("role", "status"), A.append(ee);
  const M = g.createElement("div");
  M.className = "object-list", M.dataset.control = "find-results", M.setAttribute("aria-label", "Matching slide text"), A.append(M);
  const X = g.createElement("p");
  X.className = "helper", X.hidden = !0, X.textContent = "Searches text boxes on all slides. Locked boxes can be found but are not replaced. Enter/F3 finds next; Shift+F3 finds previous.", A.append(X);
  let G = [], Y = -1, oe = null, ne = null, L = !1;
  function F(z) {
    return () => {
      if (!L)
        try {
          z();
        } catch (J) {
          f(J);
        }
    };
  }
  function V(z, J, R) {
    const D = g.createElement("button");
    return D.type = "button", D.className = "btn btn-small", D.textContent = z, D.title = z, D.dataset.control = J, D.addEventListener("click", F(R)), W.append(D), D;
  }
  function re(z) {
    oe = z ? r.createRelativePositionFromTypeIndex(z.text, z.start) : null;
  }
  function ae() {
    ee.textContent = b.value ? G.length ? (Y >= 0 ? Y + 1 + " of " : "") + G.length + " matches" + (Y >= 0 ? " · Slide " + G[Y].entry.slideNumber : "") : "No matches." : "Enter text to search.", Ze.disabled = xe.disabled = !G.length || !u(), Le.disabled = Y < 0 || !G[Y] || G[Y].entry.locked || !u(), qe.disabled = !G.some((z) => !z.entry.locked) || !u(), M.replaceChildren(), M.hidden = !G.length;
    for (const [z, J] of G.slice(0, 100).entries()) {
      const R = g.createElement("button");
      R.type = "button", R.className = "btn btn-small", R.textContent = "Slide " + J.entry.slideNumber + (J.entry.locked ? " (locked)" : "") + ": " + J.snippet, R.title = R.textContent, R.setAttribute("aria-pressed", String(z === Y)), R.addEventListener("click", F(() => {
        le();
        const D = G.findIndex((K) => K.text === J.text && K.start === J.start);
        D >= 0 && Ce(D);
      })), M.append(R);
    }
    G.length > 100 && (ee.textContent += ". First 100 results shown; Next/Previous visit all matches.");
  }
  function le(z = !1) {
    clearTimeout(ne), ne = null;
    const J = !z && oe ? r.createAbsolutePositionFromRelativePosition(oe, s()) : null;
    G = ei(r, i(), b.value, { matchCase: U.checked, wholeWord: Z.checked }), Y = J ? G.findIndex((R) => R.text === J.type && R.start === J.index) : -1, Y < 0 && (oe = null), ae();
  }
  function Ce(z) {
    !u() || !G.length || (Y = (z + G.length) % G.length, re(G[Y]), d(G[Y]), C(!0), ae());
  }
  function me(z) {
    le(), Ce(Y < 0 ? z > 0 ? 0 : G.length - 1 : Y + z);
  }
  function ze() {
    if (le(), !u() || Y < 0 || G[Y].entry.locked) return;
    const z = G[Y], J = z.from + I.value.length;
    h([z], () => jo([z], I.value)), le(!0);
    const R = G.findIndex((D) => D.order > z.order || D.order === z.order && D.from >= J);
    G.length && Ce(R < 0 ? 0 : R), k("Replaced one match.");
  }
  function $e() {
    if (le(), !u()) return;
    const z = G.filter((R) => !R.entry.locked), J = G.length - z.length;
    z.length && (h(z, () => jo(z, I.value)), le(!0), k("Replaced " + z.length + " matches." + (J ? " Skipped " + J + " matches in locked text boxes." : "")));
  }
  const Ze = V("Previous", "find-previous", () => me(-1)), xe = V("Next", "find-next", () => me(1)), Le = V("Replace", "find-replace", ze), qe = V("Replace all", "find-replace-all", $e);
  function Ie(z = !1) {
    if (!u()) return;
    const J = y();
    J && J.length <= 512 && !J.includes(`
`) && (b.value = J), C(!0), le(!0), a.scrollIntoView({ block: "nearest" }), (z ? I : b).focus(), (z ? I : b).select();
  }
  V("Done", "find-done", () => {
    C(!1), w.focus();
  }).classList.add("btn-secondary"), w.addEventListener("click", F(() => Ie())), b.addEventListener("input", F(() => {
    oe = null, clearTimeout(ne), ne = setTimeout(F(() => le(!0)), 150);
  }));
  for (const z of [U, Z]) z.addEventListener("change", F(() => le(!0)));
  function Qe(z) {
    (z.ctrlKey || z.metaKey) && !z.altKey && ["f", "h"].includes(z.key.toLowerCase()) && u() ? (z.preventDefault(), z.stopImmediatePropagation(), F(() => Ie(z.key.toLowerCase() === "h"))()) : z.key === "F3" && a.open && b.value && u() ? (z.preventDefault(), z.stopImmediatePropagation(), F(() => me(z.shiftKey ? -1 : 1))()) : a.contains(z.target) && (z.key === "Escape" ? (z.preventDefault(), z.stopImmediatePropagation(), C(!1), w.focus()) : z.key === "Enter" && [b, I].includes(z.target) && (z.preventDefault(), z.stopImmediatePropagation(), F(() => z.target === b ? me(z.shiftKey ? -1 : 1) : ze())()));
  }
  return n.addEventListener("keydown", Qe, !0), C(!1), ae(), {
    isOpen: () => a.open,
    changed() {
      !L && a.open && b.value && (clearTimeout(ne), ne = setTimeout(F(() => le()), 150));
    },
    presenting(z) {
      w.disabled = z, z && C(!1);
    },
    destroy() {
      L = !0, C(!1), clearTimeout(ne), n.removeEventListener("keydown", Qe, !0), a.remove(), w.remove();
    }
  };
}
const ni = `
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
function oi() {
  const n = [...document.querySelectorAll(".stage > .slide")], r = document.querySelector('[data-action="previous"]'), s = document.querySelector('[data-action="next"]'), i = document.querySelector('[data-action="fullscreen"]'), d = document.querySelector("output"), h = document.querySelector(".viewer-status");
  let u = 0, y;
  function k(g) {
    u = Math.max(0, Math.min(n.length - 1, g)), n.forEach((v, l) => {
      v.hidden = l !== u;
    }), r.disabled = u === 0, s.disabled = u === n.length - 1, d.textContent = u + 1 + " / " + n.length, ["http:", "https:", "file:"].includes(location.protocol) && history.replaceState(null, "", location.href.split("#")[0] + "#slide-" + (u + 1));
  }
  function f() {
    const g = location.hash.match(/^#slide-(\d+)$/);
    return g ? Number(g[1]) - 1 : 0;
  }
  r.addEventListener("click", () => k(u - 1)), s.addEventListener("click", () => k(u + 1)), i.disabled = !document.documentElement.requestFullscreen, i.addEventListener("click", async () => {
    try {
      document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen();
    } catch (g) {
      console.error("Fullscreen failed:", g), h.textContent = "Full screen is unavailable. You can continue viewing in this window.", clearTimeout(y), y = setTimeout(() => {
        h.textContent = "";
      }, 3e3);
    }
  }), document.addEventListener("fullscreenchange", () => {
    i.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  }), window.addEventListener("hashchange", () => k(f())), document.addEventListener("keydown", (g) => {
    g.ctrlKey || g.metaKey || g.altKey || g.isComposing || g.target.closest?.('input,textarea,[contenteditable="true"]') || g.key === " " && g.target.closest?.("button") || ["ArrowRight", "ArrowDown", "PageDown", " ", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End"].includes(g.key) && (g.preventDefault(), g.key === "Home" ? k(0) : g.key === "End" ? k(n.length - 1) : k(u + (["ArrowRight", "ArrowDown", "PageDown", " "].includes(g.key) ? 1 : -1)));
  }), document.body.classList.add("interactive"), document.querySelector(".controls").hidden = !1, k(f());
}
async function Uo({ slideIds: n, renderSlide: r, title: s = "CList presentation" }) {
  if (!n.length) throw new Error("There are no slides to export.");
  const i = document.implementation.createHTMLDocument(s);
  i.documentElement.lang = "en";
  const d = i.createElement("meta");
  d.setAttribute("charset", "utf-8"), i.head.prepend(d);
  const h = i.createElement("meta");
  h.name = "viewport", h.content = "width=device-width, initial-scale=1", i.head.append(h);
  const u = i.createElement("style");
  u.textContent = ni, i.head.append(u);
  const y = i.createElement("main");
  y.className = "stage", y.setAttribute("aria-label", s), i.body.append(y);
  for (const [l, w] of n.entries()) {
    const x = r(w, i);
    x.id = "slide-" + (l + 1), x.setAttribute("role", "group"), x.setAttribute("aria-label", "Slide " + (l + 1) + " of " + n.length), y.append(x);
  }
  const k = i.createElement("nav");
  k.className = "controls", k.hidden = !0, k.setAttribute("aria-label", "Slide navigation");
  for (const [l, w] of [["Previous", "previous"], ["Next", "next"], ["Full screen", "fullscreen"]]) {
    const x = i.createElement("button");
    x.type = "button", x.className = "btn", x.textContent = l, x.title = l, x.dataset.action = w, k.append(x);
  }
  const f = i.createElement("output");
  f.setAttribute("aria-live", "polite"), k.insertBefore(f, k.children[1]), i.body.append(k);
  const g = i.createElement("p");
  g.className = "viewer-status", g.setAttribute("role", "status"), i.body.append(g);
  const v = i.createElement("script");
  return v.textContent = "(" + oi.toString() + ")();", i.body.append(v), await Promise.all([...y.querySelectorAll("img")].map((l) => new Promise((w, x) => {
    const a = l.getAttribute("src") || "";
    if (!/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(a)) {
      x(new Error("A slide image is missing or is not embedded."));
      return;
    }
    const A = new Image();
    A.onload = w, A.onerror = () => x(new Error("A slide image could not be read.")), A.src = a;
  }))), `<!doctype html>
` + i.documentElement.outerHTML;
}
async function ri(n) {
  const r = await Uo(n), s = (n.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/[. ]+$/, "").slice(0, 120) || "CList presentation") + ".html", i = URL.createObjectURL(new Blob([r], { type: "text/html;charset=utf-8" })), d = document.createElement("a");
  d.href = i, d.download = s, document.body.append(d);
  try {
    d.click();
  } finally {
    d.remove(), setTimeout(() => URL.revokeObjectURL(i), 6e4);
  }
}
async function ii({ slideIds: n, renderSlide: r }) {
  const s = document.implementation.createHTMLDocument(""), i = n.map((v) => r(v, s)), d = s.createElement("div"), h = /* @__PURE__ */ new Set(["p", "strong", "em", "s", "u", "code", "pre", "blockquote", "ul", "ol", "li", "hr", "br"]);
  function u(v) {
    if (v.nodeType === 3) return s.createTextNode(v.textContent);
    const l = v.nodeName.toLowerCase();
    let w;
    /^h[1-6]$/.test(l) ? w = s.createElement("h3") : l === "a" && /^(https?:|mailto:|tel:)/i.test(v.getAttribute("href") || "") ? (w = s.createElement("a"), w.setAttribute("href", v.getAttribute("href"))) : h.has(l) ? w = s.createElement(l) : w = s.createDocumentFragment(), l === "ol" && /^\d+$/.test(v.getAttribute("start") || "") && w.setAttribute("start", v.getAttribute("start"));
    for (const x of v.childNodes) w.append(u(x));
    return w;
  }
  async function y(v) {
    return await new Promise((l, w) => {
      const x = new Image();
      x.onload = () => l(x), x.onerror = () => w(new Error("A slide image could not be read.")), x.src = v;
    });
  }
  function k(v, l) {
    const w = document.createElement("canvas"), x = Math.min(2, 4096 / Math.max(v, l));
    w.width = Math.max(1, Math.round(v * x)), w.height = Math.max(1, Math.round(l * x));
    const a = w.getContext("2d");
    if (!a) throw new Error("The browser could not prepare a slide image.");
    return a.scale(w.width / v, w.height / l), { element: w, context: a };
  }
  function f(v, l, w, x) {
    const a = s.createElement("p"), A = s.createElement("img"), C = Math.min(1, 720 / w);
    A.width = Math.max(1, Math.round(w * C)), A.height = Math.max(1, Math.round(x * C)), A.style.maxWidth = "100%", A.style.height = "auto", A.src = v, A.alt = l, a.append(A), d.append(a);
  }
  async function g(v) {
    const l = v.cloneNode(!0);
    l.style.width = "1280px", l.style.height = "720px";
    for (const b of l.children) {
      const I = parseFloat(b.style.width) * 12.8;
      for (const U of [b, ...b.querySelectorAll("[style]")]) {
        const Z = U.closest(".shape-content") ? I / 100 : 12.8;
        U.setAttribute("style", U.getAttribute("style").replace(/([\d.]+)cqw/g, (W, ee) => Number(ee) * Z + "px"));
      }
    }
    const w = s.createElement("div"), x = s.createElement("style");
    x.textContent = `
      * {box-sizing:border-box;} .slide {position:relative;overflow:hidden;font-family:Arial,sans-serif;color:#202b3d;}
      .slide-object {position:absolute;} .text-content {width:100%;height:100%;overflow:hidden;padding:5px 8px;}
      .tiptap {font-size:var(--slide-font-size,33.28px);line-height:1.2;}
      p {margin:0 0 8px;} h1 {font-size:1em;} h2 {font-size:24px;} h3 {font-size:20px;}
      ul,ol {margin:0 0 .3em;padding-left:1.5em;} li p {margin-bottom:.2em;}
      .image-content {width:100%;height:100%;overflow:hidden;}
      .image-content img {display:block;width:100%;height:100%;object-fit:contain;}
      .shape-content,.shape-content svg {display:block;width:100%;height:100%;}
    `, w.append(x, l);
    const a = new XMLSerializer().serializeToString(w), A = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><foreignObject width="1280" height="720">' + a + "</foreignObject></svg>"), C = await y(A), T = k(1280, 720);
    return T.context.drawImage(C, 0, 0, 1280, 720), T.element.toDataURL("image/png");
  }
  for (const [v, l] of i.entries()) {
    const w = s.createElement("h2");
    w.textContent = "Slide " + (v + 1), d.append(w);
    const x = [...l.children].sort((A, C) => parseFloat(A.style.top) - parseFloat(C.style.top) || parseFloat(A.style.left) - parseFloat(C.style.left)), a = !!l.querySelector("svg");
    if (a) {
      const A = x.map((C) => C.querySelector(".tiptap")?.textContent.trim()).filter(Boolean);
      f(await g(l), "Slide " + (v + 1) + " diagram" + (A.length ? ": " + A.join("; ") : ""), 1280, 720);
    }
    for (const A of x) {
      const C = A.querySelector(".text-content .tiptap");
      if (C) {
        for (const ee of C.childNodes) d.append(u(ee));
        continue;
      }
      if (a) continue;
      let T, b;
      const I = A.querySelector("img"), U = A.querySelector("svg");
      let Z = parseFloat(A.style.width) * 12.8, W = parseFloat(A.style.height) * 7.2;
      if (I) {
        if (T = I.getAttribute("src") || "", b = I.alt, !/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(T)) throw new Error("A slide image is missing or is not embedded.");
        const ee = await y(T);
        if (I.style.position === "absolute") {
          const M = k(Z, W);
          M.context.drawImage(ee, parseFloat(I.style.left) * 12.8, parseFloat(I.style.top) * 12.8, parseFloat(I.style.width) * 12.8, parseFloat(I.style.height) * 12.8), T = M.element.toDataURL("image/png");
        } else {
          const M = Math.min(Z / ee.width, W / ee.height);
          Z = ee.width * M, W = ee.height * M;
        }
      } else if (U) {
        const ee = U.cloneNode(!0);
        ee.setAttribute("width", Z), ee.setAttribute("height", W);
        for (const G of ee.querySelectorAll("[vector-effect]")) {
          const Y = parseFloat(G.style.strokeWidth) * Z / 100;
          G.style.removeProperty("stroke-width"), G.setAttribute("stroke-width", Number.isFinite(Y) ? Y : 0);
        }
        const M = await y("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(ee))), X = k(Z, W);
        X.context.drawImage(M, 0, 0, Z, W), T = X.element.toDataURL("image/png"), b = "Diagram on slide " + (v + 1);
      } else continue;
      f(T, b || "Image on slide " + (v + 1), Z, W);
    }
    v < i.length - 1 && d.append(s.createElement("hr"));
  }
  return d.innerHTML;
}
function si(n, r = {}) {
  if (!(n instanceof HTMLElement)) throw new TypeError("A container element is required");
  const { Y: s, Editor: i, StarterKit: d, Collaboration: h, HocuspocusProvider: u, Link: y } = r.dependencies, { shapes: k, layouts: f, themes: g } = pn(r.catalogs), v = /* @__PURE__ */ new Map(), l = document.createElement("div");
  l.className = "clist-slides app", l.innerHTML = Nr, n.append(l);
  const w = 1280, x = 720, a = (e) => l.querySelector(`[data-control="${e}"]`);
  for (const e of l.querySelectorAll(".tools button")) Lo(e);
  for (const e of k.values()) {
    const t = document.createElement("button");
    t.className = "btn-small", t.dataset.control = "add-" + e.id, t.title = "Add " + e.label, Lo(t, e), t.addEventListener("click", () => ro(e.id)), a("shape-tools").append(t);
  }
  for (const e of f.values()) {
    const t = document.createElement("option");
    t.value = e.id, t.textContent = e.label, a("slide-layout").append(t);
  }
  const A = a("slide"), C = document.createElement("div"), T = document.createElement("div");
  C.className = "alignment-guide vertical", T.className = "alignment-guide horizontal", C.hidden = T.hidden = !0, A.append(C, T);
  let b = new s.Doc(), I = null, U = null, Z = null, W = null, ee = null, M = b.getMap("slide-objects"), X = b.getMap("slide-pages"), G = b.getMap("slide-backgrounds"), Y = b.getMap("slide-notes"), oe = b.getMap("clist_refs"), ne = b.getMap("slide-design"), L = null, F = null, V = null, re = null;
  const ae = To({ getDocument: () => b, Y: s, catalogs: r.catalogs, status: ie }), { currentTheme: le, boxStyle: Ce, textStyle: me, objectLayer: ze, imageCrop: $e, cropImageSize: Ze, styleImage: xe, shapeDefinition: Le, drawShape: qe, slideBackground: Ie, slideIds: be, safeImageSource: Qe, imageAspectRatio: z, presenterSlide: J } = ae, R = (e = D) => ae.orderedObjectIds(e);
  let D = "first", K = /* @__PURE__ */ new Set(["first"]), Q = "first", Se = "first";
  const $ = /* @__PURE__ */ new Map(), Fe = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Map(), De = /* @__PURE__ */ new Map(), Te = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Set();
  let Pe = /* @__PURE__ */ new WeakMap(), de = /* @__PURE__ */ new WeakMap(), fe = !0, he = "", Ee = null, Oe = null;
  const ot = /* @__PURE__ */ new WeakSet();
  let st = !1;
  const O = /* @__PURE__ */ new Set();
  let te = null, et = null, tt = !1, ge = null, Ve = 0, lt = null, rt = !1, Ue = null, Ne = null, Je = null, ut = null, ct = null, q = null, Ke = !1, B = !1, Tt = null, pt = null, fn = null, $t = null, Bn = null, Mt = !1, Vt = null, mn = !1;
  const hn = _r({
    getDocument: () => b,
    encode: s.encodeStateAsUpdate,
    getName: () => a("doc-name").value,
    onError: (e) => {
      console.error("Background recovery failed:", e), ie("Background recovery failed: " + e.message, "error");
    }
  }), qn = qr(l, () => B);
  let Ft = null, Pt = [], gn = null;
  a("server-url").value = r.url || "", a("doc-name").value = r.documentName || "clist-slide-demo";
  function ie(e, t = "") {
    a("connection-status").textContent = e, a("connection-status").className = `status ${t}`;
  }
  function Rt(e) {
    hn.changed(e), Vt?.changed(), r.onChange?.();
  }
  function bn(e) {
    r.onStatus ? r.onStatus(e) : ie(e);
  }
  function vt(e, t, o, c, p, m = null, E = "") {
    const S = new s.Map();
    S.set("x", t), S.set("y", o), S.set("width", c), S.set("height", p), S.set("rotation", 0), S.set("slide", D), S.set("layer", Math.max(-1, ...R().map((N) => ze(M.get(N)))) + 1), m && (S.set("kind", "image"), S.set("source", m), S.set("alt", E), S.set("imageRatio", c / p), S.set("aspectRatio", c / p), S.set("keepAspectRatio", !0)), M.set(e, S);
  }
  function Hn() {
    M.size || tt || (tt = !0, b.transact(() => {
      M.size || (ne.has("theme") || ne.set("theme", structuredClone(le())), vt("title", 105, 98, 820, 135), vt("body", 108, 296, 690, 240));
    }, "init"), $.get("title")?.editor.commands.setContent("<h1>Collaborative slides</h1>"), $.get("body")?.editor.commands.setContent("<p>Click here to edit together.</p><p>Click and drag over text to select it. Hold on text or drag a box border to move it, or resize it from the lower-right corner.</p>"));
  }
  function Wo(e, t) {
    const o = document.createElement("div");
    o.className = t.get("kind") === "shape" ? "slide-object shape-object" : t.get("kind") === "image" ? "slide-object image-object" : "slide-object", o.dataset.id = e, o.tabIndex = 0, o.setAttribute("aria-label", t.get("kind") === "shape" ? "Shape object. Arrow keys move; Delete removes." : t.get("kind") === "image" ? "Image object. Arrow keys move; Delete removes." : "Text object. Arrow keys move; Enter edits.");
    const c = document.createElement("div");
    c.className = t.get("kind") === "shape" ? "shape-content" : t.get("kind") === "image" ? "image-content" : "text-content";
    const p = document.createElement("div");
    p.className = "resize-handle", o.append(c, p);
    for (const S of ["left", "right", "top", "bottom"]) {
      const N = document.createElement("div");
      N.className = "object-resize-edge object-resize-" + S, N.dataset.resizeEdge = S, N.title = "Resize " + S + " edge", N.addEventListener("pointerdown", (P) => _t(P, e, "edge-" + S)), o.append(N);
    }
    {
      const S = t.get("kind") === "image" ? "image" : t.get("kind") === "shape" ? "shape" : "text box", N = document.createElement("div");
      N.className = "rotation-handle", N.title = "Rotate " + S + ": drag right clockwise, left counterclockwise", N.setAttribute("role", "slider"), N.setAttribute("aria-label", "Rotate " + S), N.setAttribute("aria-valuemin", "-180"), N.setAttribute("aria-valuemax", "180"), N.tabIndex = 0, N.addEventListener("pointerdown", (P) => _t(P, e, "rotate")), N.addEventListener("keydown", (P) => {
        ["ArrowLeft", "ArrowRight"].includes(P.key) && (P.preventDefault(), P.stopPropagation(), !(B || t.get("locked") === !0) && t.set("rotation", Co(t.get("rotation"), P.key === "ArrowRight" ? 1 : -1)));
      }), o.append(N);
    }
    A.append(o);
    let m = null;
    if (t.get("kind") === "shape")
      c.append(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    else if (t.get("kind") === "image") {
      const S = document.createElement("img");
      S.src = Qe(t.get("source")), S.alt = typeof t.get("alt") == "string" ? t.get("alt") : "", S.draggable = !1, S.addEventListener("load", () => {
        $.has(e) && wn(e);
      }), c.append(S);
    } else {
      const S = b.getXmlFragment(`slide-text-${e}`);
      q?.addToScope(S), Ke = !0;
      try {
        m = new i({
          element: c,
          editable: !B,
          extensions: [
            d.configure({ undoRedo: !1, history: !1, link: !1 }),
            gr(y.constructor),
            y.extend({ addAttributes() {
              return { ...this.parent?.(), title: { default: null, parseHTML: (N) => N.getAttribute("title") }, ariaLabel: { default: null, parseHTML: (N) => N.getAttribute("aria-label"), renderHTML: (N) => N.ariaLabel ? { "aria-label": N.ariaLabel } : {} } };
            } }).configure({ openOnClick: !1, HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" } }),
            h.configure({ document: b, field: `slide-text-${e}` })
          ],
          editorProps: {
            attributes: { "aria-label": `Edit text in ${e}` }
          },
          onFocus: () => {
            et = e, Re(e, !1, O.has(e));
          },
          onSelectionUpdate: () => {
            $.get(e)?.editor === m && yt();
          },
          onUpdate: () => {
            $.get(e)?.editor === m && yt();
          },
          onBlur: () => {
            et === e && (et = null), q?.stopCapturing();
          }
        });
      } finally {
        Ke = !1;
      }
    }
    const E = jr(o, p, {
      current: () => !B && $.get(e)?.node === o,
      text: () => !!m,
      select: (S) => Re(e, S, !1, !0),
      focus: () => {
        l.tabIndex = -1, l.focus({ preventScroll: !0 });
      },
      move: (S) => _t(S, e, "move")
    });
    o.addEventListener("dblclick", (S) => {
      t.get("kind") === "image" && !S.target.closest(".rotation-handle") && (S.preventDefault(), S.stopPropagation(), Re(e), so());
    }), o.addEventListener("focus", () => {
      Re(e, !1, O.has(e)), m && !m.state.selection.empty && m.commands.setTextSelection(m.state.selection.from);
      const S = document.getSelection();
      S?.anchorNode && l.contains(S.anchorNode) && S.removeAllRanges();
    }), p.addEventListener("pointerdown", (S) => _t(S, e, "resize")), $.set(e, { node: o, editor: m, box: t, content: c, disposePointer: E }), wn(e), te === e && o.classList.add("selected");
  }
  function yn() {
    const e = new Map(g);
    for (const [o, c] of ne.entries())
      if (o.startsWith("saved-theme:"))
        try {
          const p = un(c);
          e.set(p.id, p);
        } catch (p) {
          console.error("Invalid saved theme:", p), ie("A saved theme could not be read. Other themes are still available.", "error");
        }
    const t = le();
    return e.set(t.id, t), e;
  }
  function Un(e) {
    const t = yn().get(e);
    !t || B || (q?.stopCapturing(), ne.set("theme", structuredClone(t)), q?.stopCapturing(), ie("Theme applied: " + t.label));
  }
  a("theme").addEventListener("change", (e) => Un(e.target.value));
  function Xo() {
    const e = le(), t = a("theme");
    t.replaceChildren();
    for (const c of yn().values()) {
      const p = document.createElement("option");
      p.value = c.id, p.textContent = c.label, t.append(p);
    }
    t.value = e.id;
    const o = a("theme-preview");
    if (o) {
      o.replaceChildren();
      for (const c of [e.background, e.textColour, e.fillColour, e.borderColour]) {
        const p = document.createElement("span");
        p.style.backgroundColor = c, o.append(p);
      }
    }
  }
  function Wn(e) {
    if (e.get("kind") !== "image" || e.get("imageFit") !== "cover") return;
    const t = $.get([...M.keys()].find((c) => M.get(c) === e))?.content.querySelector("img"), o = Ze(e, t);
    e.set("cropImageWidth", o.width), e.set("cropImageHeight", o.height);
  }
  function Xn(e) {
    const { fillColour: t, borderColour: o, ...c } = e.defaults;
    return { kind: "shape", shapeType: e.id, shapeDefinition: structuredClone(e), ...c };
  }
  function wn(e) {
    const t = $.get(e);
    if (!t) return;
    const { node: o, box: c } = t;
    if (o.style.left = `${100 * Number(c.get("x") || 0) / w}%`, o.style.top = `${100 * Number(c.get("y") || 0) / x}%`, o.style.width = `${100 * Number(c.get("width") || 0) / w}%`, o.style.height = `${100 * Number(c.get("height") || 0) / x}%`, o.style.transform = `rotate(${Number(c.get("rotation") || 0)}deg)`, o.querySelector(".rotation-handle")?.setAttribute("aria-valuenow", String(Number(c.get("rotation")) || 0)), o.classList.toggle("locked", c.get("locked") === !0), o.title = c.get("locked") === !0 ? "Locked object: select it and click Unlock to move, resize or delete." : "", o.style.zIndex = String(R().indexOf(e)), c.get("kind") === "shape") qe(t.content.querySelector("svg"), c);
    else if (!t.editor) {
      const p = t.content.querySelector("img"), m = Qe(c.get("source"));
      p.getAttribute("src") !== m && (p.src = m), p.alt = typeof c.get("alt") == "string" ? c.get("alt") : "", xe(p, c, !0);
    }
    if (t.editor) {
      const p = me(c);
      o.style.setProperty("--slide-font-size", p.size / 12.8 + "cqw"), o.style.fontFamily = At[p.family], o.style.color = p.colour, o.style.textAlign = p.align;
      const m = Ce(c);
      t.content.style.backgroundColor = m.fill ? m.fillColour : "transparent", t.content.style.border = m.border ? m.width / 12.8 + "cqw solid " + m.borderColour : "none";
    }
  }
  function Ot() {
    const e = Y.get(D), t = typeof e == "string" ? e : "";
    a("speaker-notes").value !== t && (a("speaker-notes").value = t);
  }
  a("speaker-notes").addEventListener("input", (e) => {
    B || Y.set(D, e.target.value);
  }), a("slide-background").addEventListener("change", (e) => {
    if (B) return;
    const t = e.target.value;
    /^#[0-9a-f]{6}$/i.test(t) && G.set(D, t);
  });
  function xn(e) {
    const t = De.get(e), o = M.get(e);
    if (t !== void 0 && (we.add(t), Te.get(t)?.delete(e), Te.get(t)?.size || Te.delete(t), De.delete(e)), o instanceof s.Map) {
      const c = o.get("slide") || "first";
      De.set(e, c), Pe.set(o, e), Te.has(c) || Te.set(c, /* @__PURE__ */ new Set()), Te.get(c).add(e), we.add(c);
    }
  }
  function $o() {
    De.clear(), Te.clear(), we.clear(), Pe = /* @__PURE__ */ new WeakMap(), de = /* @__PURE__ */ new WeakMap(), M.forEach((e, t) => xn(t)), fe = !0;
  }
  function Kt(e) {
    for (const t of e.changed.get(M) || []) t !== null && xn(t);
    for (const [t, o] of e.changed)
      if (t === ne) fe = !0;
      else if (t === G) for (const c of o) we.add(c);
      else if (Pe.has(t)) xn(Pe.get(t));
      else {
        let c = t;
        for (; c.parent; ) c = c.parent;
        if (!(c instanceof s.XmlFragment)) continue;
        if (!de.has(c))
          for (const [m, E] of b.share) m.startsWith("slide-text-") && de.set(E, m.slice(11));
        const p = De.get(de.get(c));
        p !== void 0 && we.add(p);
      }
  }
  function Gt(e = be()) {
    e.includes(D) || (D = e[0]), Q !== D ? (K = /* @__PURE__ */ new Set([D]), Se = D) : (K = new Set(e.filter((t) => K.has(t))), K.size || K.add(D)), Q = D, e.includes(Se) || (Se = D);
  }
  function Jt() {
    return Gt(), be().filter((e) => K.has(e));
  }
  function bt(e, t = e[0], o = t) {
    K = new Set(e), D = t, Q = t, Se = o, te = null, O.clear();
  }
  function Lt() {
    if (L?.mode === "outline") {
      L.focus(D);
      return;
    }
    a("slide-list").querySelector(`[data-slide-id="${D}"]`)?.focus({ preventScroll: !0 });
  }
  function Yt(e, t = {}) {
    const o = be();
    if (!(B || !o.includes(e))) {
      if (Me(), Gt(o), t.shiftKey) {
        const c = o.indexOf(Se), p = o.indexOf(e), m = o.slice(Math.min(c, p), Math.max(c, p) + 1);
        bt(t.ctrlKey || t.metaKey ? [...K, ...m] : m, e, Se);
      } else if (t.ctrlKey || t.metaKey) {
        const c = new Set(K);
        c.has(e) && c.size > 1 ? c.delete(e) : c.add(e), bt([...c], c.has(e) ? e : c.has(D) ? D : [...c][0], e);
      } else bt([e], e);
      Ae(), Lt();
    }
  }
  function $n() {
    const e = a("object-list");
    if (!e) return;
    const t = R().reverse();
    for (const [o, c] of Fe)
      t.includes(o) || (c.remove(), Fe.delete(o));
    t.forEach((o, c) => {
      const p = M.get(o), m = p.get("kind") === "image", E = p.get("kind") === "shape", S = m ? p.get("alt") : $.get(o)?.editor?.getText(), N = (typeof S == "string" ? S : "").replace(/\s+/g, " ").trim().slice(0, 60), P = E ? "Shape: " + Le(p).label : (m ? "Image: " : "Text: ") + (N || (m ? "Untitled image" : "Empty text box"));
      let j = Fe.get(o);
      j || (j = document.createElement("button"), j.className = "btn-small", j.dataset.objectId = o, j.addEventListener("click", (H) => {
        B || (Me(), Re(o, H.shiftKey, !1, !0), l.tabIndex = -1, l.focus({ preventScroll: !0 }));
      }), Fe.set(o, j)), j.textContent = P + (p.get("groupId") ? " (Grouped)" : "") + (p.get("locked") === !0 ? " (Locked)" : ""), j.title = "Select " + P + ". Shift-click to add or remove from selection.", j.setAttribute("aria-pressed", String(O.has(o))), e.children[c] !== j && e.insertBefore(j, e.children[c] || null);
    });
  }
  function vn() {
    for (const e of l.querySelectorAll(".slide-drop-before, .slide-drop-after, .slide-dragging")) e.classList.remove("slide-drop-before", "slide-drop-after", "slide-dragging");
  }
  function kn() {
    vn(), Ft = null, Pt = [], gn = null;
  }
  const ft = l.querySelector(".rail");
  ft.addEventListener("dragstart", (e) => {
    const t = e.target.closest("[data-slide-id]");
    if (!t || B || be().length < 2 || !e.dataTransfer) {
      e.preventDefault();
      return;
    }
    Me();
    const o = t.dataset.slideId;
    Gt(), K.has(o) || bt([o]), Ft = o, Pt = Jt(), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", "CList slide");
    for (const c of a("slide-list").querySelectorAll("[data-slide-id]")) Pt.includes(c.dataset.slideId) && c.classList.add("slide-dragging");
  }), ft.addEventListener("dragover", (e) => {
    if (!Ft || B) return;
    e.preventDefault(), e.dataTransfer.dropEffect = "move", vn();
    const t = [...a("slide-list").querySelectorAll(":scope > [data-slide-id]")], o = t[Fr(t.map((m) => m.getBoundingClientRect()), e.clientX, e.clientY, L?.mode === "sorter")];
    gn = o?.dataset.slideId || null, (o || t.at(-1))?.classList.add(o ? "slide-drop-before" : "slide-drop-after");
    for (const m of t) Pt.includes(m.dataset.slideId) && m.classList.add("slide-dragging");
    const p = ft.getBoundingClientRect();
    e.clientY < p.top + 35 ? ft.scrollTop -= 18 : e.clientY > p.bottom - 35 && (ft.scrollTop += 18);
  }), ft.addEventListener("dragleave", (e) => {
    ft.contains(e.relatedTarget) || vn();
  }), ft.addEventListener("dragend", () => {
    kn(), Ae();
  }), ft.addEventListener("drop", (e) => {
    if (!Ft || B) return;
    e.preventDefault();
    const t = [...Pt], o = gn;
    kn();
    const c = be(), p = Qr(c, t, o);
    p.every((m, E) => m === c[E]) || (te = null, O.clear(), q?.stopCapturing(), b.transact(() => p.forEach((m, E) => X.set(m, E))), q?.stopCapturing(), Lt(), bn(t.length === 1 ? "Slide moved to position " + (p.indexOf(t[0]) + 1) : t.length + " slides moved"));
  }), ft.addEventListener("keydown", (e) => {
    if (B || e.isComposing) return;
    const t = be(), o = t.indexOf(D);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a")
      e.preventDefault(), e.stopPropagation(), bt(t, D, Se), Ae(), Lt();
    else if (e.key === "Escape")
      e.preventDefault(), e.stopPropagation(), Yt(D);
    else if (e.key === "Delete" || e.key === "Backspace")
      e.preventDefault(), e.stopPropagation(), a("delete-slide").disabled || a("delete-slide").click();
    else if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault(), e.stopPropagation();
      const c = e.key === "ArrowUp" ? -1 : 1;
      e.altKey ? Jo(c) : t[o + c] && Yt(t[o + c], e);
    }
  });
  function Nt() {
    Nn(), $n();
    const e = be(), t = JSON.stringify(e);
    Ft && t !== he && kn(), he = t, Gt(e);
    const o = a("slide-list"), c = new Set(e);
    for (const [S, N] of ue) c.has(S) || (N.button.remove(), ue.delete(S), we.delete(S));
    let p = o.firstElementChild;
    e.forEach((S, N) => {
      let P = ue.get(S);
      if (!P) {
        const Ye = document.createElement("button"), He = document.createElement("div"), mt = document.createElement("div"), Ge = document.createElement("span");
        Ye.className = "clist-action-btn btn-small", Ye.dataset.slideId = S, mt.className = "mini-slide", Ge.className = "slide-number", He.append(Ge, mt), Ye.append(He), Ye.addEventListener("click", (Be) => Yt(S, Be)), P = { button: Ye, thumb: He, preview: mt, label: Ge }, ue.set(S, P), we.add(S);
      }
      const { button: j, thumb: H, preview: _, label: pe } = P, je = "Slide " + (N + 1) + ". Ctrl/Cmd-click to toggle; Shift-click for a range. Drag to move selected slides.";
      j.title !== je && (j.title = je);
      const ce = e.length > 1 && !B;
      j.draggable !== ce && (j.draggable = ce);
      const Xe = String(K.has(S));
      j.getAttribute("aria-pressed") !== Xe && j.setAttribute("aria-pressed", Xe), S === D ? j.hasAttribute("aria-current") || j.setAttribute("aria-current", "true") : j.hasAttribute("aria-current") && j.removeAttribute("aria-current");
      const We = "slide-thumb" + (K.has(S) ? " selected" : "") + (S === D ? " active-slide" : "");
      H.className !== We && (H.className = We), (fe || we.has(S)) && (_.style.backgroundColor = Ie(S), _.replaceChildren(), [...Te.get(S) || []].sort((He, mt) => ze(M.get(He)) - ze(M.get(mt)) || He.localeCompare(mt)).forEach((He, mt) => {
        const Ge = M.get(He), Be = document.createElement("div");
        if (Be.className = "mini-object", Be.style.zIndex = String(mt), Be.style.transform = `rotate(${Number(Ge.get("rotation")) || 0}deg)`, Be.style.left = 100 * Ge.get("x") / w + "%", Be.style.top = 100 * Ge.get("y") / x + "%", Be.style.width = 100 * Ge.get("width") / w + "%", Be.style.height = 100 * Ge.get("height") / x + "%", Ge.get("kind") === "shape") {
          const nt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          qe(nt, Ge), Be.append(nt);
        } else if (Ge.get("kind") === "image") {
          const nt = document.createElement("img");
          nt.src = Qe(Ge.get("source")), nt.alt = "", nt.draggable = !1, xe(nt, Ge), Be.append(nt);
        } else {
          const nt = me(Ge);
          Be.style.color = nt.colour, Be.style.fontFamily = At[nt.family], Be.style.background = "transparent", Be.textContent = b.getXmlFragment("slide-text-" + He).toString().replace(/<[^>]*>/g, " ");
        }
        _.append(Be);
      })), pe.textContent !== String(N + 1) && (pe.textContent = String(N + 1)), p === j ? p = p.nextElementSibling : o.insertBefore(j, p);
    }), we.clear(), fe = !1;
    const m = e.indexOf(D), E = K.size;
    a("slide-label").textContent = "Slide " + (m + 1) + " of " + e.length + (E > 1 ? " · " + E + " selected" : ""), a("duplicate-slide").disabled = B, a("duplicate-slide").title = E > 1 ? "Duplicate " + E + " selected slides" : "Duplicate the selected slide", a("delete-slide").disabled = B || E >= e.length, a("delete-slide").title = E >= e.length ? "At least one slide must remain" : E > 1 ? "Delete " + E + " selected slides" : "Delete selected slide", a("presentation-position").textContent = m + 1 + " / " + e.length, a("previous-slide").disabled = m <= 0, a("next-slide").disabled = m >= e.length - 1, L?.refresh();
  }
  function Ae() {
    Xo();
    const e = be();
    e.includes(D) || (Me(), te = null, O.clear(), D = e[0]), Ot(), A.style.backgroundColor = Ie(D), a("slide-background").value = Ie(D);
    for (const [t, o] of $)
      (!M.has(t) || (M.get(t).get("slide") || "first") !== D) && (o.disposePointer?.(), o.editor?.destroy(), o.node.remove(), $.delete(t), O.delete(t), te === t && (te = [...O].at(-1) || null));
    M.forEach((t, o) => {
      !(t instanceof s.Map) || (t.get("slide") || "first") !== D || ($.has(o) ? ($.get(o).box = t, wn(o)) : Wo(o, t));
    }), Re(te, !1, !0), Nt();
  }
  function Sn(e) {
    if (!$.has(e)) return [];
    const t = M.get(e)?.get("groupId");
    return typeof t == "string" && t ? R().filter((o) => M.get(o).get("groupId") === t) : [e];
  }
  function Vn(e = !1) {
    if (B || it() || !O.size || !e && O.size < 2) return;
    Me();
    const t = "group-" + crypto.randomUUID();
    q?.stopCapturing(), b.transact(() => {
      for (const o of O)
        e ? M.get(o).delete("groupId") : M.get(o).set("groupId", t);
    }), q?.stopCapturing(), ie(e ? "Selected objects ungrouped." : "Selected objects grouped.");
  }
  a("group-objects").addEventListener("click", () => Vn()), a("ungroup-objects").addEventListener("click", () => Vn(!0));
  function En(e, t) {
    const o = { ...e };
    return typeof o.groupId == "string" && o.groupId && (t.has(o.groupId) || t.set(o.groupId, "group-" + crypto.randomUUID()), o.groupId = t.get(o.groupId)), o;
  }
  function Vo(e = !1) {
    if (mn || B) return;
    const t = [...O].sort().map((E) => E + ":" + (M.get(E)?.get("kind") || "text")).join("|");
    if (!e && t === Bn) return;
    Bn = t;
    const o = M.get(te), c = O.size > 1 ? "arrange" : o ? o.get("kind") === "image" ? "images" : o.get("kind") === "shape" ? "appearance" : "text" : "slide", p = l.querySelector(".inspector"), m = p.querySelector('[data-panel="' + c + '"]');
    for (const E of p.querySelectorAll(":scope > .control-section")) E.open = E === m;
    m && (p.scrollTop += m.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientTop);
  }
  function Re(e, t = !1, o = !1, c = !1) {
    for (const ce of O) $.has(ce) || O.delete(ce);
    if (t && e && $.has(e)) {
      const ce = Sn(e), Xe = ce.every((We) => O.has(We));
      for (const We of ce)
        Xe ? O.delete(We) : O.add(We);
    } else if (!o) {
      O.clear();
      for (const ce of Sn(e)) O.add(ce);
    }
    if (o) for (const ce of [...O]) for (const Xe of Sn(ce)) O.add(Xe);
    te = O.has(e) ? e : [...O].at(-1) || null;
    for (const [ce, Xe] of $) Xe.node.classList.toggle("selected", O.has(ce));
    re && !re.current() && re.destroy();
    const p = O.size > 1, m = it();
    l.classList.toggle("multi-selection", p);
    const E = [...O].map((ce) => M.get(ce)?.get("groupId")), S = E.length > 1 && !!E[0] && E.every((ce) => ce === E[0]);
    a("group-objects").disabled = m || !p || S, a("ungroup-objects").disabled = m || !E.some(Boolean), a("lock-objects").disabled = !O.size || [...O].every((ce) => M.get(ce)?.get("locked") === !0), a("unlock-objects").disabled = !m, a("distribute-horizontal").disabled = a("distribute-vertical").disabled = m || O.size < 3;
    for (const ce of ["left", "center", "right", "top", "middle", "bottom"]) a("align-" + ce).disabled = m || !p;
    const N = te ? M.get(te) : null;
    ee?.update(N?.get("kind") === "image" && !p, !m && !B), a("selection-details") && (a("selection-details").textContent = p ? O.size + " objects selected. Drag an object or use arrow keys to move together." : N ? `${te}
Position: ${Math.round(N.get("x"))}, ${Math.round(N.get("y"))}
Size: ${Math.round(N.get("width"))} × ${Math.round(N.get("height"))}` : "Select an object"), a("keep-aspect-ratio").disabled = m || p || N?.get("kind") !== "image", a("keep-aspect-ratio").checked = N?.get("kind") === "image" && N.get("keepAspectRatio") !== !1;
    const P = N ? $e(N) : { fit: "contain" }, j = m || p || N?.get("kind") !== "image";
    a("image-description").disabled = j;
    const H = !p && N?.get("kind") === "image" && typeof N.get("alt") == "string" ? N.get("alt") : "";
    a("image-description").value !== H && (a("image-description").value = H), a("replace-image").disabled = j, a("crop-image").disabled = j, a("image-fit").disabled = j, a("image-fit").value = P.fit, a("cut-objects").disabled = !O.size || m, a("copy-objects").disabled = !O.size, lo(), a("paste-objects").disabled = !Ne?.items.length, a("duplicate").disabled = !te || p, a("delete").disabled = m || !te;
    const _ = R(), pe = _.indexOf(te);
    a("bring-forward").disabled = m || p || pe < 0 || pe === _.length - 1, a("send-backward").disabled = m || p || pe <= 0, a("bold").disabled = p || !$.get(te)?.editor, a("italic").disabled = p || !$.get(te)?.editor, a("edit-link").disabled = p || !$.get(te)?.editor, a("remove-link").disabled = p || !$.get(te)?.editor, ut && te !== ut && io(), a("bullet-list").disabled = p || !$.get(te)?.editor, a("ordered-list").disabled = p || !$.get(te)?.editor;
    for (const ce of ["font-family", "font-size", "text-colour", "text-align"]) a(ce) && (a(ce).disabled = p || !$.get(te)?.editor);
    const je = N && !p && (!!$.get(te)?.editor || N.get("kind") === "shape");
    for (const ce of ["fill-enabled", "fill-colour", "border-enabled", "border-colour", "border-width"]) a(ce).disabled = !je;
    if (je) {
      const ce = Ce(N);
      a("fill-enabled").checked = ce.fill, a("fill-colour").value = ce.fillColour, a("fill-colour").disabled = !ce.fill, a("border-enabled").checked = ce.border, a("border-colour").value = ce.borderColour, a("border-width").value = String(ce.width), a("border-colour").disabled = a("border-width").disabled = !ce.border;
    }
    if (N && !p && $.get(te)?.editor) {
      const ce = me(N);
      a("font-family").value = ce.family, a("font-size").value = String(Math.round(ce.size)), a("text-colour").value = ce.colour, a("text-align") && (a("text-align").value = ce.align);
    }
    $n(), Vo(c), fn?.schedule(), yt();
  }
  function yt() {
    const e = O.size === 1 ? $.get(te) : null;
    I?.update(O.size === 0 && !B), U?.update(B ? [] : [...O].map((m) => M.get(m)).filter(Boolean), !!e && e.box.get("kind") !== "image");
    const t = e?.editor, o = !!t && !t.isDestroyed && !B, c = e ? me(e.box) : {}, p = o ? t.getAttributes("slideTextStyle") : {};
    Z?.update(o, { family: p.fontFamily || c.family, size: p.fontSize || c.size, colour: p.textColour || c.colour, highlight: p.highlightColour }, !!t && t.isEditable && e.box.get("locked") !== !0);
  }
  function _t(e, t, o) {
    if (B || e.button !== 0) return;
    if (e.preventDefault(), e.stopPropagation(), q?.stopCapturing(), q && (q.captureTimeout = 1 / 0), Re(t, !1, o === "move" && O.has(t), !0), it()) {
      Me(), ie("Unlock selected objects before moving or resizing.", "error");
      return;
    }
    $.get(t)?.node.focus({ preventScroll: !0 });
    const c = M.get(t);
    if (!c) return;
    (o === "resize" || o.startsWith("edge-")) && Wn(c);
    const p = w / A.getBoundingClientRect().width, m = [...O].map((S) => ({ id: S, ...M.get(S).toJSON() })), E = Zt(m);
    ge = {
      imageMode: ee?.mode || "resize",
      imageCrop: Ze(c),
      rotation: Number(c.get("rotation")) || 0,
      members: m,
      id: t,
      action: o,
      startX: e.clientX,
      startY: e.clientY,
      scale: p,
      original: o === "move" ? E : {
        x: c.get("x"),
        y: c.get("y"),
        width: c.get("width"),
        height: c.get("height")
      }
    }, ge.target = e.currentTarget, ge.pointerId = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId), e.currentTarget.addEventListener("pointermove", Yn), e.currentTarget.addEventListener("pointerup", Me, { once: !0 }), e.currentTarget.addEventListener("pointercancel", Me, { once: !0 });
  }
  function Zt(e) {
    const t = Math.min(...e.map((c) => c.x)), o = Math.min(...e.map((c) => c.y));
    return { x: t, y: o, width: Math.max(...e.map((c) => c.x + c.width)) - t, height: Math.max(...e.map((c) => c.y + c.height)) - o };
  }
  function it() {
    return [...O].some((e) => M.get(e)?.get("locked") === !0);
  }
  function Kn(e) {
    B || !O.size || (Me(), b.transact(() => {
      for (const t of O) M.get(t)?.set("locked", e);
    }), ie(e ? "Selected objects locked." : "Selected objects unlocked."));
  }
  a("lock-objects").addEventListener("click", () => Kn(!0)), a("unlock-objects").addEventListener("click", () => Kn(!1));
  function Qt(e) {
    const t = (Number(e.rotation) || 0) * Math.PI / 180, o = Math.abs(e.width * Math.cos(t)) + Math.abs(e.height * Math.sin(t)), c = Math.abs(e.width * Math.sin(t)) + Math.abs(e.height * Math.cos(t));
    return { x: e.x + (e.width - o) / 2, y: e.y + (e.height - c) / 2, width: o, height: c };
  }
  function Ko(e) {
    if (B || it() || O.size < 2) return;
    Me();
    const t = [...O].map((c) => ({ id: c, ...M.get(c).toJSON() })), o = Zt(t.map(Qt));
    q?.stopCapturing(), b.transact(() => {
      for (const c of t) {
        const p = M.get(c.id), m = Qt(c);
        let E = 0, S = 0;
        e === "left" && (E = o.x - m.x), e === "center" && (E = o.x + o.width / 2 - m.x - m.width / 2), e === "right" && (E = o.x + o.width - m.x - m.width), e === "top" && (S = o.y - m.y), e === "middle" && (S = o.y + o.height / 2 - m.y - m.height / 2), e === "bottom" && (S = o.y + o.height - m.y - m.height), ["left", "center", "right"].includes(e) ? p.set("x", c.x + E) : p.set("y", c.y + S);
      }
    }, "geometry"), q?.stopCapturing();
  }
  for (const e of ["left", "center", "right", "top", "middle", "bottom"])
    a("align-" + e).addEventListener("click", () => Ko(e));
  function Gn(e) {
    if (B || it() || O.size < 3) return;
    Me();
    const t = e ? "y" : "x", o = e ? "height" : "width", c = [...O].map((j) => {
      const H = M.get(j).toJSON();
      return { id: j, box: H, bounds: Qt(H) };
    }).sort((j, H) => j.bounds[t] - H.bounds[t] || j.id.localeCompare(H.id)), p = c[0], m = c[c.length - 1], E = p.bounds[t], S = m.bounds[t] + m.bounds[o], N = c.reduce((j, H) => j + H.bounds[o], 0), P = (S - E - N) / (c.length - 1);
    if (P < -1e-6) {
      const H = "Not enough room " + (e ? "vertically" : "horizontally") + ": the objects need " + Math.ceil(N) + " px, but their outer edges span only " + Math.floor(S - E) + " px. Move the outermost objects farther apart or make the objects smaller.";
      a("distribution-status").textContent = H, ie(H, "error");
      return;
    }
    q?.stopCapturing(), b.transact(() => {
      let j = E + p.bounds[o] + Math.max(0, P);
      for (let H = 1; H < c.length - 1; H++) {
        const _ = c[H];
        M.get(_.id).set(t, _.box[t] + j - _.bounds[t]), j += _.bounds[o] + Math.max(0, P);
      }
    }, "geometry"), q?.stopCapturing(), a("distribution-status").textContent = "Distributed " + c.length + " objects " + (e ? "vertically" : "horizontally") + " with " + Math.round(Math.max(0, P)) + " px gaps.";
  }
  a("distribute-horizontal").addEventListener("click", () => Gn(!1)), a("distribute-vertical").addEventListener("click", () => Gn(!0));
  function Cn() {
    if (B) return;
    if (it()) {
      ie("Unlock selected objects before deleting.", "error");
      return;
    }
    const e = [...O];
    b.transact(() => e.forEach((t) => M.delete(t)));
  }
  function Jn(e, t, o, c, p) {
    let m = { position: e, guide: null }, E = c + 1e-6;
    for (const S of o)
      for (const N of [0, t / 2, t]) {
        const P = S - N, j = Math.abs(P - e);
        P >= 0 && P <= p - t && j < E && (E = j, m = { position: P, guide: S });
      }
    return m;
  }
  function Go(e, t, o, c, p, m) {
    const E = [0, w / 2, w], S = [0, x / 2, x];
    for (const N of R()) {
      if (N === e || O.has(N)) continue;
      const P = M.get(N), j = Number(P.get("x")), H = Number(P.get("y")), _ = Number(P.get("width")), pe = Number(P.get("height"));
      [j, H, _, pe].every(Number.isFinite) && (E.push(j, j + _ / 2, j + _), S.push(H, H + pe / 2, H + pe));
    }
    return { x: Jn(t, c, E, m, w), y: Jn(o, p, S, m, x) };
  }
  function Yn(e) {
    if (!ge) return;
    if (it()) {
      Me(), ie("Movement stopped because an object was locked.", "error");
      return;
    }
    const { id: t, action: o, startX: c, startY: p, scale: m, original: E } = ge, S = M.get(t);
    if (!S) return;
    const N = (e.clientX - c) * m, P = (e.clientY - p) * m;
    b.transact(() => {
      if (o.startsWith("edge-")) {
        const j = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: w, height: x }, H = Lr(E, o.slice(5), N, P, ge.rotation, {
          minWidth: $.get(t)?.editor ? 100 : 1,
          minHeight: $.get(t)?.editor ? 55 : 1,
          maxWidth: Math.max(E.width, j.width),
          maxHeight: Math.max(E.height, j.height)
        });
        for (const [_, pe] of Object.entries(H)) S.set(_, pe);
      } else if (o === "rotate")
        S.set("rotation", Co(ge.rotation, e.clientX - c));
      else if (o === "move") {
        let j = Math.max(0, Math.min(w - E.width, E.x + N)), H = Math.max(0, Math.min(x - E.height, E.y + P));
        if (C.hidden = T.hidden = !0, !e.altKey) {
          const _ = Go(t, j, H, E.width, E.height, 6 * m);
          j = _.x.position, H = _.y.position, _.x.guide !== null && (C.hidden = !1, C.style.left = 100 * _.x.guide / w + "%"), _.y.guide !== null && (T.hidden = !1, T.style.top = 100 * _.y.guide / x + "%");
        }
        for (const _ of ge.members) {
          const pe = M.get(_.id);
          pe && (pe.set("x", Math.round(_.x + j - E.x)), pe.set("y", Math.round(_.y + H - E.y)));
        }
      } else if (S.get("kind") === "image" && (ge.imageMode === "resize" || S.get("keepAspectRatio") !== !1)) {
        const j = ge.imageMode === "resize" ? E.width / E.height : z(S), H = Math.abs(N / E.width) >= Math.abs(P / E.height) ? E.width + N : (E.height + P) * j, _ = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: w, height: x }, pe = Qo(H, j, Math.min(w - E.x, _.width), Math.min(x - E.y, _.height));
        S.set("width", pe.width), S.set("height", pe.height);
      } else {
        const j = $.get(t)?.editor ? 100 : 1, H = $.get(t)?.editor ? 55 : 1, _ = S.get("kind") === "image" && ge.imageMode === "crop" ? ge.imageCrop : { width: w, height: x };
        S.set("width", Math.max(j, Math.min(w - E.x, _.width, E.width + N))), S.set("height", Math.max(H, Math.min(x - E.y, _.height, E.height + P)));
      }
      if (S.get("kind") === "image" && (o === "resize" || o.startsWith("edge-"))) {
        const j = { width: S.get("width"), height: S.get("height") };
        for (const [H, _] of Object.entries(Ar(E, j, ge.imageMode, ge.imageCrop))) S.set(H, _);
      }
    }, "geometry");
  }
  function Me(e) {
    $t?.cancel(), C.hidden = T.hidden = !0;
    const t = ge?.target || e?.currentTarget;
    t?.removeEventListener("pointermove", Yn), t?.removeEventListener("pointerup", Me), t?.removeEventListener("pointercancel", Me), ge && t?.hasPointerCapture(ge.pointerId) && t.releasePointerCapture(ge.pointerId), ge = null, q && (q.captureTimeout = 500, q.stopCapturing());
  }
  b.on("beforeObserverCalls", Kt), M.observeDeep(Ae), X.observe(Ae), ne.observe(Ae), G.observe(Ae), oe.observe(qt), Y.observe(Ot), b.on("update", Nt), b.on("update", Rt), a("add-slide").addEventListener("click", () => {
    if (!B) {
      Me();
      try {
        if (v.has(a("slide-layout").value)) {
          tr(v.get(a("slide-layout").value));
          return;
        }
        const e = be(), t = "slide-" + crypto.randomUUID(), o = f.get(a("slide-layout").value) || f.values().next().value, c = o.objects.map((m) => ({ ...m, id: at() })), p = /* @__PURE__ */ new Map();
        D = t, te = null, O.clear(), q?.stopCapturing(), b.transact(() => {
          X.size || X.set("first", 0), X.set(t, Math.max(...e.map((m) => X.get(m) || 0)) + 1), o.background !== void 0 && G.set(t, o.background), o.notes !== void 0 && Y.set(t, o.notes);
          for (const m of c) {
            const { id: E, text: S, shapeId: N, group: P, ...j } = m, _ = { ...m.kind === "shape" ? Xn(k.get(N)) : {}, rotation: 0, ...j, slide: t, layer: Math.max(-1, ...R().map((pe) => ze(M.get(pe)))) + 1 };
            P && (p.has(P) || p.set(P, "group-" + crypto.randomUUID()), _.groupId = p.get(P)), m.kind === "image" && (_.aspectRatio = m.width / m.height), M.set(E, new s.Map(Object.entries(_)));
          }
        });
        for (const m of c) {
          if (m.kind !== "text") continue;
          const E = m.text.split(`
`).map((S) => ({ type: "paragraph", content: S ? [{ type: "text", text: S }] : [] }));
          $.get(m.id).editor.commands.setContent({ type: "doc", content: E });
        }
        q?.stopCapturing(), Ae();
      } catch (e) {
        console.error("Slides layout failed:", e), ie("Could not create slide: " + e.message, "error");
      }
    }
  }), a("duplicate-slide").addEventListener("click", () => {
    if (!B) {
      Me();
      try {
        const e = Jt(), t = be(), o = e.map((p) => {
          const m = "slide-" + crypto.randomUUID(), E = /* @__PURE__ */ new Map(), S = R(p).map((N) => {
            const P = new s.Map(Object.entries(En(M.get(N).toJSON(), E)));
            P.set("slide", m);
            const j = at(), H = b.getXmlFragment("slide-text-" + j), _ = b.getXmlFragment("slide-text-" + N).toArray().map((pe) => pe.clone());
            return q?.addToScope(H), { id: j, box: P, fragment: H, text: _ };
          });
          return { source: p, id: m, copies: S };
        }), c = o.map((p) => p.id);
        t.splice(t.indexOf(e.at(-1)) + 1, 0, ...c), bt(c), q?.stopCapturing(), b.transact(() => {
          t.forEach((p, m) => X.set(p, m));
          for (const p of o) {
            G.has(p.source) && G.set(p.id, G.get(p.source)), typeof Y.get(p.source) == "string" && Y.set(p.id, Y.get(p.source));
            for (const m of p.copies)
              M.set(m.id, m.box), m.text.length && m.fragment.insert(0, m.text);
          }
        }), q?.stopCapturing(), Ae(), bn(o.length === 1 ? "Slide duplicated" : o.length + " slides duplicated"), Lt();
      } catch (e) {
        console.error("Slides duplication failed:", e), ie("Could not duplicate slide: " + e.message, "error");
      }
    }
  });
  function Jo(e) {
    if (B) return;
    Me();
    const t = be(), o = Zr(t, Jt(), e);
    o.every((c, p) => c === t[p]) || (q?.stopCapturing(), b.transact(() => o.forEach((c, p) => X.set(c, p))), q?.stopCapturing(), Lt());
  }
  a("delete-slide").addEventListener("click", () => {
    const e = Jt(), t = be();
    if (e.length >= t.length || B) return;
    const o = () => Yo(e);
    if (typeof window.buildDialogModal == "function") {
      const c = document.createElement("p");
      c.textContent = e.length === 1 ? "Delete slide " + (t.indexOf(e[0]) + 1) + "? Its objects and speaker notes will be removed." : "Delete " + e.length + " selected slides? Their objects and speaker notes will be removed.", window.buildDialogModal(e.length === 1 ? "Delete slide" : "Delete slides", c, [
        { label: "Cancel", secondary: !0, onClick: (p) => p() },
        { label: e.length === 1 ? "Delete slide" : "Delete slides", onClick: (p) => {
          p(), o();
        } }
      ]);
    } else {
      const c = document.createElement("dialog"), p = document.createElement("p");
      p.textContent = "Delete " + e.length + " selected slide(s)?", c.append(p);
      for (const [m, E, S] of [["Cancel", !0, () => {
      }], ["Delete slides", !1, o]]) {
        const N = document.createElement("button");
        N.className = E ? "btn-small btn-secondary" : "btn-small", N.textContent = m, N.addEventListener("click", () => {
          c.close(), c.remove(), S();
        }), c.append(N);
      }
      c.addEventListener("cancel", () => c.remove(), { once: !0 }), document.body.append(c), c.showModal();
    }
  });
  function Yo(e) {
    const t = be(), o = new Set(t.filter((E) => e.includes(E)));
    if (B || !o.size || o.size >= t.length) return;
    Me();
    const c = t.filter((E) => !o.has(E)), p = c[Math.min(t.indexOf(D), c.length - 1)], m = [...M].filter(([, E]) => o.has(E.get("slide") || "first") && (!E.get("kind") || E.get("kind") === "text")).map(([E]) => b.getXmlFragment("slide-text-" + E));
    for (const E of m) q?.addToScope(E);
    bt([p]), q?.stopCapturing(), b.transact(() => {
      M.forEach((E, S) => {
        o.has(E.get("slide") || "first") && M.delete(S);
      });
      for (const E of m) E.length && E.delete(0, E.length);
      X.size || t.forEach((E, S) => X.set(E, S));
      for (const E of o)
        X.delete(E), G.delete(E), Y.delete(E);
    }), q?.stopCapturing(), Ae(), Lt();
  }
  a("save-layout").disabled = typeof r.onSaveLayout != "function", a("save-layout").addEventListener("click", () => r.onSaveLayout?.());
  async function An(e) {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(e.type)) throw new Error("Choose a PNG, JPEG, GIF, or WebP image.");
    const t = await new Promise((c, p) => {
      const m = new FileReader();
      m.onload = () => c(m.result), m.onerror = () => p(m.error || new Error("Could not read the image.")), m.onabort = () => p(new Error("Image reading was cancelled.")), m.readAsDataURL(e);
    });
    if (!Qe(t)) throw new Error("Unsupported image data.");
    const o = new Image();
    return o.src = t, await o.decode(), { source: t, image: o };
  }
  a("image-description").addEventListener("input", (e) => {
    const t = M.get(te);
    B || O.size !== 1 || t?.get("kind") !== "image" || t.get("locked") === !0 || t.set("alt", e.target.value.slice(0, 2e3));
  }), a("replace-image").addEventListener("click", () => {
    const e = M.get(te);
    B || O.size !== 1 || e?.get("kind") !== "image" || e.get("locked") === !0 || (lt = { document: b, id: te }, a("replace-image-file").click());
  }), a("replace-image-file").addEventListener("change", async (e) => {
    const t = e.target.files[0], o = lt;
    if (lt = null, !(!t || !o))
      try {
        const { source: c, image: p } = await An(t), m = M.get(o.id);
        if (b !== o.document || m?.get("kind") !== "image") throw new Error("The original image is no longer available.");
        if (B || m.get("locked") === !0) throw new Error("Return to editing and unlock the image before replacing it.");
        q?.stopCapturing(), b.transact(() => {
          if (m.set("source", c), m.set("imageRatio", p.naturalWidth / p.naturalHeight), m.set("aspectRatio", m.get("width") / m.get("height")), m.delete("cropImageWidth"), m.delete("cropImageHeight"), m.get("imageFit") === "cover") {
            const E = Math.max(m.get("width"), m.get("height") * p.naturalWidth / p.naturalHeight);
            m.set("cropImageWidth", E), m.set("cropImageHeight", E * p.naturalHeight / p.naturalWidth);
          }
        }), q?.stopCapturing(), ie("Image replaced.");
      } catch (c) {
        console.error("Slides image replacement failed:", c), ie("Could not replace image: " + c.message, "error");
      } finally {
        e.target.value = "";
      }
  }), a("add-image").addEventListener("click", () => {
    try {
      V.image();
    } catch (e) {
      ie("Could not open image picker: " + e.message, "error");
    }
  }), a("image-file").addEventListener("change", async (e) => {
    const t = e.target.files[0];
    if (!t) return;
    const o = b, c = D;
    try {
      const { source: p, image: m } = await An(t);
      if (b !== o || !be().includes(c)) throw new Error("The destination slide is no longer open.");
      if (B) throw new Error("Return to editing before adding an image.");
      D = c;
      const E = Math.min(1, 800 / m.naturalWidth, 500 / m.naturalHeight), S = Math.max(1, Math.round(m.naturalWidth * E)), N = Math.max(1, Math.round(m.naturalHeight * E)), P = at();
      vt(P, (w - S) / 2, (x - N) / 2, S, N, p, t.name), Re(P), ie("Image added");
    } catch (p) {
      console.error("Slides image could not load:", p), ie("Image could not load: " + p.message, "error");
    } finally {
      e.target.value = "";
    }
  });
  function Mn() {
    if (!(B || !O.size))
      try {
        const e = new s.Doc(), t = R().filter((c) => O.has(c)).map((c, p) => {
          const m = b.getXmlFragment("slide-text-" + c).toArray().map((E) => E.clone());
          return m.length && e.getXmlFragment("text-" + p).insert(0, m), { data: M.get(c).toJSON(), index: p };
        }), o = new Set(t.flatMap((c) => c.data.referenceUrls || []));
        for (const c of nn()) o.has(c.url) && e.getMap("clist_refs").set(c.url, JSON.stringify(c));
        return Ne?.document.destroy(), Ne = { document: e, items: t, sourceDocument: b, sourceSlide: D, pastes: 0, token: crypto.randomUUID() }, a("paste-objects").disabled = !1, ie("Copied " + t.length + " object" + (t.length === 1 ? "." : "s.")), !0;
      } catch (e) {
        return console.error("Slides object copy failed:", e), ie("Could not copy objects: " + e.message, "error"), !1;
      }
  }
  function _n() {
    if (!(B || !Ne?.items.length)) {
      Me();
      try {
        const e = Zt(Ne.items.map((N) => N.data)), t = Ne.cut && Ne.pastes === 0 ? 0 : Ne.sourceDocument === b && Ne.sourceSlide === D ? 28 * (Ne.pastes + 1) : 28 * Ne.pastes, o = Ue?.document === b && Ue.slide === D ? Ue : null, { x: c, y: p } = Sr(e, o, w, x, t), m = Math.max(-1, ...R().map((N) => ze(M.get(N)))), E = /* @__PURE__ */ new Map(), S = Ne.items.map((N, P) => {
          const j = at(), H = new s.Map(Object.entries({ ...En(N.data, E), slide: D, x: N.data.x + c, y: N.data.y + p, layer: m + P + 1 })), _ = b.getXmlFragment("slide-text-" + j);
          q?.addToScope(_);
          const pe = Ne.document.getXmlFragment("text-" + N.index).toArray().map((je) => je.clone());
          return { id: j, box: H, fragment: _, text: pe };
        });
        q?.stopCapturing(), b.transact(() => {
          Ne.document.getMap("clist_refs").forEach((N) => {
            try {
              on([JSON.parse(N)]);
            } catch {
            }
          });
          for (const N of S)
            M.set(N.id, N.box), N.text.length && N.fragment.insert(0, N.text);
        }), q?.stopCapturing(), Ne.pastes++, O.clear();
        for (const N of S) O.add(N.id);
        te = S[S.length - 1].id, Re(te, !1, !0), l.tabIndex = -1, l.focus({ preventScroll: !0 }), ie("Pasted " + S.length + " object" + (S.length === 1 ? "." : "s."));
      } catch (e) {
        console.error("Slides object paste failed:", e), ie("Could not paste objects: " + e.message, "error");
      }
    }
  }
  function Zn(e = null) {
    if (!(B || !O.size)) {
      if (it()) {
        ie("Unlock selected objects before cutting.", "error");
        return;
      }
      if (Mn())
        try {
          e && Qn(e), Ne.cut = !0;
          const t = O.size;
          q?.stopCapturing(), Cn(), q?.stopCapturing(), l.tabIndex = -1, l.focus({ preventScroll: !0 }), ie("Cut " + t + " object" + (t === 1 ? "." : "s."));
        } catch (t) {
          console.error("Slides object cut failed:", t), ie("Could not cut objects: " + t.message, "error");
        }
    }
  }
  a("cut-objects").addEventListener("click", () => Zn()), a("copy-objects").addEventListener("click", Mn), a("paste-objects").addEventListener("click", _n);
  function _o(e) {
    return e.isContentEditable || !!e.closest?.('input, textarea, select, [contenteditable="true"]');
  }
  function Qn(e) {
    e.clipboardData.setData("application/x-clist-slide-objects", Ne.token), e.clipboardData.setData("text/plain", Ne.items.map((t) => Ne.document.getXmlFragment("text-" + t.index).toString().replace(/<[^>]*>/g, " ") || t.data.alt || "Slide object").join(`
`)), e.preventDefault(), e.stopImmediatePropagation();
  }
  function eo(e) {
    if (!(B || !O.size || !e.clipboardData || !l.getClientRects().length) && Eo(l, e.target, document.activeElement, document) && Mn())
      try {
        Qn(e);
      } catch (t) {
        console.error("Slides clipboard write failed:", t), ie("Could not write objects to clipboard: " + t.message, "error");
      }
  }
  document.addEventListener("copy", eo, !0);
  function to(e) {
    B || !O.size || !e.clipboardData || !l.getClientRects().length || Eo(l, e.target, document.activeElement, document) && (e.preventDefault(), e.stopImmediatePropagation(), Zn(e));
  }
  document.addEventListener("cut", to, !0);
  function no(e) {
    if (B || !e.clipboardData || !l.getClientRects().length) return;
    const t = l.contains(e.target), o = e.target === document.body || e.target === document.documentElement || e.target === document;
    if (!t && !(o && (l.contains(document.activeElement) || rt)) || !t && document.activeElement?.closest?.('input, textarea, select, [contenteditable="true"]') || e.target.closest?.("input, textarea, select")) return;
    const c = e.target.closest?.(".slide-object");
    if (_o(e.target) && c && O.has(c.dataset.id) && et === c.dataset.id) return;
    const m = e.clipboardData.getData("application/x-clist-slide-objects");
    if (m && m === Ne?.token) {
      e.preventDefault(), e.stopImmediatePropagation(), _n();
      return;
    }
    const E = e.clipboardData.getData("text/plain");
    if (E) {
      e.preventDefault(), e.stopImmediatePropagation();
      try {
        Me(), q?.stopCapturing();
        const S = at(), N = E.replace(/\r\n?/g, `
`).split(`
`).map((pe) => ({
          type: "paragraph",
          content: pe ? [{ type: "text", text: pe }] : []
        })), P = N.reduce((pe, je) => pe + Math.max(1, Math.ceil((je.content[0]?.text.length || 0) / 45)), 0), j = 690, H = Math.min(500, Math.max(100, P * 42)), _ = Ue?.document === b && Ue.slide === D ? Ue : { x: 160, y: 160 };
        vt(S, Math.max(0, Math.min(w - j, _.x)), Math.max(0, Math.min(x - H, _.y)), j, H), $.get(S).editor.commands.setContent({ type: "doc", content: N }), q?.stopCapturing(), Re(S), $.get(S).editor.commands.focus("end"), ie("Pasted text into a new text box.");
      } catch (S) {
        console.error("Slides text paste failed:", S), ie("Could not paste text: " + S.message, "error");
      }
    }
  }
  document.addEventListener("paste", no, !0);
  function oo(e) {
    const t = A.getBoundingClientRect();
    t.width <= 0 || t.height <= 0 || e.clientX < t.left || e.clientX > t.right || e.clientY < t.top || e.clientY > t.bottom || (Ue = { document: b, slide: D, x: Math.round((e.clientX - t.left) * w / t.width), y: Math.round((e.clientY - t.top) * x / t.height) });
  }
  l.addEventListener("pointermove", oo), fn = Or(l, A, {
    views: () => [...$.values()],
    selected: () => [...O].map((e) => $.get(e)).filter(Boolean),
    presenting: () => B,
    size: (e) => me(e).size,
    error: (e) => ie("Could not fit text: " + e.message, "error"),
    apply: (e) => {
      e.length && (q?.stopCapturing(), b.transact(() => {
        for (const { box: t, view: o, size: c, scale: p } of e) {
          t.set("fontSize", c);
          const m = o.editor, E = m.schema.marks.slideTextStyle, S = m.state.tr;
          m.state.doc.descendants((N, P) => {
            if (!N.isText) return;
            const j = N.marks.find((H) => H.type === E);
            j?.attrs.fontSize && S.addMark(P, P + N.nodeSize, E.create({ ...j.attrs, fontSize: Oo(j.attrs.fontSize, p) }));
          }), S.docChanged && m.view.dispatch(S);
        }
      }), q?.stopCapturing(), yt());
    }
  }), $t = Br(l, A, {
    selected: () => [...O],
    slideId: () => D,
    objects: () => R().map((e) => ({ id: e, ...Qt(M.get(e).toJSON()) })),
    select: (e) => {
      O.clear();
      for (const t of e) $.has(t) && O.add(t);
      Re(e.at(-1) || null, !1, !0);
    }
  }), l.addEventListener("pointerdown", (e) => {
    const t = e.target;
    e.button !== 0 || B || !t.closest?.(".canvas-space") || t.closest(".slide-crop-stage, .slide-object, input, textarea, select, button, a") || (e.preventDefault(), rt = !0, oo(e), Me(), t === A && $t.begin(e), e.shiftKey || Re(null), et = null, l.contains(document.activeElement) && document.activeElement.blur?.(), window.getSelection()?.removeAllRanges(), l.tabIndex = -1, l.focus({ preventScroll: !0 }));
  }, !0);
  function ro(e) {
    if (B) return;
    const t = k.get(e);
    if (!t) {
      ie("This shape is not available in the catalog.", "error");
      return;
    }
    const o = at(), { width: c, height: p } = t, m = new s.Map(Object.entries({ ...Xn(t), slide: D, x: Math.min(160, w - c), y: Math.min(180, x - p), width: c, height: p, rotation: 0, layer: Math.max(-1, ...R().map((E) => ze(M.get(E)))) + 1 }));
    M.set(o, m), Re(o), $.get(o).node.focus({ preventScroll: !0 });
  }
  function at() {
    return `box-${crypto.randomUUID()}`;
  }
  a("add-text").addEventListener("click", () => {
    const e = at();
    vt(e, 160, 220, 430, 130), Re(e), $.get(e)?.editor.commands.focus();
  }), a("duplicate").addEventListener("click", () => {
    if (B || !te) return;
    const e = te, t = M.get(e), o = at(), c = new s.Map(Object.entries({ ...t.toJSON(), locked: !1, x: Math.min(w - t.get("width"), t.get("x") + 28), y: Math.min(x - t.get("height"), t.get("y") + 28), layer: Math.max(...R().map((E) => ze(M.get(E)))) + 1 }));
    c.delete("groupId");
    const p = b.getXmlFragment("slide-text-" + o);
    q?.addToScope(p);
    const m = b.getXmlFragment("slide-text-" + e).toArray().map((E) => E.clone());
    b.transact(() => {
      M.set(o, c), m.length && p.insert(0, m);
    }), Re(o);
  }), a("delete").addEventListener("click", Cn);
  function Bt(e) {
    const t = $.get(te), o = t?.editor;
    if (B || !o || O.size !== 1 || t.box.get("locked") === !0) return;
    const c = o.state.selection.empty;
    try {
      q?.stopCapturing(), e(c ? o.chain().selectAll() : o.chain()).run(), c && o.commands.setTextSelection(o.state.selection.from), q?.stopCapturing(), en(o), yt();
    } catch (p) {
      console.error("Slides text formatting:", p), ie("Could not format selected text: " + p.message, "error");
    }
  }
  function en(e) {
    if (e.isDestroyed) return;
    const { from: t, to: o } = e.state.selection;
    e.commands.setTextSelection({ from: t, to: o }), e.view.focus();
  }
  a("bold").addEventListener("click", () => Bt((e) => e.toggleBold())), a("italic").addEventListener("click", () => Bt((e) => e.toggleItalic())), a("bullet-list").addEventListener("click", () => Bt((e) => e.toggleBulletList())), a("ordered-list").addEventListener("click", () => Bt((e) => e.toggleOrderedList()));
  function io() {
    ct?.close(), ut = null;
  }
  a("edit-link").addEventListener("click", () => ct?.open()), a("remove-link").addEventListener("click", () => Bt((e) => e.unsetLink())), l.addEventListener("click", (e) => {
    const t = e.target.closest?.(".text-content a");
    if (!B || !t) return;
    e.preventDefault(), e.stopImmediatePropagation();
    const o = t.getAttribute("href") || "";
    Fo(o) ? window.open(o, "_blank", "noopener,noreferrer") : (console.error("Slides blocked unsupported link:", o), a("presentation-status").textContent = "This link has an unsupported URL.");
  }, !0);
  function ao(e) {
    if (B || it() || !te) return;
    const t = R(), o = t.indexOf(te);
    o < 0 || !t[o + e] || ([t[o], t[o + e]] = [t[o + e], t[o]], b.transact(() => t.forEach((c, p) => M.get(c).set("layer", p)), "layer"));
  }
  a("bring-forward").addEventListener("click", () => ao(1)), a("send-backward").addEventListener("click", () => ao(-1));
  function Zo(e, t) {
    const o = M.get(te);
    B || O.size !== 1 || o?.get("kind") !== "image" || o.get("locked") === !0 || b.transact(() => {
      t === "cover" && o.get("imageFit") !== "cover" ? (o.delete("cropImageWidth"), o.delete("cropImageHeight"), o.set(e, t), Wn(o)) : o.set(e, t);
    });
  }
  a("image-fit").addEventListener("change", (e) => {
    ["contain", "cover"].includes(e.target.value) && Zo("imageFit", e.target.value);
  });
  function so() {
    const e = te, t = M.get(e), o = $.get(e);
    if (B || O.size !== 1 || t?.get("kind") !== "image" || t.get("locked") || !o) return;
    re?.destroy(), Me();
    const c = Qe(t.get("source"));
    if (!c) return;
    const p = b, m = D, E = r.captureSession?.(), S = JSON.stringify(t.toJSON()), N = Number(t.get("imageRatio")) || t.get("width") / t.get("height"), P = zr(t, N), j = Math.min(w, x * N, t.get("width") / P.width), H = j / N, _ = Math.max(0, Math.min(w - j, t.get("x") - j * P.x)), pe = Math.max(0, Math.min(x - H, t.get("y") - H * P.y)), je = document.createElement("div");
    je.className = "slide-direct-crop", je.style.left = 100 * _ / w + "%", je.style.top = 100 * pe / x + "%", je.style.width = 100 * j / w + "%", je.addEventListener("pointerdown", (He) => He.stopPropagation()), A.append(je), o.content.style.visibility = "hidden", l.classList.add("cropping-image");
    const ce = () => l.isConnected && !B && b === p && D === m && te === e && O.size === 1 && M.get(e) === t && JSON.stringify(t.toJSON()) === S && (!r.sessionCurrent || r.sessionCurrent(E));
    let Xe = null, We = !1;
    const Ye = () => {
      We || (We = !0, Xe?.destroy(), je.remove(), o.content.style.visibility = "", l.classList.remove("cropping-image"), re = null);
    };
    re = { current: ce, destroy: Ye }, Xe = Po({ container: je, actionsContainer: l.querySelectorAll(".slide-menu-bar")[1], source: c, ratio: N, initial: P, current: ce, onCancel: Ye, onDone: (He) => {
      if (!ce()) {
        Ye();
        return;
      }
      const mt = ["x", "y", "width", "height"].every((Be) => Math.abs(He[Be] - P[Be]) < 1e-8);
      if (Ye(), mt) return;
      const Ge = Fn(He, j, H);
      q?.stopCapturing(), b.transact(() => {
        for (const [Be, nt] of Object.entries(Ge)) t.set(Be, nt);
        t.set("x", _ + j * He.x), t.set("y", pe + H * He.y);
      }), q?.stopCapturing(), Re(e), ie("Image cropped.");
    } });
  }
  a("crop-image").addEventListener("click", so);
  function Qo(e, t, o, c) {
    const p = Math.min(o, c * t), m = Math.max(Math.min(p, Math.max(1, t)), Math.min(p, e));
    return { width: m, height: m / t };
  }
  a("keep-aspect-ratio").addEventListener("change", (e) => {
    const t = M.get(te);
    B || O.size !== 1 || t?.get("kind") !== "image" || t.get("locked") === !0 || b.transact(() => {
      e.target.checked && t.set("aspectRatio", t.get("width") / t.get("height")), t.set("keepAspectRatio", e.target.checked);
    });
  });
  function tn(e) {
    return e instanceof s.Map && e.get("kind") !== "image";
  }
  function lo() {
    a("copy-format").disabled = B || O.size !== 1 || !tn(M.get(te));
    const e = [...O].map((t) => M.get(t));
    a("paste-format").disabled = B || !Je || !e.length || it() || !e.some(tn);
  }
  a("copy-format").addEventListener("click", () => {
    const e = M.get(te);
    if (B || O.size !== 1 || !tn(e)) return;
    const t = Ce(e), o = me(e);
    Je = {
      appearance: { fillEnabled: t.fill, fillColour: t.fillColour, borderEnabled: t.border, borderColour: t.borderColour, borderWidth: t.width },
      text: e.get("kind") === "shape" ? null : { fontFamily: o.family, fontSize: o.size, textColour: o.colour, textAlign: o.align }
    }, lo(), ie("Formatting copied. Select targets, then use Apply formatting.");
  }), a("paste-format").addEventListener("click", () => {
    if (B || !Je || it()) return;
    const e = [...O].map((t) => M.get(t)).filter(tn);
    e.length && (q?.stopCapturing(), b.transact(() => {
      for (const t of e) {
        const o = { ...Je.appearance, ...t.get("kind") === "shape" ? {} : Je.text || {} };
        for (const [c, p] of Object.entries(o)) t.set(c, p);
      }
    }), q?.stopCapturing(), ie("Formatting applied to " + e.length + " object" + (e.length === 1 ? "." : "s.")));
  });
  function wt(e, t) {
    const o = M.get(te), c = o?.get("kind") === "shape" && ["fillEnabled", "fillColour", "borderEnabled", "borderColour", "borderWidth"].includes(e);
    if (B || O.size !== 1 || !$.get(te)?.editor && !c || o.get("locked") === !0) return;
    const p = $.get(te)?.editor;
    if (p && ["fontFamily", "fontSize", "textColour", "highlightColour"].includes(e)) {
      const m = p.state.selection.empty;
      q?.stopCapturing();
      try {
        (m ? p.chain().selectAll() : p.chain()).setMark("slideTextStyle", { [e]: t }).run(), m && (e !== "highlightColour" && o.set(e, t), p.commands.setTextSelection(p.state.selection.from)), en(p);
      } catch (E) {
        console.error("Slides text formatting:", E), ie("Could not format selected text: " + E.message, "error");
      }
      q?.stopCapturing(), yt();
      return;
    }
    M.get(te).set(e, t);
  }
  for (const [e, t] of [["fill-enabled", "fillEnabled"], ["border-enabled", "borderEnabled"]])
    a(e).addEventListener("change", (o) => wt(t, o.target.checked));
  for (const [e, t] of [["fill-colour", "fillColour"], ["border-colour", "borderColour"]])
    a(e).addEventListener("change", (o) => {
      /^#[0-9a-f]{6}$/i.test(o.target.value) && wt(t, o.target.value);
    });
  a("border-width").addEventListener("change", (e) => {
    const t = Number(e.target.value);
    if (!Number.isInteger(t) || t < 1 || t > 20) {
      ie("Border width must be a whole number between 1 and 20 pixels.", "error"), Re(te);
      return;
    }
    wt("borderWidth", t);
  }), a("font-family").addEventListener("change", (e) => {
    Object.prototype.hasOwnProperty.call(At, e.target.value) && wt("fontFamily", e.target.value);
  }), a("font-size").addEventListener("change", (e) => {
    const t = Number(e.target.value);
    if (!Number.isFinite(t) || t < 8 || t > 200) {
      ie("Font size must be between 8 and 200 pixels.", "error"), Re(te);
      return;
    }
    wt("fontSize", t);
  }), a("text-colour").addEventListener("input", (e) => {
    /^#[0-9a-f]{6}$/i.test(e.target.value) && wt("textColour", e.target.value);
  }), a("text-align")?.addEventListener("change", (e) => {
    ["left", "center", "right", "justify"].includes(e.target.value) && wt("textAlign", e.target.value);
  });
  function jt() {
    if (!a("saved-layout-hint")) return;
    const e = v.has(a("slide-layout").value), t = v.get(a("slide-layout").value), o = typeof r.onRenameSavedLayout == "function" && typeof r.onDeleteSavedLayout == "function";
    a("saved-layout-hint").textContent = Mt ? "Layout dialog is open." : v.size ? e ? o ? "Selected saved layout: " + t.label : "Layout management is available inside CList." : "Select an entry under Saved layouts to rename or delete it." : "Use CList’s Save menu to save the current slide as a layout.", a("rename-layout").disabled = Mt || !e || typeof r.onRenameSavedLayout != "function", a("delete-layout").disabled = Mt || !e || typeof r.onDeleteSavedLayout != "function";
  }
  function co(e) {
    const t = "user:" + e;
    v.delete(t);
    const o = a("slide-layout").querySelector("optgroup[data-saved-layouts]");
    (o && [...o.children].find((p) => p.value === t))?.remove(), o && !o.children.length && o.remove(), a("slide-layout").value || (a("slide-layout").value = f.keys().next().value), jt();
  }
  async function uo(e) {
    const t = v.get(a("slide-layout").value), o = e ? r.onDeleteSavedLayout : r.onRenameSavedLayout;
    if (!(B || Mt || !t || typeof o != "function")) {
      Mt = !0, jt();
      try {
        const c = await o({ ...t });
        e && c === !0 ? co(t.id) : !e && c && fo(c);
      } catch (c) {
        console.error("Saved layout management failed:", c), ie("Could not " + (e ? "delete" : "rename") + " layout: " + c.message, "error");
      } finally {
        Mt = !1, jt();
      }
    }
  }
  a("slide-layout").addEventListener("change", jt), a("rename-layout").addEventListener("click", () => uo(!1).catch((e) => {
    console.error("Layout rename failed:", e), ie(e.message, "error");
  })), a("delete-layout").addEventListener("click", () => uo(!0).catch((e) => {
    console.error("Layout deletion failed:", e), ie(e.message, "error");
  }));
  function er(e) {
    if (typeof e != "string" || !e.trim() || e.trim().length > 120) throw new Error("Enter a layout name of 1–120 characters.");
    const t = new s.Doc();
    try {
      t.getMap("slide-pages").set("first", 0), t.getMap("slide-backgrounds").set("first", Ie(D)), typeof Y.get(D) == "string" && t.getMap("slide-notes").set("first", Y.get(D));
      for (const m of R()) {
        const E = M.get(m), S = me(E), N = Ce(E), P = { ...E.toJSON(), slide: "first", fontFamily: S.family, fontSize: S.size, textColour: S.colour, fillColour: N.fillColour, borderColour: N.borderColour };
        P.kind === "shape" && (P.shapeDefinition = structuredClone(Le(M.get(m)))), t.getMap("slide-objects").set(m, new s.Map(Object.entries(P)));
        const j = b.getXmlFragment("slide-text-" + m).toArray().map((H) => H.clone());
        j.length && t.getXmlFragment("slide-text-" + m).insert(0, j);
      }
      const o = new Set(R().flatMap((m) => M.get(m).get("referenceUrls") || []));
      for (const m of nn()) o.has(m.url) && t.getMap("clist_refs").set(m.url, JSON.stringify(m));
      const c = s.encodeStateAsUpdate(t);
      let p = "";
      for (const m of c) p += String.fromCharCode(m);
      return { format: "clist-slide-layout-v1", id: "saved-" + crypto.randomUUID(), label: e.trim(), update: btoa(p) };
    } finally {
      t.destroy();
    }
  }
  function po(e) {
    if (!e || e.format !== "clist-slide-layout-v1" || typeof e.id != "string" || !/^saved-[a-z0-9-]+$/.test(e.id) || typeof e.label != "string" || !e.label.trim() || e.label.length > 120 || typeof e.update != "string") throw new Error("Invalid saved slide layout.");
    const t = new s.Doc();
    try {
      s.applyUpdate(t, Uint8Array.from(atob(e.update), (c) => c.charCodeAt(0)));
      const o = t.getMap("slide-pages");
      if (o.size !== 1 || !o.has("first")) throw new Error("A saved layout must contain one slide.");
      return t.getMap("slide-objects").forEach((c) => {
        if (!(c instanceof s.Map) || (c.get("slide") || "first") !== "first" || !["x", "y", "width", "height"].every((p) => typeof c.get(p) == "number" && Number.isFinite(c.get(p))) || c.get("width") <= 0 || c.get("height") <= 0) throw new Error("Invalid object in saved slide layout.");
        c.get("kind") === "shape" && c.get("shapeDefinition") && dn(c.get("shapeDefinition"));
      }), t;
    } catch (o) {
      throw t.destroy(), o;
    }
  }
  function fo(e, { select: t = !1 } = {}) {
    po(e).destroy();
    const c = { format: e.format, id: e.id, label: e.label.trim(), update: e.update };
    v.set("user:" + c.id, c);
    let p = a("slide-layout").querySelector("optgroup[data-saved-layouts]");
    p || (p = document.createElement("optgroup"), p.label = "Saved layouts", p.dataset.savedLayouts = "", a("slide-layout").append(p));
    let m = [...p.children].find((E) => E.value === "user:" + c.id);
    return m || (m = document.createElement("option"), p.append(m)), m.value = "user:" + c.id, m.textContent = c.label, t && (a("slide-layout").value = m.value), jt(), c;
  }
  function tr(e) {
    const t = po(e);
    try {
      const o = t.getMap("slide-objects"), c = /* @__PURE__ */ new Map(), p = [...o.entries()].sort(([S, N], [P, j]) => ze(N) - ze(j) || S.localeCompare(P)).map(([S, N]) => {
        const P = at(), j = En(N.toJSON(), c), H = b.getXmlFragment("slide-text-" + P);
        return q?.addToScope(H), { id: P, data: j, fragment: H, text: t.getXmlFragment("slide-text-" + S).toArray().map((_) => _.clone()) };
      }), m = be(), E = "slide-" + crypto.randomUUID();
      D = E, te = null, O.clear(), q?.stopCapturing(), b.transact(() => {
        X.size || X.set("first", 0), X.set(E, Math.max(...m.map((S) => X.get(S) || 0)) + 1), G.set(E, t.getMap("slide-backgrounds").get("first") || "#ffffff"), Y.set(E, t.getMap("slide-notes").get("first") || ""), t.getMap("clist_refs").forEach((S) => {
          try {
            on([JSON.parse(S)]);
          } catch {
          }
        });
        for (const S of p)
          M.set(S.id, new s.Map(Object.entries({ ...S.data, slide: E }))), S.text.length && S.fragment.insert(0, S.text);
      }), q?.stopCapturing(), Ae();
    } finally {
      t.destroy();
    }
  }
  function nn() {
    const e = [];
    return oe.forEach((t) => {
      try {
        const o = zn(JSON.parse(t));
        o && e.push(o);
      } catch {
      }
    }), e;
  }
  function qt() {
    r.onReferencesChange?.(nn());
  }
  function on(e) {
    for (const t of e || []) {
      const o = zn(t);
      o && !oe.has(o.url) && oe.set(o.url, JSON.stringify(o));
    }
  }
  function nr(e, t = []) {
    if (B) throw new Error("Return to editing before importing content.");
    const o = [...new Map(t.map(zn).filter(Boolean).map((m) => [m.url, m])).values()], c = Pr(e, o);
    Me();
    const p = at();
    return q?.stopCapturing(), b.transact(() => {
      vt(p, 100, 120, 1e3, 460), M.get(p).set("referenceUrls", o.map((m) => m.url)), on(o);
    }), $.get(p).editor.commands.setContent(c), q?.stopCapturing(), Re(p), l.tabIndex = -1, l.focus({ preventScroll: !0 }), ie("Content imported into a new text box" + (o.length ? " with source references." : ".")), p;
  }
  function or() {
    ne.has("theme") || b.transact(() => ne.set("theme", structuredClone(le())), "init");
    const e = s.encodeStateAsUpdate(b), t = [];
    for (let o = 0; o < e.length; o += 32768) t.push(String.fromCharCode(...e.subarray(o, o + 32768)));
    return { format: "clist-slides-yjs-v1", document: a("doc-name").value, update: btoa(t.join("")) };
  }
  async function rr(e, t) {
    if (Ee) throw new Error("Disconnect from collaboration before importing a PowerPoint file.");
    if (B) throw new Error("Return to editing before importing a PowerPoint file.");
    const o = await Yr(e, t);
    if (Ee || B) throw new Error("Return to local editing before completing the import.");
    const c = new s.Doc();
    function p(m) {
      const E = new s.XmlElement(m.type);
      for (const [j, H] of Object.entries(m.attrs || {})) E.setAttribute(j, H);
      const S = [];
      let N = [];
      const P = () => {
        if (N.length) {
          const j = new s.XmlText();
          j.applyDelta(N), S.push(j), N = [];
        }
      };
      for (const j of m.content || [])
        if (j.type === "text") {
          const H = Object.fromEntries((j.marks || []).map((_) => [_.type, _.attrs || {}]));
          N.push({ insert: j.text, attributes: H });
        } else
          P(), S.push(p(j));
      return P(), S.length && E.insert(0, S), E;
    }
    try {
      const m = be(), E = c.getMap("pages"), S = c.getMap("objects"), N = Math.max(...m.map((j) => X.get(j) || 0)) + 1;
      for (const [j, H] of o.slides.entries()) {
        const _ = "slide-" + crypto.randomUUID();
        E.set(_, { order: N + j, background: H.background, notes: H.notes }), H.objects.forEach((pe, je) => {
          const ce = at(), { text: Xe, ...We } = pe;
          We.shapeDefinition && (We.shapeDefinition = dn(We.shapeDefinition)), S.set(ce, { ...We, slide: _, layer: je }), Xe && c.getXmlFragment("slide-text-" + ce).insert(0, Xe.map(p));
        });
      }
      const P = [...S].map(([j, H]) => {
        const _ = H.kind === "text" ? b.getXmlFragment("slide-text-" + j) : null;
        return _ && q?.addToScope(_), { id: j, box: new s.Map(Object.entries(H)), fragment: _, text: _ ? c.getXmlFragment("slide-text-" + j).toArray().map((pe) => pe.clone()) : [] };
      });
      return Me(), q?.stopCapturing(), D = E.keys().next().value, te = null, O.clear(), b.transact(() => {
        X.size || X.set("first", 0);
        for (const [j, H] of E)
          X.set(j, H.order), G.set(j, H.background), H.notes && Y.set(j, H.notes);
        for (const j of P)
          M.set(j.id, j.box), j.fragment && j.text.length && j.fragment.insert(0, j.text);
      }), q?.stopCapturing(), Ae(), ie(o.slides.length + " PowerPoint slides imported. Use Undo to remove the import."), { count: o.slides.length, warnings: o.warnings };
    } finally {
      c.destroy();
    }
  }
  function mo(e) {
    if (Ee) throw new Error("Disconnect from Hocuspocus before replacing the document");
    if (!e || e.format !== "clist-slides-yjs-v1" || typeof e.update != "string")
      throw new Error("Unsupported document format");
    const t = atob(e.update), o = Uint8Array.from(t, (p) => p.charCodeAt(0)), c = new s.Doc();
    try {
      s.applyUpdate(c, o);
    } catch (p) {
      throw c.destroy(), p;
    }
    b.off("beforeObserverCalls", Kt), M.unobserveDeep(Ae), X.unobserve(Ae), ne.unobserve(Ae), G.unobserve(Ae), oe.unobserve(qt), Y.unobserve(Ot), b.off("update", Nt), b.off("update", Rt);
    for (const p of $.values())
      p.disposePointer?.(), p.editor?.destroy(), p.node.remove();
    $.clear(), te = null, O.clear(), et = null, Ue = null, Me(), bo(), b.destroy(), b = c, M = b.getMap("slide-objects"), X = b.getMap("slide-pages"), G = b.getMap("slide-backgrounds"), Y = b.getMap("slide-notes"), oe = b.getMap("clist_refs"), ne = b.getMap("slide-design"), D = be()[0], $o(), b.on("beforeObserverCalls", Kt), M.observeDeep(Ae), X.observe(Ae), ne.observe(Ae), G.observe(Ae), oe.observe(qt), Y.observe(Ot), b.on("update", Nt), b.on("update", Rt), tt = !0, e.document && (a("doc-name").value = e.document), Ae(), go(), qt(), Rt();
  }
  function kt() {
    Ve++;
    const e = Ee;
    Ee = null, st = !1, Oe = null, e?.destroy(), ie("Local only"), a("connect").textContent = "Connect";
  }
  async function Ht(e = null, t = () => !0, o = null) {
    e && !e.owner && ot.add(b), kt();
    const c = Ve, p = r.captureSession?.();
    try {
      const m = e ? e.wsUrl : a("server-url").value.trim();
      let E = e ? e.docId : a("doc-name").value.trim();
      if (!/^wss?:\/\//i.test(m) || !E) throw new Error("Enter a WebSocket URL and document name");
      !e && r.resolveDocumentName && (E = await r.resolveDocumentName(E, { localDraft: o, server: m }));
      const S = !e && r.prepareDocument ? await r.prepareDocument({ docId: E, wsUrl: m, localDraft: o, title: r.presentationTitle?.() || "Untitled presentation", current: () => c === Ve && t() }) : null;
      if (c !== Ve || !t()) return !1;
      a("doc-name").value = E;
      const N = e && !e.owner ? {} : typeof r.parameters == "function" ? r.parameters() : r.parameters;
      return Ee = new u({
        url: m,
        name: E,
        document: b,
        token: e && !e.owner ? e.authorization.token : r.token || a("token").value || void 0,
        parameters: N || {},
        onStatus: ({ status: P }) => {
          c === Ve && ie(P === "connected" ? "Synchronizing..." : P);
        },
        onSynced: ({ state: P }) => {
          c !== Ve || P === !1 || (st = !0, !e && r.seed !== !1 && Hn(), ie("Synced", "connected"));
        },
        onAuthenticationFailed: ({ reason: P } = {}) => {
          if (c !== Ve) return;
          const j = typeof P == "string" && P.trim() ? P.trim() : "The server did not provide a reason.";
          console.error("Slides collaboration authentication failed:", j), kt(), ie(`Authentication failed: ${j}`, "error");
        },
        onDisconnect: () => {
          c === Ve && (st = !1, ie("Disconnected", "error"));
        }
      }), Oe = e && !e.owner ? null : { docId: E, server: m, owner: Ee, document: b, metadata: e?.document || S, session: p }, a("connect").textContent = "Disconnect", ie("Connecting..."), !0;
    } catch (m) {
      if (c !== Ve) return;
      if (console.error("Slides connection failed:", m), kt(), ie(m.message, "error"), e || o) throw m;
      return !1;
    }
  }
  async function ir(e = () => !0) {
    if (!e()) return !1;
    if (Oe && Ee === Oe.owner && b === Oe.document) return !0;
    if (ot.has(b)) throw new Error("Invitation forwarding is not available yet. Use the original editing link.");
    if (!r.prepareDocument) throw new Error("Sharing could not be prepared. The local slides were kept.");
    const t = b;
    return Ht(null, () => b === t && e(), t);
  }
  function zt(e) {
    console.error("Slides connection failed:", e), ie(e.message, "error");
  }
  a("connect").addEventListener("click", () => {
    Ee ? kt() : Ht().catch(zt);
  });
  function rn() {
    a("undo").disabled = B || !q?.undoStack.length, a("redo").disabled = B || !q?.redoStack.length;
  }
  function ho(e) {
    e.local && e.origin !== "init" && !Ke && q.trackedOrigins.add(e.origin);
  }
  function go() {
    q = new s.UndoManager([...b.share.values()], {
      trackedOrigins: /* @__PURE__ */ new Set([null, "geometry", "layer"]),
      captureTransaction: (e) => e.local && e.origin !== "init" && !Ke
    }), b.on("beforeTransaction", ho);
    for (const e of ["stack-item-added", "stack-item-popped", "stack-cleared", "stack-item-updated"]) q.on(e, rn);
    rn();
  }
  function bo() {
    b.off("beforeTransaction", ho), q?.destroy(), q = null;
  }
  function Ln(e = !1) {
    if (!(B || !q)) {
      Me(), q.stopCapturing();
      try {
        e ? q.redo() : q.undo(), Ae(), rn();
      } catch (t) {
        console.error("Slides history failed:", t), ie("Could not " + (e ? "redo" : "undo") + ": " + t.message, "error");
      }
    }
  }
  function ar(e) {
    if (B || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !te) return;
    const t = e.target;
    if (t.isContentEditable || !!t.closest?.('[contenteditable="true"]')) {
      e.key === "Escape" && (e.preventDefault(), e.stopImmediatePropagation(), $.get(te)?.node.focus({ preventScroll: !0 }), et = null);
      return;
    }
    if (t.closest?.("input, textarea, select, button")) return;
    if (it() && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Delete", "Backspace"].includes(e.key)) {
      e.preventDefault(), e.stopImmediatePropagation(), ie("Unlock selected objects before moving or deleting.", "error");
      return;
    }
    const c = $.get(te);
    if (!c) return;
    if (e.key === "Enter" && c.editor && O.size === 1) {
      e.preventDefault(), c.editor.commands.focus();
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault(), e.stopImmediatePropagation(), q?.stopCapturing(), Cn(), q?.stopCapturing(), l.tabIndex = -1, l.focus({ preventScroll: !0 });
      return;
    }
    const p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!p) return;
    e.preventDefault(), e.stopImmediatePropagation(), e.repeat || q?.stopCapturing();
    const m = e.shiftKey ? 10 : 1, E = [...O].map((j) => ({ id: j, ...M.get(j).toJSON() })), S = Zt(E), N = Math.max(-S.x, Math.min(w - S.x - S.width, p[0] * m)), P = Math.max(-S.y, Math.min(x - S.y - S.height, p[1] * m));
    b.transact(() => {
      for (const j of E) {
        const H = M.get(j.id);
        H.set("x", j.x + N), H.set("y", j.y + P);
      }
    }, "geometry");
  }
  function sr(e) {
    if (e.target.closest?.(".slide-crop-stage, .rotation-handle") || (ar(e), B || !(e.ctrlKey || e.metaKey) || e.altKey || !l.contains(e.target))) return;
    const t = e.key.toLowerCase();
    t !== "z" && t !== "y" || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) && e.target !== a("speaker-notes") || (e.preventDefault(), e.stopImmediatePropagation(), Ln(t === "y" || e.shiftKey));
  }
  function an() {
    q?.stopCapturing();
  }
  a("undo").addEventListener("click", () => Ln()), a("redo").addEventListener("click", () => Ln(!0)), l.addEventListener("click", an, !0), l.addEventListener("click", an), l.addEventListener("change", an, !0), l.addEventListener("change", an), l.addEventListener("keydown", sr, !0);
  function lr() {
    return {
      title: r.presentationTitle?.() || a("doc-name").value || "CList presentation",
      slides: be().map((e) => ({
        background: Ie(e),
        notes: typeof Y.get(e) == "string" ? Y.get(e) : "",
        objects: R(e).map((t) => {
          const o = M.get(t), c = o.get("kind") || "text", p = {
            id: t,
            kind: c,
            x: Number(o.get("x")) || 0,
            y: Number(o.get("y")) || 0,
            width: Number(o.get("width")),
            height: Number(o.get("height")),
            rotation: Number(o.get("rotation")) || 0,
            style: Ce(o)
          };
          if (!(p.width > 0 && p.height > 0)) throw new Error("An object has invalid dimensions: " + t);
          if (c === "text")
            p.format = me(o), p.runs = Xr(Do(b.getXmlFragment("slide-text-" + t), document), p.format.size);
          else if (c === "image") {
            if (p.source = Qe(o.get("source")), !p.source) throw new Error("An image has no valid source: " + t);
            p.alt = typeof o.get("alt") == "string" ? o.get("alt") : "";
            const m = $e(o);
            p.crop = { ...m }, m.fit === "cover" && Object.assign(p.crop, Ze(o));
          } else if (c === "shape") {
            p.definition = structuredClone(Le(o));
            const m = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            qe(m, o), m.setAttribute("width", p.width), m.setAttribute("height", p.height);
            for (const E of m.querySelectorAll("[vector-effect]")) E.style.strokeWidth = (p.style.border ? Math.min(p.style.width, p.width, p.height) : 0) + "px";
            p.source = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(m));
          } else throw new Error("Unsupported slide object: " + c);
          return p;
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
    const e = be(), t = e.indexOf(D);
    pt.update({ id: D, nextId: e[t + 1], index: t, total: e.length, notes: typeof Y.get(D) == "string" ? Y.get(D) : "", presenting: B });
  }
  function yo() {
    try {
      if (pt && !pt.closed) {
        Nn(), pt.focus();
        return;
      }
      pt = yr({
        renderSlide: J,
        navigate: sn,
        jump: (e) => {
          const t = be();
          D = e === "first" ? t[0] : t[t.length - 1], te = null, O.clear(), Ae();
        },
        present: wo,
        end: ln
      }), Nn();
    } catch (e) {
      console.error("Presenter view could not open:", e), ie("Presenter view could not open: " + e.message, "error"), B && (a("presentation-status").textContent = e.message);
    }
  }
  a("presenter-view").addEventListener("click", yo), a("presentation-presenter-view").addEventListener("click", yo);
  function sn(e) {
    const t = be(), o = t[t.indexOf(D) + e];
    o && (D = o, te = null, O.clear(), Ae());
  }
  function jn(e) {
    Vt?.presenting(e), B = e, io(), rn(), Me(), Re(null), l.classList.toggle("presenting", e), qn.update(), a("presentation-controls").hidden = !e;
    for (const t of $.values()) t.editor?.setEditable(!e);
    e ? (Tt = document.activeElement, l.tabIndex = -1, l.focus()) : (Tt?.focus?.(), Tt = null), Nt();
  }
  async function wo() {
    jn(!0), a("presentation-status").textContent = "";
    try {
      l.requestFullscreen && await l.requestFullscreen();
    } catch (e) {
      console.error("Slides fullscreen failed:", e), a("presentation-status").textContent = "Full screen unavailable. Presenting in this window.";
    }
  }
  async function ln() {
    jn(!1);
    try {
      document.fullscreenElement === l && await document.exitFullscreen();
    } catch (e) {
      console.error("Slides fullscreen exit failed:", e), ie("Could not leave full screen. Press Escape.", "error");
    }
  }
  function xo(e) {
    if (!(!B || e.altKey || e.ctrlKey || e.metaKey)) {
      if (e.key === "Escape")
        e.preventDefault(), ln().catch(zt);
      else if (["ArrowRight", "ArrowDown", "PageDown", "ArrowLeft", "ArrowUp", "PageUp", "Home", "End", " "].includes(e.key)) {
        if (e.key === " " && e.target?.tagName === "BUTTON") return;
        if (e.preventDefault(), e.key === "Home" || e.key === "End") {
          const t = be();
          D = e.key === "Home" ? t[0] : t[t.length - 1], Ae();
        } else sn(["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) ? -1 : 1);
      }
    }
  }
  function vo() {
    B && document.fullscreenElement !== l && jn(!1);
  }
  a("present").addEventListener("click", () => wo().catch(zt)), a("exit-presentation").addEventListener("click", () => ln().catch(zt)), a("previous-slide").addEventListener("click", () => sn(-1)), a("next-slide").addEventListener("click", () => sn(1)), document.addEventListener("keydown", xo), document.addEventListener("fullscreenchange", vo);
  function ko(e) {
    return typeof e.toDelta == "function" ? e.toDelta().map((t) => typeof t.insert == "string" ? t.insert : "").join("") : typeof e.toArray == "function" ? e.toArray().map(ko).join(e.nodeName === "paragraph" ? "" : `
`) : "";
  }
  if (V = Ir({
    root: l,
    shapes: [...k.values()],
    readImage: An,
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the insertion modal.");
      return r.openInsertModal(e);
    },
    capture() {
      const e = b, t = D, o = r.captureSession?.();
      return () => l.isConnected && !B && b === e && D === t && be().includes(t) && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    insertShape: ro,
    insertImage(e) {
      Me();
      const t = at();
      q?.stopCapturing(), b.transact(() => {
        vt(t, (w - e.width) / 2, (x - e.height) / 2, e.width, e.height, e.source, e.alt);
        const o = M.get(t);
        o.set("imageRatio", e.image.naturalWidth / e.image.naturalHeight);
        for (const c of ["imageFit", "cropX", "cropY", "cropImageWidth", "cropImageHeight", "aspectRatio"]) o.set(c, e[c]);
      }), q?.stopCapturing(), Re(t), ie("Image added");
    },
    log: (e) => console.error("Slides insertion failed:", e)
  }), typeof r.onShare == "function") {
    const e = document.createElement("button");
    e.className = "btn btn-small", e.textContent = "Share", e.title = "Share this presentation", e.dataset.control = "share", e.addEventListener("click", async () => {
      if (!e.disabled) {
        e.disabled = !0;
        try {
          await r.onShare();
        } catch (t) {
          console.error("Could not share slides:", t), ie("Could not share slides: " + t.message, "error");
        } finally {
          l.isConnected && (e.disabled = !1);
        }
      }
    }), l.querySelector(".tools").append(e);
  }
  return F = Dr(l, () => !B, () => {
    try {
      V.shape();
    } catch (e) {
      ie("Could not open shape picker: " + e.message, "error");
    }
  }), ee = Mr(l, () => !B, () => Me()), U = xr(l), Z = br(l, (e, t) => {
    try {
      wt(e, t);
    } catch (o) {
      console.error("Slides text formatting:", o), ie("Could not format text: " + o.message, "error");
    }
  }), W = Cr({
    root: l,
    current: () => !B && l.isConnected,
    capture() {
      const e = b, t = D, o = r.captureSession?.();
      return () => l.isConnected && !B && b === e && D === t && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    theme: le,
    themes: () => [...yn().values()],
    apply: Un,
    designs: () => [...f.values(), ...v.values()].map((e) => ({ label: e.label })),
    save(e) {
      const t = un(e);
      q?.stopCapturing(), b.transact(() => {
        ne.set("saved-theme:" + t.id, structuredClone(t)), ne.set("theme", structuredClone(t));
      }, "theme"), q?.stopCapturing();
    },
    canSaveLayout: () => typeof r.onSaveLayout == "function",
    saveLayout: () => r.onSaveLayout?.(),
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the Themes dialog.");
      return r.openInsertModal(e);
    },
    error: (e) => ie("Could not open Themes: " + e.message, "error")
  }), I = wr(l, () => {
    try {
      if (B) return;
      q?.stopCapturing(), G.delete(D), q?.stopCapturing();
    } catch (e) {
      console.error("Slides colour:", e), ie("Could not reset slide colour: " + e.message, "error");
    }
  }), l.querySelector('[data-panel="layouts"]')?.remove(), l.querySelector('[data-panel="text"]')?.remove(), ct = kr({
    root: l,
    openModal: (e) => {
      if (!r.openInsertModal) throw new Error("This host does not provide the link dialog.");
      return r.openInsertModal(e, { wide: !1 });
    },
    closed: () => {
      ut = null;
    },
    error: (e) => ie("Could not edit link: " + e.message, "error"),
    capture() {
      const e = te, t = $.get(e), o = t?.editor, c = b, p = D, m = r.captureSession?.();
      if (B || !o || t.box.get("locked") === !0) throw new Error("Select editable text to link.");
      const E = o.state.selection.empty, S = o.state.selection.from;
      E && o.commands.selectAll();
      const { from: N, to: P } = o.state.selection;
      if (N === P) throw new Error("Select the text to link first.");
      const j = o.state.doc, H = j.textBetween(N, P, `
`), _ = o.getAttributes("link"), pe = () => !B && b === c && D === p && te === e && $.get(e)?.editor === o && !o.isDestroyed && t.box.get("locked") !== !0 && (!r.sessionCurrent || r.sessionCurrent(m));
      return ut = e, {
        values: { href: _.href || "", text: H, title: _.title || "", alt: _.ariaLabel || "", newTab: _.target !== "_self" },
        current: () => pe() && o.state.doc.eq(j),
        restore() {
          pe() && (o.commands.setTextSelection(E ? S : { from: N, to: P }), en(o), yt());
        },
        focus() {
          pe() && (E && o.commands.setTextSelection(o.state.selection.from), en(o), yt());
        },
        apply(je) {
          if (!pe() || !o.state.doc.eq(j)) throw new Error("The original text changed.");
          q?.stopCapturing();
          let ce = o.chain().setTextSelection({ from: N, to: P }), Xe = P;
          if (je.text !== H) {
            let We = [];
            j.nodesBetween(N, P, (Ye) => {
              Ye.isText && !We.length && (We = Ye.marks.filter((He) => He.type.name !== "link").map((He) => He.toJSON()));
            }), ce = ce.insertContentAt({ from: N, to: P }, { type: "text", text: je.text, marks: We }), Xe = N + je.text.length;
          }
          ce.setTextSelection({ from: N, to: Xe }).setLink({ href: je.href, title: je.title || null, ariaLabel: je.alt || null, target: je.newTab ? "_blank" : "_self", rel: "noopener noreferrer" }).setTextSelection({ from: N, to: Xe }).run(), q?.stopCapturing();
        }
      };
    }
  }), L = Tr({
    root: l,
    canChange: () => !B,
    selectSlide: Yt,
    getSlides: () => be().map((e) => ({
      id: e,
      active: e === D,
      text: R(e).filter((t) => !["image", "shape"].includes(M.get(t)?.get("kind"))).map((t) => ko(b.getXmlFragment("slide-text-" + t))).filter(Boolean).join(`

`)
    }))
  }), r.url ? Ht().catch(zt) : r.seed !== !1 && Hn(), Ae(), go(), jt(), Vt = ti({
    root: l,
    Y: s,
    getDocument: () => b,
    canEdit: () => !B,
    getEntries: () => be().flatMap((e, t) => [...Te.get(e) || []].sort((o, c) => ze(M.get(o)) - ze(M.get(c)) || o.localeCompare(c)).filter((o) => !M.get(o).get("kind") || M.get(o).get("kind") === "text").map((o) => ({ id: o, slideId: e, slideNumber: t + 1, locked: M.get(o).get("locked") === !0, fragment: b.getXmlFragment("slide-text-" + o) }))),
    selectedText: () => {
      const e = $.get(te)?.editor;
      return e ? e.state.doc.textBetween(e.state.selection.from, e.state.selection.to, `
`) : "";
    },
    jump: (e) => {
      mn = !0;
      try {
        Me(), bt([e.entry.slideId]), Ae(), Re(e.entry.id);
        const t = $.get(e.entry.id);
        t?.editor && (t.editor.commands.setTextSelection({ from: e.from, to: e.to }), t.editor.view.focus()), t?.node.scrollIntoView({ block: "nearest", inline: "nearest" });
      } finally {
        mn = !1;
      }
    },
    transact: (e, t) => {
      if (!B) {
        for (const o of new Set(e.map((c) => c.entry.fragment))) q?.addToScope(o);
        q?.stopCapturing(), b.transact(t), q?.stopCapturing();
      }
    },
    report: bn,
    onError: (e) => {
      console.error("Slides find/replace failed:", e), typeof window.showErrorModal == "function" ? window.showErrorModal(e.message, { title: "Find and replace failed" }) : ie("Find and replace failed: " + e.message, "error");
    }
  }), {
    getArticleHtml: () => ii({ slideIds: be(), renderSlide: J }),
    getHtml: () => Uo({ slideIds: be(), renderSlide: J, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    exportHtml: () => ri({ slideIds: be(), renderSlide: J, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    snapshotRecovery: hn.snapshot,
    importPowerPoint: rr,
    exportPowerPoint: () => Gr(lr()),
    exportPdf: () => Wr({ slideIds: be(), renderSlide: J, title: r.presentationTitle?.() || a("doc-name").value || "CList presentation" }),
    async openSharedDocument(e, t = () => !0) {
      if (!t()) return !1;
      if (e.mode !== "edit" || !e.owner && (e.authorization?.kind !== "invitation" || e.authorization.role !== "edit" || !e.authorization.token?.startsWith("clist-invite-v1:"))) throw new Error("This invitation does not allow slide editing.");
      e = { ...e, ...e.authorization ? { authorization: { ...e.authorization } } : {} }, kt();
      const o = new s.Doc();
      try {
        const c = s.encodeStateAsUpdate(o);
        let p = "";
        for (const m of c) p += String.fromCharCode(m);
        mo({ format: "clist-slides-yjs-v1", document: e.docId, update: btoa(p) });
      } finally {
        o.destroy();
      }
      return Ht(e, t);
    },
    prepareSharing: ir,
    snapshot: or,
    loadSnapshot: mo,
    importContent: nr,
    getReferences: nn,
    addReferences: on,
    connect: Ht,
    disconnect: kt,
    createSavedLayout: er,
    registerSavedLayout: fo,
    removeSavedLayout: co,
    setView: (e) => L.setMode(e),
    get viewMode() {
      return L.mode;
    },
    get document() {
      return b;
    },
    getSharing() {
      const e = Oe;
      return !e || Ee !== e.owner || r.sessionCurrent && !r.sessionCurrent(e.session) ? null : { docId: e.docId, server: e.server, title: e.docId, current: () => Ee === e.owner && b === e.document && (!r.sessionCurrent || r.sessionCurrent(e.session)) };
    },
    captureConnectionCurrent() {
      const e = Ee, t = b, o = r.captureSession?.();
      return () => !!e && Ee === e && b === t && (!r.sessionCurrent || r.sessionCurrent(o));
    },
    get connected() {
      return st;
    },
    destroy() {
      re?.destroy(), V?.destroy(), ct?.destroy(), I?.destroy(), U?.destroy(), Z?.destroy(), W?.destroy(), ee?.destroy(), F?.destroy(), L?.destroy(), Vt?.destroy(), hn.destroy(), fn.destroy(), $t.destroy(), qn.destroy(), pt?.close(), pt = null, document.removeEventListener("copy", eo, !0), document.removeEventListener("cut", to, !0), document.removeEventListener("paste", no, !0), document.removeEventListener("keydown", xo), document.removeEventListener("fullscreenchange", vo), B && ln().catch(zt), kt(), Me(), b.off("beforeObserverCalls", Kt), M.unobserveDeep(Ae), X.unobserve(Ae), ne.unobserve(Ae), G.unobserve(Ae), oe.unobserve(qt), Y.unobserve(Ot), b.off("update", Nt), b.off("update", Rt);
      for (const e of $.values())
        e.disposePointer?.(), e.editor?.destroy();
      $.clear(), bo(), Ne?.document.destroy(), Ne = null, Je = null, b.destroy(), l.remove();
    }
  };
}
function li(n, { document: r, Y: s, catalogs: i, onError: d = () => {
} }) {
  const h = n.ownerDocument, u = h.createElement("div");
  u.className = "clist-slides shared-slide-reader";
  const y = h.createElement("nav");
  y.setAttribute("aria-label", "Slides");
  const k = h.createElement("button"), f = h.createElement("button");
  k.className = f.className = "btn btn-small", k.textContent = "Previous", f.textContent = "Next";
  const g = h.createElement("span"), v = h.createElement("div");
  g.setAttribute("aria-live", "polite"), y.append(k, g, f), u.append(y, v), n.append(u);
  let l = null, w = !1;
  const x = To({ getDocument: () => r, Y: s, catalogs: i, status: (C) => d(C) });
  function a() {
    if (!w)
      try {
        const C = x.slideIds();
        C.includes(l) || (l = C[0]);
        const T = C.indexOf(l);
        g.textContent = "Slide " + (T + 1) + " of " + C.length, k.disabled = T <= 0, f.disabled = T >= C.length - 1, v.replaceChildren(x.presenterSlide(l, h));
      } catch (C) {
        console.error("Could not render shared slides:", C), d("The shared slides could not be displayed. Try opening the invitation again.");
      }
  }
  function A(C) {
    if (w) return;
    const T = x.slideIds(), b = T.indexOf(l), I = T[b + C];
    I !== void 0 && (l = I, a());
  }
  return k.onclick = () => A(-1), f.onclick = () => A(1), r.on("update", a), a(), { destroy() {
    w || (w = !0, r.off("update", a), k.onclick = f.onclick = null, u.remove());
  } };
}
export {
  si as createSlideEditor,
  To as createSlidePresentation,
  li as createSlideReader,
  ai as loadSlideCatalogs
};
