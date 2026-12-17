import { test } from "node:test";
import assert from "node:assert/strict";

import {
    getPagination,
    buildPaginationMeta
} from "../../src/utils/pagination.js";


test("getPagination calculates the correct offset", () => {
    assert.deepEqual(getPagination(1, 20), {
        page: 1,
        limit: 20,
        offset: 0
    });

    assert.deepEqual(getPagination(2, 20), {
        page: 2,
        limit: 20,
        offset: 20
    });

    assert.deepEqual(getPagination(4, 20), {
        page: 4,
        limit: 20,
        offset: 60
    });
});


test("buildPaginationMeta rounds up partial pages", () => {
    assert.deepEqual(buildPaginationMeta(1, 20, 45), {
        page: 1,
        limit: 20,
        total: 45,
        totalPages: 3
    });
});


test("buildPaginationMeta handles an exact page count", () => {
    assert.deepEqual(buildPaginationMeta(1, 10, 20), {
        page: 1,
        limit: 10,
        total: 20,
        totalPages: 2
    });
});


test("buildPaginationMeta handles no records", () => {
    assert.deepEqual(buildPaginationMeta(1, 20, 0), {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
    });
});