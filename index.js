import { encode, decode, descriptions } from "./shared.js";
import { dialog } from "./dialog.js";

const selector = 'hr[title^="plandalf-"]';
function value(node) {
  if (!node?.matches?.(selector)) return;
  const kind = node.title.split(":")[0].slice(9);
  if (!Object.hasOwn(descriptions, kind)) return;
  try {
    return { kind, data: decode(node.title) };
  } catch {
    return { kind, data: {} };
  }
}
function top(root) {
  const selection = root.ownerDocument.getSelection();
  if (!selection.rangeCount) return root.lastChild;
  const range = selection.getRangeAt(0);
  let node = range.endContainer;
  if (node === root) return root.childNodes[range.endOffset - 1];
  if (!root.contains(node)) return root.lastChild;
  while (node.parentNode !== root) node = node.parentNode;
  return node;
}
function setup(t) {
  const root = t.$ed[0],
    doc = root.ownerDocument;
  const style = doc.createElement("style");
  doc.head.append(style);
  const btn = t.$box.find("." + t.o.prefix + "plandalf-button");
  btn
    .text("Plandalf")
    .css({ width: "auto", padding: "0 8px", color: "inherit" });
  const selection = () => doc.getSelection();
  const quoted = (s) =>
    '"' +
    Array.from(s, (c) => "\\" + c.codePointAt(0).toString(16) + " ").join("") +
    '"';
  let picked;
  function labels() {
    let css =
      ".trumbowyg-editor " +
      selector +
      "{display:block;box-sizing:border-box;background:#edf7f6;color:#12645e;padding:12px 16px;border-radius:4px;height:auto;border:0;cursor:pointer;white-space:normal;overflow-wrap:anywhere}";
    for (const n of root.querySelectorAll(selector)) {
      const item = value(n);
      if (!item) continue;
      const { kind, data } = item;
      const label =
        descriptions[kind][0] +
        " · " +
        (data.label || data.link || data.timer || "");
      css +=
        ".trumbowyg-editor hr[title=" +
        quoted(n.title) +
        "]::after{content:" +
        quoted(label) +
        "}";
    }
    if (picked && root.contains(picked))
      css +=
        ".trumbowyg-editor hr:nth-child(" +
        (Array.from(root.children).indexOf(picked) + 1) +
        "){outline:2px solid #12645e}";
    style.textContent = css;
    if (value(root.lastChild)) root.append(empty());
  }
  function empty() {
    const p = doc.createElement("p");
    p.append(doc.createElement("br"));
    return p;
  }
  function below(n) {
    if (!n.nextSibling || value(n.nextSibling)) n.after(empty());
    root.focus();
    selection().collapse(n.nextSibling, 0);
  }
  function sync() {
    t.syncTextarea();
    t.$c.trigger("tbwchange");
  }
  function open(target) {
    if (t.disabled) return;
    const anchor = top(root);
    const existing = value(target);
    dialog(({ kind, data }) => {
      const node = doc.createElement("hr");
      node.title = encode(kind, data);
      if (existing) target.replaceWith(node);
      else if (anchor && root.contains(anchor)) anchor.after(node);
      else root.prepend(node);
      picked = null;
      below(node);
      // Editing a title leaves the tag count unchanged. Start a new history
      // step even when the caret returns to the same paragraph.
      if (t.o.plugins.history) t.o.plugins.history._focusEl = null;
      sync();
    }, existing);
  }
  t.openPlandalf = () => open();
  t.$ed
    .on("click.plandalf", (e) => {
      picked = null;
      if (value(e.target) && !t.disabled) {
        root.focus();
        const range = doc.createRange();
        range.selectNode(e.target);
        selection().removeAllRanges();
        selection().addRange(range);
        picked = e.target;
      }
      labels();
    })
    .on("dblclick.plandalf", (e) => {
      if (value(e.target)) {
        e.preventDefault();
        open(e.target);
      }
    })
    .on("keydown.plandalf", (e) => {
      const n = picked;
      picked = null;
      if (!n) return;
      labels();
      if (t.disabled || e.ctrlKey || e.metaKey || e.altKey || !root.contains(n))
        return;
      const r = selection().rangeCount && selection().getRangeAt(0);
      if (
        !r ||
        r.startContainer !== root ||
        r.endOffset !== r.startOffset + 1 ||
        root.childNodes[r.startOffset] !== n
      )
        return;
      if (e.key === "Enter" || e.key?.length === 1) {
        below(n);
        if (e.key === "Enter") e.preventDefault();
      }
      // Native deletion and arrows use the actual node selection.
    })
    .on("input.plandalf", sync);
  const observer = new MutationObserver(labels);
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["title"],
  });
  labels();
  t.disposePlandalf = () => {
    observer.disconnect();
    style.remove();
    t.$ed.off(".plandalf");
  };
}
export function register($) {
  $.extend(true, $.trumbowyg, {
    plugins: {
      plandalf: {
        init(t) {
          // Keep markers outside paragraphs during semantic HTML cleanup.
          t.o.inlineElementsSelector = t.o.inlineElementsSelector
            .split(",")
            .filter((s) => s.trim() !== "hr")
            .join(",");
          t.addBtnDef("plandalf", {
            title: "Plandalf",
            hasIcon: false,
            fn: () => t.openPlandalf(),
          });
          t.$c.one("tbwinit.plandalf", () => setup(t));
        },
        destroy(t) {
          t.$c.off(".plandalf");
          t.disposePlandalf?.();
        },
      },
    },
  });
}
