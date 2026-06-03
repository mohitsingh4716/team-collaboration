import * as taskService from './tasks.service.js';

export const createTask = async (req, res) => {
  const userId = req.user.id;
  const task = await taskService.createTask(req.body, userId);
  res.status(201).json(task);
};

export const getTasks = async (req, res) => {
  const { project_id, status, priority, assigned_to, search, page, limit } = req.query;
  const userId = req.user.id;
  
  if (!project_id) {
    return res.status(400).json({ error: 'project_id is required' });
  }

  const result = await taskService.getTasks(
    project_id, 
    { status, priority, assigned_to, search }, 
    { page, limit }, 
    userId
  );
  
  res.status(200).json({
    data: result.data,
    meta: {
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit)
    }
  });
};

export const getTaskDetails = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const task = await taskService.getTaskById(id, userId);
  res.status(200).json(task);
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const updatedTask = await taskService.updateTask(id, req.body, userId);
  res.status(200).json(updatedTask);
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  await taskService.deleteTask(id, userId);
  res.status(204).send();
};

export const getTaskStats = async (req, res) => {
  const { project_id } = req.query;
  const userId = req.user.id;
  
  if (!project_id) {
    return res.status(400).json({ error: 'project_id is required' });
  }

  const stats = await taskService.getTaskStats(project_id, userId);
  res.status(200).json(stats);
};
