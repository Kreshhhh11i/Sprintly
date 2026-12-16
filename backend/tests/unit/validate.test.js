import { test } from "node:test";
import assert from "node:assert/strict";
import { z, ZodError } from "zod";

import { validate } from "../../src/middleware/validate.js";
import { paginationSchema } from "../../src/validators/common.schema.js";

test("Validates and stores request data", () => {
    const req = {
        params: { id: "123" },
        query: { page: "2", limit: "10" },
        body: { name: "Sprintly" }
    };

    const middleware = validate({
        params: z.object({ id: z.string() }),
        query: paginationSchema,
        body: z.object({ name: z.string() })
    });

    let nextCalled = false;

    middleware(req, {}, (error) => {
        assert.equal(error, undefined);
        nextCalled = true;
    });

    assert.equal(nextCalled, true);

    assert.deepEqual(req.validated, {
        params: { id: "123" },
        query: { page: 2, limit: 10 },
        body: { name: "Sprintly" }
    });
});

test("Validates only provided schemas", () => {
    const req = { query: {} };

    validate({ query: paginationSchema })(req, {}, (error) => {
        assert.equal(error, undefined);
    });

    assert.deepEqual(req.validated, {
        query: { page: 1, limit: 20 }
    });
});

test("Forwards validation errors", () => {
    const req = { query: { page: "-1" } };

    let receivedError;

    validate({ query: paginationSchema })(req, {}, (error) => {
        receivedError = error;
    });

    assert.ok(receivedError instanceof ZodError);
    assert.equal(req.validated, undefined);
});