export const settings = {
  host: "webflow-review-studio.plandalf.dev",
  mode: "test",
};
const link = "photography-course-bundle-ZJqYbR5lP36";
export const pages = {
  buy: { kind: "buy", data: { link, label: "Join for $249" } },
  checkout: { kind: "inline", data: { link } },
  timer: { kind: "timer", data: { timer: "spring" } },
  plain: null,
};
