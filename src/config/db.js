const knex = require("knex");
const env = require("./env");

const db = knex({
  client: "mysql2",
  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  },
  pool: env.nodeEnv === "production" ? { min: 2, max: 10 } : { min: 0, max: 7 }
});

module.exports = db;
