import { render } from "trumbowyg-plandalf/server";
import { shopForm } from "trumbowyg-plandalf/settings";
import { settings, pages } from "./pages.mjs";
import { markup } from "./adapter.mjs";
const $ = window.jQuery;
export const editor = $("#app")
  .html(markup(pages.buy))
  .trumbowyg({
    svgPath: "/icons.svg",
    tagsToRemove: ["script", "link", "iframe"],
    btns: [
      ["viewHTML"],
      ["historyUndo", "historyRedo"],
      ["formatting"],
      ["strong", "em", "del"],
      ["link", "insertImage"],
      ["unorderedList", "orderedList"],
      ["plandalf"],
      ["fullscreen"],
    ],
  });
shopForm(
  settings,
  (options) => render(editor.trumbowyg("html"), options),
  document.querySelector("#shop"),
  document.querySelector("#shop + pre"),
);
