import { test } from "node:test";
import assert from "node:assert/strict";
import { attachment, isVaultKey, isVaultType, keyName, safeName } from "./vault-rules.ts";

test("only our own vault keys are accepted", () => {
  assert.ok(isVaultKey("vault/Deed_2026-aB3x.pdf"));
  for (const k of ["vault/../.env", "listings/a.jpg", "vault/", "vault/a/b.pdf", "https://x/vault/a.pdf", "vault/.hidden"]) assert.equal(isVaultKey(k), false, k);
});
test("file names lose folders, quotes and control characters", () => {
  assert.equal(safeName("C:\\Users\\sam\\Title deed.pdf"), "Title deed.pdf");
  assert.equal(safeName('../a"b\u0007.pdf'), "ab.pdf");
  assert.equal(safeName("..."), "document");
});
test("storage names are plain characters", () => assert.equal(keyName("Lease – draft (v2).docx"), "Lease___draft__v2_.docx"));
test("downloads are always attachments, with a UTF-8 name", () =>
  assert.equal(attachment("Bāli lease.pdf"), `attachment; filename="B_li lease.pdf"; filename*=UTF-8''B%C4%81li%20lease.pdf`));
test("web pages and scripts are not vault types", () => {
  assert.ok(isVaultType("application/pdf"));
  for (const t of ["text/html", "image/svg+xml", "application/javascript", ""]) assert.equal(isVaultType(t), false, t);
});
