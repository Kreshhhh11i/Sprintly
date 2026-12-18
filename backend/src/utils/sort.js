import ApiError from "./ApiError.js";

export const getSortOrder = (sort, allowedSorts) => {
    if (!Object.hasOwn(allowedSorts, sort)) {
        throw new ApiError(422, "Invalid sort option");
    }

    return allowedSorts[sort];
};