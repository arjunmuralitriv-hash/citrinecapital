import { test } from "node:test";
import assert from "node:assert/strict";
import { safeHtml } from "./safe-html.ts";

test("keeps plain formatting", () => assert.equal(safeHtml("<p>Sea <strong>view</strong>, 2&nbsp;km</p><br/>"), "<p>Sea <strong>view</strong>, 2&nbsp;km</p><br>"));
test("escapes scripts", () => assert.equal(safeHtml("<script>alert(1)</script>"), "&lt;script&gt;alert(1)&lt;/script&gt;"));
test("drops attributes by escaping the tag", () => assert.equal(safeHtml('<p onclick="x">a</p>'), '&lt;p onclick="x"&gt;a</p>'));
test("escapes links, images and styles", () => {
  for (const bad of ['<a href="javascript:x">a</a>', "<img src=x onerror=alert(1)>", "<style>*{}</style>", "<svg/onload=x>", "<p/onclick=x>"])
    assert.ok(!/<(?!\/?(p|br|strong|em|b|i|ul|ol|li|h3|h4|blockquote)>)/i.test(safeHtml(bad)), bad);
});
