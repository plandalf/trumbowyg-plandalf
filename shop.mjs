import { fieldError, control, note, settings } from "./shared.js";
export function shopForm(
  config,
  preview,
  form = document.querySelector("#shop"),
  result = document.querySelector("pre"),
) {
  control(
    form,
    "host",
    [
      "Plandalf host",
      null,
      "Deadline timers need your shop’s own Plandalf host.",
    ],
    config.host ?? "admin.plandalf.dev",
  );
  control(
    form,
    "mode",
    ["Mode", { live: "Live", test: "Test" }, note],
    config.mode ?? "live",
  );
  control(
    form,
    "load",
    ["Load on every page", { no: "No", yes: "Yes" }],
    config.loadOnEveryPage ? "yes" : "no",
  );
  const button = document.createElement("button");
  button.textContent = "Check page HTML";
  form.append(button);
  form.oninput = (e) =>
    e.target.parentNode.querySelector("[role=alert]")?.remove();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const { host, mode, load } = Object.fromEntries(new window.FormData(form));
    const options = { host, mode, loadOnEveryPage: load === "yes" };
    form.querySelector("[role=alert]")?.remove();
    try {
      settings(options);
      result.textContent = await preview(options);
    } catch (err) {
      fieldError(form, err.message, {
        host: ["host"],
        mode: ["Mode"],
        load: ["loadOnEveryPage"],
      });
      result.textContent = err.message;
    }
  };
}
