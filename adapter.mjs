import { render } from "trumbowyg-plandalf/server";
export const markup = ({ kind, data }) =>
  '<hr title="plandalf-' +
  kind +
  ":" +
  encodeURIComponent(JSON.stringify(data)) +
  '">';
export const output = (items, settings, file) =>
  render(items.map(markup).join(""), settings, file);
