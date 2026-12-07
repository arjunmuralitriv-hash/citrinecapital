import { test } from "node:test";
import assert from "node:assert/strict";
import { filterRows } from "./filter-rows.ts";

const rows = [{ name: "Sea Breeze Resort", place: "Goa" }, { name: "Hill House", place: "Café Street" }];

test("matches part of a value, any case", () => assert.deepEqual(filterRows(rows, "sea", ["name"]), [rows[0]]));
test("ignores accents", () => assert.deepEqual(filterRows(rows, "cafe", ["place"]), [rows[1]]));
test("searches only the given keys", () => assert.deepEqual(filterRows(rows, "goa", ["name"]), []));
test("an empty query keeps every row", () => assert.deepEqual(filterRows(rows, "  ", ["name"]), rows));
