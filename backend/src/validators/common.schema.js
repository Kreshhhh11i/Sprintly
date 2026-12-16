import { z } from "zod";


export const uuidSchema = z.uuid();

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20)
})

export const createSortSchema = (allowedSorts) => {
    const defaultSort = "created_at:desc";

    return z.enum(allowedSorts).default(defaultSort);
};