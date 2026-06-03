import * as projectService from './projects.service.js';

export const createProject = async (req, res) => {
  const { organization_id, name } = req.body;
  const userId = req.user.id;
  const project = await projectService.createProject(organization_id, name, userId);
  res.status(201).json(project);
};

export const getProjects = async (req, res) => {
  // Pass organization_id in query
  const { organization_id, status, page, limit } = req.query;
  const userId = req.user.id;
  
  const result = await projectService.getProjects(
    organization_id, 
    { status }, 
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

export const getProjectDetails = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const project = await projectService.getProjectById(id, userId);
  res.status(200).json(project);
};

export const updateProject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const updatedProject = await projectService.updateProject(id, req.body, userId);
  res.status(200).json(updatedProject);
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  await projectService.deleteProject(id, userId);
  res.status(204).send();
};
