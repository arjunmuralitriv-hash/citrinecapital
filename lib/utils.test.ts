import { test } from "node:test";
import assert from "node:assert/strict";
import { cn } from "./utils.ts";

test("cn keeps a theme type size beside a colour", () => assert.equal(cn("text-h1", "text-fg-primary"), "text-h1 text-fg-primary"));
test("cn lets a later type size win", () => assert.equal(cn("text-body", "text-h1"), "text-h1"));
