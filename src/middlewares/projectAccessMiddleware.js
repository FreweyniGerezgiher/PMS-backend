const projectRepository = require("../repositories/projectRepository");
const {
  assertProjectReadAccess,
  assertProjectContributorAccess,
  assertProjectManageAccess
} = require("../services/projectService");
const { NotFoundError, ValidationError } = require("../utils/errors");

function parseProjectId(req, paramName) {
  const raw = req.params?.[paramName];
  const projectId = Number(raw);
  if (!Number.isFinite(projectId) || projectId <= 0) {
    throw new ValidationError("Invalid project id");
  }
  return projectId;
}

function requireProjectRead(paramName = "projectId") {
  return async (req, _res, next) => {
    try {
      const projectId = parseProjectId(req, paramName);
      const project = await projectRepository.findById(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }
      req.project = project;

      await assertProjectReadAccess(projectId, req.user);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireProjectContributor(paramName = "projectId") {
  return async (req, _res, next) => {
    try {
      const projectId = parseProjectId(req, paramName);
      const project = await projectRepository.findById(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }
      req.project = project;

      await assertProjectContributorAccess(projectId, req.user);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireProjectManager(paramName = "projectId") {
  return async (req, _res, next) => {
    try {
      const projectId = parseProjectId(req, paramName);
      const project = await projectRepository.findById(projectId);
      if (!project) {
        throw new NotFoundError("Project not found");
      }
      req.project = project;

      await assertProjectManageAccess(projectId, req.user);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  requireProjectRead,
  requireProjectContributor,
  requireProjectManager
};
