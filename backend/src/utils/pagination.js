export const getPagination = (page, limit) => {
    const offset = (page - 1) * limit;
    return {
        page,
        limit,
        offset,
    }

};

export const buildPaginationMeta = (page, limit, total) => {
    const pagesNeed = total / limit;
    const totalPages = Math.ceil(pagesNeed);
    return {
        page,
        limit,
        total,
        totalPages
    }
};