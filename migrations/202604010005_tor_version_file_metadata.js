exports.up = async function up(knex) {
  await knex.schema.alterTable("tor_versions", (table) => {
    table.integer("file_size").unsigned();
    table.string("mime_type", 120);
    table.index(["mime_type"]);
  });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable("tor_versions", (table) => {
    table.dropIndex(["mime_type"]);
    table.dropColumn("mime_type");
    table.dropColumn("file_size");
  });
};
