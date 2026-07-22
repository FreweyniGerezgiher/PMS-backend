exports.up = async function up(knex) {
  await knex.schema.alterTable("tasks", (table) => {
    table.dateTime("completed_at").nullable();
    table.index(["completed_at"]);
  });

  await knex.schema.alterTable("milestones", (table) => {
    table.dateTime("due_notified_at").nullable();
    table.index(["due_notified_at"]);
  });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable("milestones", (table) => {
    table.dropIndex(["due_notified_at"]);
    table.dropColumn("due_notified_at");
  });

  await knex.schema.alterTable("tasks", (table) => {
    table.dropIndex(["completed_at"]);
    table.dropColumn("completed_at");
  });
};
