import { z } from "zod";
import ApiError from "./ApiError.js";

const uuidSchema = z.uuid();

export const validateUUID = (id, fieldName = "ID") => {

    const result = uuidSchema.safeParse(id);

    if (!result.success) {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }

    return result.data;
};