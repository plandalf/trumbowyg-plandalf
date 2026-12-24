import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
const phase = process.argv[2];
for (const [key, attr] of Object.entries({
  buy: "present",
  checkout: "mount",
  timer: "promo",
  plain: null,
  comment: null,
})) {
  const r = await fetch("http://127.0.0.1:19066/" + key);
  const body = await r.text();
  for (const domain of [
    "js.stripe.com",
    "*.js.stripe.com",
    "hooks.stripe.com",
    "api.stripe.com",
    "*.paypal.com",
    "*.paypalobjects.com",
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "countdown.plandalf.dev",
    "*.r2.cloudflarestorage.com",
    "unsafe-inline",
    "data:",
    "webflow-review-studio.plandalf.dev",
  ])
    assert(r.headers.get("content-security-policy").includes(domain));
  writeFileSync(phase + "-" + key + ".html", body);
  assert.equal(r.status, 200);
  assert(body.includes("Aperture School"));
  assert(
    body.includes(
      key === "comment" ? "plandalf-buy comment" : "Photography course · $249",
    ),
  );
  const doc = new JSDOM(body).window.document;
  const active = phase !== "remove" && attr;
  assert.equal(doc.scripts.length, active ? 1 : 0);
  if (active) {
    assert(doc.querySelector("[data-plandalf-" + attr + "]"));
    assert(
      body.includes(
        "https://webflow-review-studio.plandalf.dev/js/plandalf-sdk.js",
      ),
    );
    if (key !== "timer") assert(body.includes('data-plandalf-mode="test"'));
  } else
    assert(
      !doc.querySelector("button,[data-plandalf-mount],[data-plandalf-promo]"),
    );
}
console.log(phase, "5 pages passed");
const get = async (path) =>
  (await fetch("http://127.0.0.1:19066/" + path)).text();
const all = await get("all");
assert.equal(
  (all.match(/data-plandalf-/g) || []).length > 0,
  phase !== "remove",
);
assert.equal(
  (all.match(/plandalf-sdk/g) || []).length,
  phase === "remove" ? 0 : 1,
);
if (phase !== "remove") {
  assert.match(await get("editor"), /id="shop"/);
  assert((await get("editor.js")).length > 10000);
  assert.match(await get("editor.js"), /Test domains/);
}
