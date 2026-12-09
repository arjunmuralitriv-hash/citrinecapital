// Staff are invite-only: these are the only ways an email becomes a user.
import { test } from "node:test";
import assert from "node:assert/strict";
import { connect } from "../db/connect.ts";
import * as t from "../db/schema.ts";
import { acceptInvitation, invite, openInvitationRole } from "./invites.ts";

const db = await connect(undefined, "memory");
const day = 864e5;

test("an invited email gets the invited role, case-insensitively", async () => {
  await invite(db, { email: "Asha@Example.com", role: "admin" });
  assert.equal(await openInvitationRole(db, "asha@example.com"), "admin");
  assert.equal(await openInvitationRole(db, "ASHA@example.com"), "admin");
});

test("an email nobody invited is refused", async () => assert.equal(await openInvitationRole(db, "stranger@example.com"), null));

test("an expired invitation is refused", async () => {
  await db.insert(t.invitation).values({ email: "late@example.com", role: "agent", expiresAt: new Date(Date.now() - day) });
  assert.equal(await openInvitationRole(db, "late@example.com"), null);
});

test("an accepted invitation cannot be used twice", async () => {
  await invite(db, { email: "once@example.com", role: "agent" });
  await acceptInvitation(db, "once@example.com");
  assert.equal(await openInvitationRole(db, "once@example.com"), null);
});

test("inviting again replaces the open invitation (new role, new expiry)", async () => {
  await invite(db, { email: "again@example.com", role: "agent" });
  await invite(db, { email: "again@example.com", role: "admin" });
  assert.equal(await openInvitationRole(db, "again@example.com"), "admin");
});

test("only the two roles can be invited", async () => {
  await assert.rejects(invite(db, { email: "x@example.com", role: "owner" as never }));
});
