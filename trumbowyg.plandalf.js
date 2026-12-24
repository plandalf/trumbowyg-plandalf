(() => {
  // shared.js
  var note = "Add your site\u2019s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.";
  var mode = ["Mode", { "": "Site default", live: "Live", test: "Test" }, note];
  var link = [
    "Checkout link",
    null,
    "Paste a Checkout link or enter its slug."
  ];
  var timer = [
    "Timer slug",
    null,
    "Deadline timers need your shop\u2019s own Plandalf host."
  ];
  var fields = {
    buy: {
      link,
      label: ["Button text"],
      frame: [
        "Opens as",
        {
          modal: "Centred box",
          slideout: "Panel from the side",
          bottom: "Sheet from the bottom",
          fullscreen: "Full screen"
        }
      ],
      size: [
        "Checkout size",
        {
          standard: "Standard",
          compact: "Compact",
          wide: "Wide",
          fullscreen: "Full screen"
        }
      ],
      timer,
      align: ["Alignment", { left: "Left", center: "Centre", right: "Right" }],
      css: [
        "CSS class",
        null,
        "The starter style is used until you enter your own class."
      ],
      mode
    },
    inline: { link, mode },
    timer: {
      timer,
      frame: [
        "Shows as",
        {
          inline: "In the page",
          bar: "Floating bar",
          banner: "Strip at the top of the page"
        }
      ]
    }
  };
  var descriptions = {
    buy: ["Plandalf Buy button", "Open a Checkout from a button."],
    inline: ["Plandalf inline Checkout", "Place a Checkout in the page."],
    timer: ["Plandalf Deadline timer", "Show the time left before a deadline."]
  };
  function defaults(kind) {
    return Object.fromEntries(
      Object.entries(fields[kind]).map(([key, [, choices]]) => [
        key,
        choices ? Object.keys(choices)[0] : { label: "Buy now", css: "plandalf-buy" }[key] || ""
      ])
    );
  }
  function read(kind, values) {
    const result = {};
    for (const [key, [label, choices]] of Object.entries(fields[kind])) {
      let s = values[key];
      if (typeof s !== "string")
        throw Error("Invalid " + label + ". Enter text.");
      if (choices && !Object.hasOwn(choices, s))
        throw Error(
          "Invalid " + label + ". Choose " + Object.values(choices).join(", ") + "."
        );
      if (key === "link" || key === "timer") {
        s = s.replace(/^(?:\s|&nbsp;)+|(?:\s|&nbsp;)+$/gi, "");
        if (key === "link" && /^https?:\/\/[^/?#\s]+\/[^\s]*$/i.test(s)) {
          try {
            const url = new URL(s);
            s = url.username || url.password ? "" : url.pathname.split("/").filter(Boolean).pop();
          } catch {
            s = "";
          }
        }
        if (!(key === "timer" && kind === "buy" && s === "") && (!s || !/^[a-z0-9_-]+$/i.test(s)))
          throw Error(
            "Invalid " + label + ". Enter " + (key === "link" ? "a Checkout link or " : "") + "a slug like spring-sale."
          );
      }
      if (key === "label" && !s.trim())
        throw Error("Missing Button text. Enter Buy now or another label.");
      result[key] = s;
    }
    return result;
  }
  function control(parent, key, [label, choices, help], value2) {
    const row = document.createElement("label");
    row.style.cssText = "display:block;margin:1em 0;font:400 16px/1.4 system-ui;color:#152828;white-space:normal";
    row.textContent = label;
    const input = document.createElement(choices ? "select" : "input");
    input.style.cssText = "display:block;width:100%;box-sizing:border-box;padding:.45em;font:inherit;border:1px solid #789;background:white;color:#152828;border-radius:4px";
    input.name = key;
    if (choices)
      for (const [id, text] of Object.entries(choices))
        input.add(new Option(text, id));
    input.value = value2;
    row.append(input);
    if (help) {
      const small = document.createElement("small");
      small.style.cssText = "display:block;color:#526264;font-weight:400;margin-top:.3em";
      small.textContent = help;
      row.append(small);
    }
    parent.append(row);
    return input;
  }
  function fieldError(form, message, labels) {
    form.querySelector("[role=alert]")?.remove();
    const key = Object.keys(labels).find((k) => message.includes(labels[k][0]));
    const input = form.elements.namedItem(key || "link") || form.querySelector("input");
    const error = document.createElement("small");
    error.setAttribute("role", "alert");
    error.style.cssText = "display:block;color:#b42318;font-weight:400;white-space:normal";
    error.textContent = message;
    input.after(error);
    input.focus();
  }
  function encode(kind, props) {
    return "plandalf-" + kind + ":" + encodeURIComponent(JSON.stringify(props));
  }
  function decode(value2) {
    try {
      const result = JSON.parse(
        decodeURIComponent(value2.slice(value2.indexOf(":") + 1))
      );
      if (!result || Array.isArray(result) || typeof result !== "object")
        throw Error();
      return result;
    } catch {
      throw Error(
        "Invalid Plandalf block. Enter the Checkout link or Timer slug again."
      );
    }
  }

  // dialog.js
  function dialog(save, item) {
    const root = document.createElement("dialog");
    root.style.cssText = "position:fixed;inset:0;margin:auto;padding:16px;width:min(25em,85vw);max-height:95vh;box-sizing:border-box;background:white;color:#152828;border:1px solid #789;border-radius:8px;font:16px/1.4 system-ui";
    const form = document.createElement("form");
    form.style.cssText = "display:flex;flex-direction:column;max-height:calc(95vh - 36px);gap:8px;white-space:normal";
    const title = document.createElement("strong");
    title.textContent = "Plandalf";
    form.append(title);
    function close() {
      root.close();
      root.remove();
    }
    function button(text, fn) {
      const el = document.createElement("button");
      el.type = "button";
      el.textContent = text;
      el.onclick = fn;
      el.style.cssText = "font:inherit;white-space:normal;height:auto;padding:6px;margin:0;color:#15302e;border:1px solid #789;border-radius:4px;background:white;cursor:pointer";
      form.append(el);
      return el;
    }
    function edit(kind) {
      form.replaceChildren(title);
      title.textContent = descriptions[kind][0];
      const body = document.createElement("div"), actions = document.createElement("div");
      body.style.cssText = "min-height:0;overflow-y:auto;padding:0 4px";
      actions.style.cssText = "display:flex;gap:8px;flex:none";
      form.append(body, actions);
      const values = { ...defaults(kind), ...item?.data };
      for (const [key, field] of Object.entries(fields[kind]))
        control(body, key, field, values[key]);
      const submit = button("Save", null);
      submit.type = "submit";
      actions.append(submit, button("Cancel", close));
      form.oninput = (e) => e.target.parentNode.querySelector("[role=alert]")?.remove();
      form.onsubmit = (e) => {
        e.preventDefault();
        let data;
        try {
          data = read(kind, Object.fromEntries(new FormData(form)));
        } catch (error) {
          fieldError(form, error.message, fields[kind]);
          return;
        }
        close();
        save({ kind, data });
      };
      body.querySelector("input").focus();
    }
    root.append(form);
    root.onclose = () => root.remove();
    document.body.append(root);
    if (item) edit(item.kind);
    else {
      for (const [kind, [name, description]] of Object.entries(descriptions)) {
        const b = button(name, () => edit(kind));
        const hint = document.createElement("small");
        hint.style.display = "block";
        hint.textContent = description;
        b.append(hint);
      }
      button("Cancel", close);
    }
    root.showModal();
  }

  // index.js
  var selector = 'hr[title^="plandalf-"]';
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
    const root = t.$ed[0], doc = root.ownerDocument;
    const style = doc.createElement("style");
    doc.head.append(style);
    const btn = t.$box.find("." + t.o.prefix + "plandalf-button");
    btn.text("Plandalf").css({ width: "auto", padding: "0 8px", color: "inherit" });
    const selection = () => doc.getSelection();
    const quoted = (s) => '"' + Array.from(s, (c) => "\\" + c.codePointAt(0).toString(16) + " ").join("") + '"';
    let picked;
    function labels() {
      let css = ".trumbowyg-editor " + selector + "{display:block;box-sizing:border-box;background:#edf7f6;color:#12645e;padding:12px 16px;border-radius:4px;height:auto;border:0;cursor:pointer;white-space:normal;overflow-wrap:anywhere}";
      for (const n of root.querySelectorAll(selector)) {
        const item = value(n);
        if (!item) continue;
        const { kind, data } = item;
        const label = descriptions[kind][0] + " \xB7 " + (data.label || data.link || data.timer || "");
        css += ".trumbowyg-editor hr[title=" + quoted(n.title) + "]::after{content:" + quoted(label) + "}";
      }
      if (picked && root.contains(picked))
        css += ".trumbowyg-editor hr:nth-child(" + (Array.from(root.children).indexOf(picked) + 1) + "){outline:2px solid #12645e}";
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
        if (t.o.plugins.history) t.o.plugins.history._focusEl = null;
        sync();
      }, existing);
    }
    t.openPlandalf = () => open();
    t.$ed.on("click.plandalf", (e) => {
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
    }).on("dblclick.plandalf", (e) => {
      if (value(e.target)) {
        e.preventDefault();
        open(e.target);
      }
    }).on("keydown.plandalf", (e) => {
      const n = picked;
      picked = null;
      if (!n) return;
      labels();
      if (t.disabled || e.ctrlKey || e.metaKey || e.altKey || !root.contains(n))
        return;
      const r = selection().rangeCount && selection().getRangeAt(0);
      if (!r || r.startContainer !== root || r.endOffset !== r.startOffset + 1 || root.childNodes[r.startOffset] !== n)
        return;
      if (e.key === "Enter" || e.key?.length === 1) {
        below(n);
        if (e.key === "Enter") e.preventDefault();
      }
    }).on("input.plandalf", sync);
    const observer = new MutationObserver(labels);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["title"]
    });
    labels();
    t.disposePlandalf = () => {
      observer.disconnect();
      style.remove();
      t.$ed.off(".plandalf");
    };
  }
  function register($) {
    $.extend(true, $.trumbowyg, {
      plugins: {
        plandalf: {
          init(t) {
            t.o.inlineElementsSelector = t.o.inlineElementsSelector.split(",").filter((s) => s.trim() !== "hr").join(",");
            t.addBtnDef("plandalf", {
              title: "Plandalf",
              hasIcon: false,
              fn: () => t.openPlandalf()
            });
            t.$c.one("tbwinit.plandalf", () => setup(t));
          },
          destroy(t) {
            t.$c.off(".plandalf");
            t.disposePlandalf?.();
          }
        }
      }
    });
  }

  // browser.js
  register(window.jQuery);
})();
