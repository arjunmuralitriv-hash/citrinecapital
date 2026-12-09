import { test } from "node:test";
import assert from "node:assert/strict";
import { can, type Permission } from "./roles.ts";

const ADMIN_ONLY: Permission[] = ["team.manage", "settings.edit", "access.revoke", "export", "delete"];
const SHARED: Permission[] = ["listings.edit", "leads.edit", "owners.edit", "documents.approve", "activity.view"];

test("an Admin can do everything", () => [...ADMIN_ONLY, ...SHARED].forEach((p) => assert.ok(can("admin", p), p)));
test("an Agent works listings and leads", () => SHARED.forEach((p) => assert.ok(can("agent", p), p)));
test("an Agent is refused team, settings, revoking, export and delete", () => ADMIN_ONLY.forEach((p) => assert.equal(can("agent", p), false, p)));
test("no role, or an unknown one, gets nothing", () => {
  for (const r of [undefined, null, "", "owner", "ADMIN"]) assert.equal(can(r, "listings.edit"), false, String(r));
});
