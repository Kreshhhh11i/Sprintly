
import * as taskService from "../services/Tasks.Services.js";
import ApiError from "../utils/ApiError.js";


export const createTaskController = async (req, res) => {
    const projectId = req.validated.params.projectId
    const createdBy = req.user.id;
    const { title, description } = req.validated.body;

    const result = await taskService.createTaskService(
        projectId,
        createdBy,
        title,
        description
    );

    return res.status(201).json({
        success: true,
        message: "Task created",
        data: result,
    });
};


export const getTaskbyIdController = async (req, res) => {
    const projectId = req.validated.params.projectId
    const taskId = req.validated.params.taskId
    const createdBy = req.user.id;

    const result = await taskService.getTaskByIdService(
        projectId,
        taskId,
        createdBy
    );

    return res.status(200).json({
        success: true,
        message: "Task Found",
        data: result,
    });
};


export const listTasksByProjectController = async (req, res) => {
    const projectId = req.validated.params.projectId
    const createdBy = req.user.id;
    const query = req.validated.query

    const result = await taskService.listTasksByProjectService(
        projectId,
        createdBy,
        query
    );

    return res.status(200).json({
        success: true,
        data: result.tasks,
        meta: result.meta
    });
};

export const listTasksByOwnerController = async (req, res) => {
    const ownerId = req.user.id;
    const query = req.validated.query;
    const result = await taskService.listTasksByOwnerService(ownerId, query);
    return res.status(200).json({
        success: true,
        data: result.tasks,
        meta: result.meta
    });
}



export const updateTaskController = async (req, res) => {
    const projectId = req.validated.params.projectId
    const taskId = req.validated.params.taskId
    const createdBy = req.user.id;

    const { title, description, status, priority, dueDate } = req.validated.body;

    const result = await taskService.updateTaskService(
        projectId,
        taskId,
        createdBy,
        title,
        description,
        status,
        priority,
        dueDate
    );

    return res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: result,
    });
};

export const deleteTaskController = async (req, res) => {
    const projectId = req.validated.params.projectId
    const taskId = req.validated.params.taskId
    const createdBy = req.user.id;

    await taskService.deleteTaskService(
        projectId,
        taskId,
        createdBy
    );

    return res.status(204).send();
};
