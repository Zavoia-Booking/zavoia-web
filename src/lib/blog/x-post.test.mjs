import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const filename = fileURLToPath(new URL("./x-post.ts", import.meta.url));
const source = ts.transpileModule(readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const xPost = {};
vm.runInThisContext(`(function(exports) {${source}\n})`, { filename })(xPost);
const { X_POST_LIMIT, xIntentUrl, xPostLength } = xPost;

test("the counted length includes a space and X's fixed link length", () => {
  assert.equal(xPostLength("abc"), 3 + 1 + 23);
  assert.equal(xPostLength("  abc  "), 3 + 1 + 23);
});

test("typographic quotes and Romanian letters count once, emoji twice", () => {
  assert.equal(xPostLength("Can’t “wait”"), 12 + 24);
  assert.equal(xPostLength("șțăîâ"), 5 + 24);
  assert.equal(xPostLength("👍"), 2 + 24);
});

test("a post fits when its text is 256 characters or fewer", () => {
  assert.equal(xPostLength("a".repeat(256)), X_POST_LIMIT);
  assert.ok(xPostLength("a".repeat(257)) > X_POST_LIMIT);
});

test("the intent address carries the text and the article link", () => {
  const address = new URL(xIntentUrl(" Can’t make it? Read more on Zavoia: ", "https://www.zavoia.com/blog/some-guide"));
  assert.equal(address.origin + address.pathname, "https://x.com/intent/post");
  assert.equal(address.searchParams.get("text"), "Can’t make it? Read more on Zavoia:");
  assert.equal(address.searchParams.get("url"), "https://www.zavoia.com/blog/some-guide");
});
