exports.up = async function up(knex) {
  await knex.schema.createTable("roles", (table) => {
    table.increments("id").primary();
    table.string("name", 100).notNullable().unique();
    table.timestamps(true, true);
  });

  await knex.schema.createTable("permissions", (table) => {
    table.increments("id").primary();
    table.string("key", 100).notNullable().unique();
    table.string("description", 255);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("users", (table) => {
    table.increments("id").primary();
    table.string("name", 120).notNullable();
    table.string("email", 180).notNullable().unique();
    table.string("password_hash", 255).notNullable();
    table.integer("role_id").unsigned().notNullable();
    table.enu("status", ["active", "inactive"]).notNullable().defaultTo("active");
    table.string("avatar_url", 255);
    table.timestamps(true, true);

    table.foreign("role_id").references("roles.id").onDelete("RESTRICT");
    table.index(["role_id"]);
  });

  await knex.schema.createTable("role_permissions", (table) => {
    table.integer("role_id").unsigned().notNullable();
    table.integer("permission_id").unsigned().notNullable();
    table.primary(["role_id", "permission_id"]);

    table.foreign("role_id").references("roles.id").onDelete("CASCADE");
    table.foreign("permission_id").references("permissions.id").onDelete("CASCADE");
    table.index(["permission_id"]);
  });

  await knex.schema.createTable("projects", (table) => {
    table.increments("id").primary();
    table.string("name", 160).notNullable();
    table.text("description");
    table.enu("status", ["active", "on_hold", "completed", "archived"]).notNullable().defaultTo("active");
    table.integer("owner_id").unsigned().notNullable();
    table.timestamps(true, true);

    table.foreign("owner_id").references("users.id").onDelete("RESTRICT");
    table.index(["owner_id", "status"]);
  });

  await knex.schema.createTable("project_members", (table) => {
    table.increments("id").primary();
    table.integer("project_id").unsigned().notNullable();
    table.integer("user_id").unsigned().notNullable();
    table.enu("member_role", ["project_manager", "developer", "viewer"]).notNullable().defaultTo("developer");
    table.timestamps(true, true);

    table.foreign("project_id").references("projects.id").onDelete("CASCADE");
    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.unique(["project_id", "user_id"]);
    table.index(["user_id"]);
  });

  await knex.schema.createTable("tor", (table) => {
    table.increments("id").primary();
    table.integer("project_id").unsigned().notNullable();
    table.string("title", 200).notNullable();
    table.text("objectives");
    table.text("scope");
    table.text("deliverables");
    table.text("timeline");
    table.decimal("budget_estimate", 12, 2);
    table.enu("status", ["draft", "submitted", "under_review", "revision", "approved", "rejected"]).notNullable().defaultTo("draft");
    table.integer("current_version").unsigned().notNullable().defaultTo(1);
    table.timestamps(true, true);

    table.foreign("project_id").references("projects.id").onDelete("CASCADE");
    table.unique(["project_id"]);
    table.index(["status"]);
  });

  await knex.schema.createTable("tor_versions", (table) => {
    table.increments("id").primary();
    table.integer("tor_id").unsigned().notNullable();
    table.integer("version_no").unsigned().notNullable();
    table.json("snapshot").notNullable();
    table.string("file_name", 255);
    table.string("file_url", 255);
    table.integer("created_by").unsigned().notNullable();
    table.timestamps(true, true);

    table.foreign("tor_id").references("tor.id").onDelete("CASCADE");
    table.foreign("created_by").references("users.id").onDelete("RESTRICT");
    table.unique(["tor_id", "version_no"]);
    table.index(["created_by"]);
  });

  await knex.schema.createTable("tor_comments", (table) => {
    table.increments("id").primary();
    table.integer("tor_id").unsigned().notNullable();
    table.integer("tor_version_id").unsigned();
    table.integer("user_id").unsigned().notNullable();
    table.text("comment").notNullable();
    table.timestamps(true, true);

    table.foreign("tor_id").references("tor.id").onDelete("CASCADE");
    table.foreign("tor_version_id").references("tor_versions.id").onDelete("SET NULL");
    table.foreign("user_id").references("users.id").onDelete("RESTRICT");
    table.index(["tor_id"]);
  });

  await knex.schema.createTable("tasks", (table) => {
    table.increments("id").primary();
    table.integer("project_id").unsigned().notNullable();
    table.string("title", 200).notNullable();
    table.text("description");
    table.enu("type", ["task", "bug", "feature", "story", "epic"]).notNullable().defaultTo("task");
    table.enu("status", ["todo", "in_progress", "done"]).notNullable().defaultTo("todo");
    table.enu("priority", ["low", "medium", "high", "urgent"]).notNullable().defaultTo("medium");
    table.dateTime("due_date");
    table.integer("story_points").unsigned();
    table.integer("position").unsigned().notNullable().defaultTo(0);
    table.timestamps(true, true);

    table.foreign("project_id").references("projects.id").onDelete("CASCADE");
    table.index(["project_id", "status"]);
    table.index(["due_date", "status"]);
  });

  await knex.schema.createTable("subtasks", (table) => {
    table.increments("id").primary();
    table.integer("task_id").unsigned().notNullable();
    table.string("title", 200).notNullable();
    table.boolean("is_done").notNullable().defaultTo(false);
    table.timestamps(true, true);

    table.foreign("task_id").references("tasks.id").onDelete("CASCADE");
    table.index(["task_id"]);
  });

  await knex.schema.createTable("task_assignments", (table) => {
    table.increments("id").primary();
    table.integer("task_id").unsigned().notNullable();
    table.integer("user_id").unsigned().notNullable();
    table.timestamps(true, true);

    table.foreign("task_id").references("tasks.id").onDelete("CASCADE");
    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.unique(["task_id", "user_id"]);
    table.index(["user_id"]);
  });

  await knex.schema.createTable("comments", (table) => {
    table.increments("id").primary();
    table.integer("task_id").unsigned().notNullable();
    table.integer("user_id").unsigned().notNullable();
    table.integer("parent_comment_id").unsigned();
    table.text("content").notNullable();
    table.boolean("is_deleted").notNullable().defaultTo(false);
    table.boolean("is_edited").notNullable().defaultTo(false);
    table.timestamps(true, true);

    table.foreign("task_id").references("tasks.id").onDelete("CASCADE");
    table.foreign("user_id").references("users.id").onDelete("RESTRICT");
    table.foreign("parent_comment_id").references("comments.id").onDelete("SET NULL");
    table.index(["task_id"]);
  });

  await knex.schema.createTable("attachments", (table) => {
    table.increments("id").primary();
    table.integer("task_id").unsigned();
    table.integer("comment_id").unsigned();
    table.string("file_name", 255).notNullable();
    table.string("file_url", 255).notNullable();
    table.integer("file_size").unsigned().notNullable();
    table.string("mime_type", 120).notNullable();
    table.integer("uploaded_by").unsigned().notNullable();
    table.timestamps(true, true);

    table.foreign("task_id").references("tasks.id").onDelete("CASCADE");
    table.foreign("comment_id").references("comments.id").onDelete("CASCADE");
    table.foreign("uploaded_by").references("users.id").onDelete("RESTRICT");
    table.index(["task_id"]);
    table.index(["comment_id"]);
  });

  await knex.schema.createTable("labels", (table) => {
    table.increments("id").primary();
    table.integer("project_id").unsigned().notNullable();
    table.string("name", 80).notNullable();
    table.string("color_hex", 10).notNullable();
    table.timestamps(true, true);

    table.foreign("project_id").references("projects.id").onDelete("CASCADE");
    table.unique(["project_id", "name"]);
  });

  await knex.schema.createTable("task_labels", (table) => {
    table.integer("task_id").unsigned().notNullable();
    table.integer("label_id").unsigned().notNullable();
    table.primary(["task_id", "label_id"]);

    table.foreign("task_id").references("tasks.id").onDelete("CASCADE");
    table.foreign("label_id").references("labels.id").onDelete("CASCADE");
  });

  await knex.schema.createTable("milestones", (table) => {
    table.increments("id").primary();
    table.integer("project_id").unsigned().notNullable();
    table.string("name", 140).notNullable();
    table.text("description");
    table.dateTime("due_date").notNullable();
    table.enu("status", ["pending", "achieved", "missed"]).notNullable().defaultTo("pending");
    table.integer("achieved_by").unsigned();
    table.dateTime("achieved_at");
    table.timestamps(true, true);

    table.foreign("project_id").references("projects.id").onDelete("CASCADE");
    table.foreign("achieved_by").references("users.id").onDelete("SET NULL");
    table.index(["project_id", "status"]);
    table.index(["due_date", "status"]);
  });

  await knex.schema.createTable("notifications", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("type", 80).notNullable();
    table.string("title", 180).notNullable();
    table.text("body");
    table.json("data");
    table.boolean("is_read").notNullable().defaultTo(false);
    table.dateTime("read_at");
    table.timestamps(true, true);

    table.foreign("user_id").references("users.id").onDelete("CASCADE");
    table.index(["user_id", "is_read"]);
  });

  await knex.schema.createTable("activity_logs", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("entity_type", 80).notNullable();
    table.integer("entity_id").unsigned().notNullable();
    table.string("action", 80).notNullable();
    table.json("changes");
    table.string("ip_address", 64);
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.foreign("user_id").references("users.id").onDelete("RESTRICT");
    table.index(["entity_type", "entity_id"]);
    table.index(["user_id"]);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("activity_logs");
  await knex.schema.dropTableIfExists("notifications");
  await knex.schema.dropTableIfExists("milestones");
  await knex.schema.dropTableIfExists("task_labels");
  await knex.schema.dropTableIfExists("labels");
  await knex.schema.dropTableIfExists("attachments");
  await knex.schema.dropTableIfExists("comments");
  await knex.schema.dropTableIfExists("task_assignments");
  await knex.schema.dropTableIfExists("subtasks");
  await knex.schema.dropTableIfExists("tasks");
  await knex.schema.dropTableIfExists("tor_comments");
  await knex.schema.dropTableIfExists("tor_versions");
  await knex.schema.dropTableIfExists("tor");
  await knex.schema.dropTableIfExists("project_members");
  await knex.schema.dropTableIfExists("projects");
  await knex.schema.dropTableIfExists("role_permissions");
  await knex.schema.dropTableIfExists("users");
  await knex.schema.dropTableIfExists("permissions");
  await knex.schema.dropTableIfExists("roles");
};
