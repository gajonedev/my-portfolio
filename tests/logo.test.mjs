import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("the logo of the entrance is the drawing of the logo file", () => {
  const file = [...read("public/brand/gajone-logo-fond-sombre.svg").matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)];
  const copy = [...read("lib/logo.ts").matchAll(/fill: "([^"]+)", d: "([^"]+)"/g)];
  assert.equal(file.length, 3);
  assert.deepEqual(copy.map((path) => path.slice(1)), file.map((path) => path.slice(1)));
});
