import {
  fieldError,
  control,
  fields,
  descriptions,
  defaults,
  read,
} from "./shared.js";
export function dialog(save, item) {
  const root = document.createElement("dialog");
  root.style.cssText =
    "position:fixed;inset:0;margin:auto;padding:16px;width:min(25em,85vw);max-height:95vh;box-sizing:border-box;background:white;color:#152828;border:1px solid #789;border-radius:8px;font:16px/1.4 system-ui";
  const form = document.createElement("form");
  form.style.cssText =
    "display:flex;flex-direction:column;max-height:calc(95vh - 36px);gap:8px;white-space:normal";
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
    el.style.cssText =
      "font:inherit;white-space:normal;height:auto;padding:6px;margin:0;color:#15302e;border:1px solid #789;border-radius:4px;background:white;cursor:pointer";
    form.append(el);
    return el;
  }
  function edit(kind) {
    form.replaceChildren(title);
    title.textContent = descriptions[kind][0];
    const body = document.createElement("div"),
      actions = document.createElement("div");
    body.style.cssText = "min-height:0;overflow-y:auto;padding:0 4px";
    actions.style.cssText = "display:flex;gap:8px;flex:none";
    form.append(body, actions);
    const values = { ...defaults(kind), ...item?.data };
    for (const [key, field] of Object.entries(fields[kind]))
      control(body, key, field, values[key]);
    const submit = button("Save", null);
    submit.type = "submit";
    actions.append(submit, button("Cancel", close));
    form.oninput = (e) =>
      e.target.parentNode.querySelector("[role=alert]")?.remove();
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
