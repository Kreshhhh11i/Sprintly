import { z } from "zod";

import {
    uuidSchema,
    paginationSchema,
    createSortSchema
} from "./common.schema.js";


// Shared rule for a project name.
// Check for empty or spaces-only input without changing the value.
const projectNameSchema = z.string().refine(
    (name) => name.trim().length > 0,
    "Project name is required"
);


// Validate /projects/:id
export const projectParamsSchema = z.object({
    id: uuidSchema
});


// Validate the body for POST /projects
export const createProjectSchema = z.strictObject({
    name: projectNameSchema,
    description: z.string().optional()
});


// Validate the body for PATCH /projects/:id
export const updateProjectSchema = z.strictObject({
    name: projectNameSchema.optional(),
    description: z.string().optional(),
    status: z.enum(["active", "archived"]).optional()
}).refine(
    (data) => data.name !== undefined || data.description !== undefined || data.status !== undefined,
    "At least one field must be provided"
);


// Build the schema for GET /projects query parameters.
// The route will supply the allowed statuses and sorting options.
export const createProjectListQuerySchema = (allowedStatuses, allowedSorts) => {
    return paginationSchema.extend({
        q: z.string().trim().max(100).optional(),
        status: z.enum(allowedStatuses).optional(),
        sort: createSortSchema(allowedSorts)
    });
};

export const projectPaginationQuerySchema = paginationSchema.extend({
    sort: createSortSchema([
        "name:asc",
        "name:desc",
        "created_at:asc",
        "created_at:desc"
    ]),
    status: z.enum(["active", "archived"]).default("active"),
    q: z.string().trim().max(100).optional().transform((value) => value === "" ? undefined : value).optional(),
}).strict();