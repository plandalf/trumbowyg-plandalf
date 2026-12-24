import "./checks.mjs";
import "./dom.mjs";
import "./verify.mjs";
import assert from "node:assert/strict";
import { render } from "trumbowyg-plandalf/server";
import { markup } from "./adapter.mjs";
import { pages } from "./pages.mjs";
const $ = window.jQuery,
  editor = window.demo.editor,
  t = editor.data("trumbowyg");
assert(t.loadedPlugins.includes($.trumbowyg.plugins.plandalf));
const root = t.$ed[0],
  sel = window.getSelection();
const buy = markup(pages.buy),
  timer = markup(pages.timer),
  text = "<p>Before</p>";
const output = () => render(editor.trumbowyg("html"));
const command = (name) =>
  t.$box.find(".trumbowyg-" + name + "-button").trigger("mousedown");
const form = () => document.querySelector("dialog form");
function save(key, value) {
  form().elements[key].value = value;
  form().dispatchEvent(new window.Event("submit", { cancelable: true }));
}
const wait = () => new Promise((resolve) => setTimeout(resolve, 18));
assert.match(output(), /data-plandalf-present/);
assert.throws(
  () => render('<hr title="plandalf-bad:foo">'),
  /plandalf-bad.*converter/,
);
assert.throws(() => render('<div data-plandalf-mount="a"></div>'));
assert.doesNotMatch(render('&lt;hr title="plandalf-buy:"&gt;'), /<script/);
const rich =
  '<h2>Title</h2><ul><li>item</li></ul><blockquote>quote</blockquote><a href="/">link</a><code>code</code><img src="a"><table><tr><td>cell</td></tr></table>';
assert.match(render(rich), /Title.*item.*quote.*link.*code.*img.*cell/);
assert.equal(t.$box.find(".trumbowyg-plandalf-button").text(), "Plandalf");
for (const source of [
  buy,
  buy + text,
  text + buy,
  buy + timer,
  text + buy + text,
]) {
  for (const all of [false, true]) {
    editor.trumbowyg("html", source);
    await wait();
    const n = root.querySelector("hr");
    n.click();
    if (all) sel.selectAllChildren(root);
    command("plandalf");
    form().querySelectorAll("button")[1].click();
    save("link", "bad link");
    assert.match(form().textContent, /Invalid Checkout link/);
    save("link", "https://example.org/course/");
    assert.match(output(), /present=.*mount="course"/);
    assert.equal(
      root.querySelectorAll("hr").length,
      source.split("<hr").length,
    );
    assert.equal(
      root.textContent.match(/Before/g)?.length,
      source.match(/Before/g)?.length,
    );
    const placed = root.querySelector('hr[title^="plandalf-inline"]');
    assert.equal(placed.parentNode, root);
    assert.equal(sel.anchorNode, placed.nextSibling);
    placed.dispatchEvent(new window.MouseEvent("dblclick", { bubbles: true }));
    save("link", "edited");
    assert.match(output(), /mount="edited"/);
    command("historyUndo");
    assert.match(output(), /mount="course"/);
    command("historyUndo");
    assert.doesNotMatch(output(), /mount=/);
  }
}
for (const key of ["Delete", "Backspace"]) {
  editor.trumbowyg("html", text + buy + text);
  const n = root.querySelector("hr");
  n.click();
  const event = new window.KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  assert(root.dispatchEvent(event));
  assert.equal(sel.getRangeAt(0).cloneContents().firstChild.tagName, "HR");
  // jsdom does not execute contenteditable default actions.
  sel.deleteFromDocument();
  root.dispatchEvent(
    new window.InputEvent("input", {
      bubbles: true,
      inputType: "deleteContentBackward",
    }),
  );
  assert.doesNotMatch(output(), /present/);
  assert.equal(sel.anchorOffset, 1);
  command("historyUndo");
  assert.match(output(), /present=/);
}
editor.trumbowyg(
  "html",
  text + buy + timer + markup(pages.checkout) + "<iframe></iframe>" + text,
);
t.semanticCode(false, true);
const saved = editor.trumbowyg("html");
assert.doesNotMatch(saved, /iframe/);
editor.trumbowyg("html", saved);
for (let i = 0; i < 2; i++) {
  command("viewHTML");
  await wait();
  assert.equal(t.$box.hasClass("trumbowyg-editor-hidden"), i === 0);
  assert.match(output(), /present=.*promo=.*mount=/);
}
assert.equal(root.querySelectorAll("p hr").length, 0);
assert.equal(root.querySelectorAll("hr").length, 3);
assert.doesNotMatch(render(buy + "<p><br></p>"), /<br>/);
for (const source of [buy, buy + text, text + buy, buy + timer]) {
  editor.trumbowyg("html", source);
  await wait();
  const n = root.querySelector("hr");
  n.click();
  root.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "a", bubbles: true }),
  );
  assert.equal(sel.anchorNode, n.nextSibling);
  sel.selectAllChildren(root);
  root.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "Backspace", bubbles: true }),
  );
  sel.deleteFromDocument();
  root.dispatchEvent(new window.InputEvent("input", { bubbles: true }));
  assert.equal(output(), "");
  command("historyUndo");
  assert.match(output(), /present=/);
}
console.log("history, editing, semantic cleanup, HTML view passed");
window.close();
