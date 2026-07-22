exports.up = async function up(knex) {
  await knex.schema.alterTable("users", (table) => {
    table.dateTime("email_verified_at");
    table.dateTime("password_changed_at").notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("refresh_tokens", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("token_hash", 255).notNullable().unique();
    table.string("jti", 80).notNullable().unique();
    table.dateTime("expires_at").notNullable();
    table.dateTime("revoked_at");
    table.string("revoked_reason", 120);
    table.timestamps(true, true);

    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.index(["user_id", "revoked_at"]);
    table.index(["expires_at"]);
  });

  await knex.schema.createTable("access_token_blacklist", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("jti", 80).notNullable().unique();
    table.dateTime("expires_at").notNullable();
    table.timestamps(true, true);

    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.index(["expires_at"]);
  });

  await knex.schema.createTable("password_reset_tokens", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("token_hash", 255).notNullable().unique();
    table.dateTime("expires_at").notNullable();
    table.dateTime("used_at");
    table.timestamps(true, true);

    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.index(["user_id", "used_at"]);
    table.index(["expires_at"]);
  });

  await knex.schema.createTable("email_verification_tokens", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("token_hash", 255).notNullable().unique();
    table.dateTime("expires_at").notNullable();
    table.dateTime("used_at");
    table.timestamps(true, true);

    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.index(["user_id", "used_at"]);
    table.index(["expires_at"]);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("email_verification_tokens");
  await knex.schema.dropTableIfExists("password_reset_tokens");
  await knex.schema.dropTableIfExists("access_token_blacklist");
  await knex.schema.dropTableIfExists("refresh_tokens");

  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("email_verified_at");
    table.dropColumn("password_changed_at");
  });
};