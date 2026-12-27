import { z } from "zod";

export const createTeamSchema = z.strictObject({
    name: z.string().trim()
        .min(2, "Team name must be at least 2 characters")
        .max(80, "Team name must be at most 80 characters"),

    description: z.string()
        .max(500, "Description must be at most 500 characters")
        .optional()
});

export const teamParamsSchema = z.object({
    teamId: uuidSchema
});