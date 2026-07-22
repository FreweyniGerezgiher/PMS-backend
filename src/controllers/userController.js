const userService = require("../services/userService");
const userRepository = require("../repositories/userRepository");
const { ok } = require("../utils/response");
const { setActivityContext } = require("../utils/activityContext");

async function createUser(req, res, next) {
  try {
    const user = await userService.createUser(req.body, req.user);
    setActivityContext(res, { entity_type: "user", entity_id: user.id, action: "created", changes: { before: null, after: user } });
    return ok(res, user, "User created", 201);
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const result = await userService.listUsers(req.query, req.user);
    return ok(res, result, "Users fetched");
  } catch (err) {
    return next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await userService.getUserById(Number(req.params.id), req.user);
    return ok(res, user, "User fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const before = await userRepository.findById(Number(req.params.id));
    const user = await userService.updateUser(Number(req.params.id), req.body, req.user);
    setActivityContext(res, { entity_type: "user", entity_id: user.id, action: "updated", changes: { before, after: user } });
    return ok(res, user, "User updated");
  } catch (err) {
    return next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const before = await userRepository.findById(Number(req.params.id));
    const user = await userService.deleteUser(Number(req.params.id), req.user);
    setActivityContext(res, { entity_type: "user", entity_id: user.id, action: "deleted", changes: { before, after: user } });
    return ok(res, user, "User deactivated");
  } catch (err) {
    return next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const before = await userRepository.findById(Number(req.params.id));
    const user = await userService.updateUserRole(Number(req.params.id), req.body.role_id, req.user);
    setActivityContext(res, { entity_type: "user", entity_id: user.id, action: "updated", changes: { before, after: user } });
    return ok(res, user, "User role updated");
  } catch (err) {
    return next(err);
  }
}

async function getMyProfile(req, res, next) {
  try {
    const profile = await userService.getMyProfile(req.user);
    return ok(res, profile, "Profile fetched");
  } catch (err) {
    return next(err);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const before = await userRepository.findById(req.user.id);
    const profile = await userService.updateMyProfile(req.body, req.user);
    setActivityContext(res, { entity_type: "user", entity_id: profile.id, action: "updated", changes: { before, after: profile } });
    return ok(res, profile, "Profile updated");
  } catch (err) {
    return next(err);
  }
}

async function getMyTasks(req, res, next) {
  try {
    const tasks = await userService.getMyTasks(req.user);
    return ok(res, tasks, "My tasks fetched");
  } catch (err) {
    return next(err);
  }
}

async function getMyProjects(req, res, next) {
  try {
    const projects = await userService.getMyProjects(req.user);
    return ok(res, projects, "My projects fetched");
  } catch (err) {
    return next(err);
  }
}

async function uploadMyAvatar(req, res, next) {
  try {
    const before = await userRepository.findById(req.user.id);
    const profile = await userService.uploadMyAvatar(req.file, req.user);
    setActivityContext(res, { entity_type: "user", entity_id: profile.id, action: "updated", changes: { before, after: profile } });
    return ok(res, profile, "Avatar updated");
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createUser,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  updateUserRole,
  getMyProfile,
  updateMyProfile,
  getMyTasks,
  getMyProjects,
  uploadMyAvatar
};
