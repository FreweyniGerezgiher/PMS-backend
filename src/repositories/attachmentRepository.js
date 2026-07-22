const db = require("../config/db");

async function create(payload) {
  const [id] = await db("attachments").insert(payload);
  return findById(id);
}

async function findById(id) {
  return db("attachments").where({ id }).first();
}

async function deleteById(id) {
  return db("attachments").where({ id }).del();
}

module.exports = {
  create,
  findById,
  deleteById
};
