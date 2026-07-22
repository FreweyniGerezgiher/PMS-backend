exports.up = async function up(knex) {
  await knex.raw(`
    CREATE TRIGGER trg_activity_logs_no_update
    BEFORE UPDATE ON activity_logs
    FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'activity_logs is append-only';
  `);

  await knex.raw(`
    CREATE TRIGGER trg_activity_logs_no_delete
    BEFORE DELETE ON activity_logs
    FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'activity_logs is append-only';
  `);
};

exports.down = async function down(knex) {
  await knex.raw("DROP TRIGGER IF EXISTS trg_activity_logs_no_update");
  await knex.raw("DROP TRIGGER IF EXISTS trg_activity_logs_no_delete");
};
