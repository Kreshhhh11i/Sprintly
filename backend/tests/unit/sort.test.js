import { test } from "node:test";
import assert from "node:assert/strict";

import { getSortOrder } from "../../src/utils/sort.js";

const allowedSorts = {
    "name:asc": "name ASC, id ASC",
    "name:desc": "name DESC, id ASC"
};


test("Returns the predefined ascending sort order", () => {
    assert.equal(
        getSortOrder("name:asc", allowedSorts),
        "name ASC, id ASC"
    );
});


test("Returns the predefined descending sort order", () => {
    assert.equal(
        getSortOrder("name:desc", allowedSorts),
        "name DESC, id ASC"
    );
});


test("Rejects an unknown sort option", () => {
    assert.throws(
        () => getSortOrder("email:asc", allowedSorts),
        (error) => {
            assert.equal(error.statusCode, 422);
            return true;
        }
    );
});


test("Rejects inherited object properties", () => {
    assert.throws(
        () => getSortOrder("toString", allowedSorts),
        (error) => {
            assert.equal(error.statusCode, 422);
            return true;
        }
    );
});