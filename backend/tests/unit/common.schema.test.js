import { test } from "node:test";
import assert from "node:assert/strict";

import {
    uuidSchema,
    paginationSchema,
    createSortSchema
} from "../../src/validators/common.schema.js";

test("UUID validation", () => {
    assert.equal(
        uuidSchema.safeParse("605db294-8925-4483-8f80-cac918b6c05a").success,
        true
    );

    assert.equal(uuidSchema.safeParse("invalid-uuid").success, false);
});

test("Pagination defaults", () => {
    assert.deepEqual(paginationSchema.parse({}), {
        page: 1,
        limit: 20
    });
});

test("Pagination coercion", () => {
    assert.deepEqual(
        paginationSchema.parse({ page: "2", limit: "10" }),
        { page: 2, limit: 10 }
    );
});

test("Invalid pagination values", () => {
    const invalidInputs = [
        { page: "-1" },
        { page: "0" },
        { page: "2.5" },
        { page: "abc" },
        { limit: "101" },
        { limit: "2.5" }
    ];

    for (const input of invalidInputs) {
        assert.equal(paginationSchema.safeParse(input).success, false);
    }
});

const sortSchema = createSortSchema([
    "name:asc",
    "name:desc",
    "created_at:desc"
]);

test("Valid and default sorting", () => {
    assert.equal(sortSchema.parse("name:asc"), "name:asc");
    assert.equal(sortSchema.parse(undefined), "created_at:desc");
});

test("Invalid sorting", () => {
    assert.equal(sortSchema.safeParse("email:asc").success, false);
    assert.equal(sortSchema.safeParse("name:random").success, false);
});