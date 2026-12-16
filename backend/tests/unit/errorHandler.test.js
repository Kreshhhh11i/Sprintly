import { test } from "node:test";
import assert from "node:assert/strict";

import errorHandler from "../../src/middleware/ErrorHandler.js";

const testError = (error) => {
    const res = {
        statusCode: null,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(body) {
            this.body = body;
            return this;
        }
    };

    errorHandler(error, {}, res, () => {});

    return res;
};

test("Maps PostgreSQL unique violation to 409", () => {
    const res = testError({ code: "23505" });

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.error.code, 409);
});

test("Maps PostgreSQL foreign key violation to 409", () => {
    const res = testError({ code: "23503" });

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.error.code, 409);
});

test("Maps PostgreSQL invalid format to 400", () => {
    const res = testError({ code: "22P02" });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error.code, 400);
});