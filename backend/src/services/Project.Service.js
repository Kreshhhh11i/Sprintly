import ApiError from "../utils/ApiError.js";

import {createProject,findProjectById,deleteProject,listByOwner,updateProject} from "../repositories/Project.repo.js";
import { buildPaginationMeta, getPagination } from "../utils/pagination.js";


export const createProjectService = async (name, description, ownerId) => {
    const project = await createProject(name, description, ownerId);

    return project;
};


export const getProjectByIdService = async (projectId, ownerId) => {
    const project = await findProjectById(projectId, ownerId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    return project;
};


export const listProjectsService = async (ownerId, query) => {
    const { page, limit, sort,status,q } = query;
    const { offset } = getPagination(page, limit);
    const result = await listByOwner({ ownerId, limit, offset, sort,status,q });
    const metaData = buildPaginationMeta(page, limit, result.total);
    return { projects: result.projects, meta: metaData };
};


export const updateProjectService = async (
    projectId,
    ownerId,
    name,
    description,
    status
) => {
    const updatedProject = await updateProject(
        projectId,
        ownerId,
        name,
        description,
        status
    );

    if (!updatedProject) {
        throw new ApiError(404, "Project not found");
    }

    return updatedProject;
};


export const deleteProjectService = async (projectId, ownerId) => {
    const deletedProject = await deleteProject(projectId, ownerId);

    if (!deletedProject) {
        throw new ApiError(404, "Project not found");
    }

    return deletedProject;
};