import { findProjectById } from "../repositories/Project.repo.js";

import {
    createTask,
    deleteTask,
    getTaskById,
    listTasksByProject,
    updateTask
} from "../repositories/Tasks.repo.js";

import ApiError from "../utils/ApiError.js";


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


export const listTasksByProjectService = async (projectId, createdBy) => {
    const project = await findProjectById(projectId, createdBy);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const tasks = await listTasksByProject(projectId);

    return tasks;
};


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