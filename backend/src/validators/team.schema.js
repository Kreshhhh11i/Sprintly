import { z } from "zod";

export const createTeamSchema = z.strictObject({
    name: z.string().trim().min(1, "Team name is required"),
    description: z.string().optional()
});