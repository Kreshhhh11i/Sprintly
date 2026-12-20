import { string, z } from "zod";

import {
    uuidSchema,
    paginationSchema,
    createSortSchema
} from "./common.schema.js";


// Shared task field rules
export const taskStatusSchema = z.enum([
    "todo",
    "in_progress",
    "done"
]);

export const taskPrioritySchema = z.enum([
    "low",
    "medium",
    "high"
]);

const taskTitleSchema = z.string().refine(
    (title) => title.trim().length > 0,
    "Task title is required"
);

// Accepts a real calendar date in YYYY-MM-DD format.
const taskDateSchema = z.iso.date();


// For routes containing only :projectId
// Example: GET /projects/:projectId/tasks
export const projectTaskParamsSchema = z.object({
    projectId: uuidSchema
});


// For routes containing both :projectId and :taskId
// Example: PATCH /projects/:projectId/tasks/:taskId
export const taskParamsSchema = z.object({
    projectId: uuidSchema,
    taskId: uuidSchema
});


// For POST /projects/:projectId/tasks
export const createTaskSchema = z.strictObject({
    title: taskTitleSchema,
    description: z.string().optional()
});


// For PATCH /projects/:projectId/tasks/:taskId
export const updateTaskSchema = z.strictObject({
    title: taskTitleSchema.optional(),
    description: z.string().optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: taskDateSchema.nullable().optional()
}).refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    "Provide at least one field"
);


// For task list query parameters.
// The allowed sorting options will be supplied when integrating the route.
export const createTaskListQuerySchema = (allowedSorts) => {
    return paginationSchema.extend({
        q: z.string().trim().max(100).optional(),
        status: taskStatusSchema.optional(),
        priority: taskPrioritySchema.optional(),
        due_before: taskDateSchema.optional(),
        due_after: taskDateSchema.optional(),
        sort: createSortSchema(allowedSorts)
    });
};


export const taskPaginationQuerySchema = paginationSchema.extend({
    sort: createSortSchema([
        "title:asc",
        "title:desc",
        "created_at:asc",
        "created_at:desc"
    ]),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    q: z.string().trim().max(100).optional().transform((value) => value === "" ? undefined : value),
    due_before: taskDateSchema.optional(),
    due_after: taskDateSchema.optional()
}).strict().refine(
    (data) => {
        if (!data.due_after || !data.due_before) {
            return true;
        }

        return data.due_after <= data.due_before;
    },
    {
        message: "due_after must be on or before due_before",
        path: ["due_after"]
    }
);