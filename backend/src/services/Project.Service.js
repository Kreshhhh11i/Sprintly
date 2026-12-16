import ApiError from "../utils/ApiError.js";

import {
    createProject,
    findProjectById,
    deleteProject,
    listByOwner,
    updateProject
} from "../repositories/Project.repo.js";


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


export const listProjectsService = async (ownerId) => {
    const projects = await listByOwner(ownerId);

    return projects;
};


export const updateProjectService = async (
    projectId,
    ownerId,
    name,
    description
) => {
    const updatedProject = await updateProject(
        projectId,
        ownerId,
        name,
        description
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