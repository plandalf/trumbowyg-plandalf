import { JSDOM } from "jsdom";
const { window } = new JSDOM(
  '<div id="app"></div><form id="shop"></form><pre></pre>',
  {
    pretendToBeVisual: true,
    runScripts: "outside-only",
    url:
      "http://localhost/editor" +
      (process.argv.includes("framed") ? "#framed" : ""),
  },
);
for (const key of Object.getOwnPropertyNames(window))
  if (!(key in globalThis)) globalThis[key] = window[key];
globalThis.window = window;
globalThis.matchMedia = window.matchMedia = () => ({
  matches: false,
  addListener() {},
  addEventListener() {},
});
globalThis.ResizeObserver = window.ResizeObserver = class {
  observe() {}
  disconnect() {}
};
window.document.elementFromPoint = () => null;
window.Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0 });
globalThis.Event = window.Event;
globalThis.CustomEvent = window.CustomEvent;
globalThis.FormData = window.FormData;
window.Range.prototype.getClientRects = () => [];
window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
window.HTMLDialogElement.prototype.close = function () {
  this.remove();
};
document.execCommand = () => false;
window.scrollTo = window.focus = () => {};
import { TextDecoder, TextEncoder } from "node:util";
Object.assign(window, { TextDecoder, TextEncoder });
window.fetch = (path) => fetch("http://127.0.0.1:19066" + path);
for (const name of ["jquery", "host", "history", "plugin", "editor"]) {
  window.eval(
    (await (await fetch("http://127.0.0.1:19066/" + name + ".js")).text()) +
      (name === "editor" ? ";window.demo=demo" : ""),
  );
  if (name === "jquery")
    window.jQuery.expr.pseudos.visible = (el) =>
      !el.closest(".trumbowyg-editor-hidden");
}
await new Promise((resolve) => setTimeout(resolve, 30));
