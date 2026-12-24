import assert from "node:assert/strict";
import { output } from "./adapter.mjs";
import { pages } from "./pages.mjs";
await assert.rejects(
  async () => output([{ kind: "buy", data: {} }], {}, "post.json"),
  /post.json.*Checkout link/,
);
assert.match(await output([], { loadOnEveryPage: true }), /admin.plandalf.dev/);
assert.doesNotMatch(
  await output([pages.buy], { host: "bad" }),
  /button|script/,
);
await new Promise((resolve) => setTimeout(resolve, 150));
const shop = document.querySelector("#shop");
assert.match(shop.textContent, /Test domains/);
shop.elements.host.value = "bad";
await shop.onsubmit({ preventDefault() {} });
assert.match(document.querySelector("#shop + pre").textContent, /host/);
shop.elements.host.value = "new.plandalf.dev";
shop.elements.mode.value = "live";
await shop.onsubmit({ preventDefault() {} });
assert.match(
  document.querySelector("#shop + pre").textContent,
  /mode="live".*new.plandalf.dev/s,
);
console.log(process.version, "settings and editor passed");
