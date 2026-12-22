import { findProjectById } from "../repositories/Project.repo.js";

import {
    createTask,
    deleteTask,
    getTaskById,
    listTasksByOwner,
    listTasksByProject,
    updateTask
} from "../repositories/Tasks.repo.js";

import ApiError from "../utils/ApiError.js";
import { buildPaginationMeta, getPagination } from "../utils/pagination.js";


export const createTaskService = async (
    projectId,
    createdBy,
    title,
    description
) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const task = await createTask(
        projectId,
        createdBy,
        title,
        description
    );

    return task;
};


export const getTaskByIdService = async (projectId, taskId, createdBy) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const task = await getTaskById(projectId, taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    return task;
};


export const listTasksByProjectService = async (projectId, createdBy, query) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }
    const { page, limit, sort, status, priority, q, due_before, due_after } = query;
    const { offset } = getPagination(page, limit);

    const result = await listTasksByProject({ projectId, limit, offset, sort, status, priority, q, due_before, due_after });
    const metaData = buildPaginationMeta(page, limit, result.total);
    return { tasks: result.tasks, meta: metaData };
};

export const listTasksByOwnerService = async (ownerId, query) => {
    const { page, limit, sort, status, priority, q, due_before, due_after } = query;
    const { offset } = getPagination(page, limit);
    const result = await listTasksByOwner({ ownerId, limit, offset, sort, status, priority, q, due_after, due_before })
    const metaData = buildPaginationMeta(page, limit, result.total);
    return { tasks: result.tasks, meta: metaData };

}

export const updateTaskService = async (
    projectId,
    taskId,
    createdBy,
    title,
    description,
    status,
    priority,
    dueDate
) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const updatedTask = await updateTask(
        projectId,
        taskId,
        title,
        description,
        status,
        priority,
        dueDate
    );

    if (!updatedTask) {
        throw new ApiError(404, "Task not found");
    }

    return updatedTask;
};


export const deleteTaskService = async (projectId, taskId, createdBy) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const taskDelete = await deleteTask(projectId, taskId);

    if (!taskDelete) {
        throw new ApiError(404, "Task not found");
    }

    return taskDelete;
};