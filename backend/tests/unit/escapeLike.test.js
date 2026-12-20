import { test } from "node:test";
import assert from "node:assert/strict";

import { escapeLike } from "../../src/utils/escapeLike.js";


test("Keeps ordinary text unchanged", () => {
    assert.equal(escapeLike("backend"), "backend");
});


test("Escapes percent signs", () => {
    assert.equal(escapeLike("100%"), "100\\%");
});


test("Escapes underscores", () => {
    assert.equal(escapeLike("task_1"), "task\\_1");
});


test("Escapes backslashes", () => {
    assert.equal(escapeLike("\\"), "\\\\");
});


test("Escapes multiple special characters", () => {
    assert.equal(
        escapeLike("a\\b%_c"),
        "a\\\\b\\%\\_c"
    );
});