const bcrypt = require("bcrypt");
const userRepository = require("../repositories/userRepository");
const { getPagination, buildMeta } = require("../utils/pagination");
const { NotFoundError, ValidationError } = require("../utils/errors");
const { assertPermission } = require("./rbacService");

async function createUser(payload, actor) {
  await assertPermission(actor, "user.create");

  const existing = await userRepository.findByEmail(payload.email);
  if (existing) {
    throw new ValidationError("Email is already in use");
  }

  const password_hash = await bcrypt.hash(payload.password, 10);
  return userRepository.create({
    name: payload.name,
    email: payload.email,
    password_hash,
    role_id: payload.role_id,
    status: payload.status
  });
}

async function listUsers(query, actor) {
  await assertPermission(actor, "user.view");

  const { page, limit, offset } = getPagination(query);
  const data = await userRepository.list({ limit, offset });
  const total = await userRepository.countAll();

  return {
    data,
    meta: buildMeta(page, limit, total)
  };
}

async function getUserById(id, actor) {
  await assertPermission(actor, "user.view");

  const user = await userRepository.findById(id);
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
}

async function updateUser(id, payload, actor) {
  await assertPermission(actor, "user.edit");

  const current = await userRepository.findById(id);
  if (!current) {
    throw new NotFoundError("User not found");
  }

  const updatePayload = {
    name: payload.name,
    email: payload.email,
    status: payload.status
  };

  if (payload.password) {
    updatePayload.password_hash = await bcrypt.hash(payload.password, 10);
  }

  return userRepository.updateById(id, updatePayload);
}

async function deleteUser(id, actor) {
  await assertPermission(actor, "user.delete");

  const current = await userRepository.findById(id);
  if (!current) {
    throw new NotFoundError("User not found");
  }

  return userRepository.deactivate(id);
}

async function updateUserRole(id, roleId, actor) {
  await assertPermission(actor, "user.assign_role");

  const current = await userRepository.findById(id);
  if (!current) {
    throw new NotFoundError("User not found");
  }

  return userRepository.setRole(id, roleId);
}

async function getMyProfile(actor) {
  const user = await userRepository.findById(actor.id);
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
}

async function updateMyProfile(payload, actor) {
  const current = await userRepository.findById(actor.id);
  if (!current) {
    throw new NotFoundError("User not found");
  }

  const updatePayload = {
    name: payload.name,
    email: payload.email
  };

  if (payload.password) {
    updatePayload.password_hash = await bcrypt.hash(payload.password, 10);
  }

  return userRepository.updateById(actor.id, updatePayload);
}

async function getMyTasks(actor) {
  return userRepository.listUserTasks(actor.id);
}

async function getMyProjects(actor) {
  return userRepository.listUserProjects(actor.id);
}

module.exports = {
  createUser,
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserRole,
  getMyProfile,
  updateMyProfile,
  getMyTasks,
  getMyProjects
};
