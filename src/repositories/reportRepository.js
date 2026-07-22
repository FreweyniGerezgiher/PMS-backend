const db = require("../config/db");

async function projectProgress({ projectIds } = {}) {
  const projectsQuery = db("projects as p")
    .leftJoin("tasks as t", "t.project_id", "p.id")
    .groupBy("p.id", "p.name")
    .select(
      "p.id",
      "p.name",
      db.raw("COUNT(t.id) as total_tasks"),
      db.raw("SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as done_tasks"),
      db.raw("SUM(CASE WHEN t.id IS NOT NULL AND t.status <> 'done' THEN 1 ELSE 0 END) as open_tasks"),
      db.raw("SUM(CASE WHEN t.status <> 'done' AND t.due_date < NOW() THEN 1 ELSE 0 END) as overdue_tasks")
    );

  if (Array.isArray(projectIds)) {
    if (projectIds.length === 0) {
      return [];
    }
    projectsQuery.whereIn("p.id", projectIds);
  }

  const projects = await projectsQuery;

  return projects.map((p) => {
    const done = Number(p.done_tasks || 0);
    const open = Number(p.open_tasks || 0);
    const total = Number(p.total_tasks || 0);
    return {
      project_id: p.id,
      project_name: p.name,
      done_tasks: done,
      open_tasks: open,
      overdue_tasks: Number(p.overdue_tasks || 0),
      completion_percent: total === 0 ? 0 : Math.round((done / total) * 100)
    };
  });
}

async function taskCompletionByUser({ projectIds } = {}) {
  const query = db("task_assignments as ta")
    .join("users as u", "u.id", "ta.user_id")
    .join("tasks as t", "t.id", "ta.task_id")
    .groupBy("u.id", "u.name")
    .select(
      "u.id as user_id",
      "u.name as user_name",
      db.raw("SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as done_tasks"),
      db.raw("COUNT(t.id) as assigned_tasks")
    );

  if (Array.isArray(projectIds)) {
    if (projectIds.length === 0) {
      return [];
    }
    query.whereIn("t.project_id", projectIds);
  }

  return query;
}

async function torStatusOverview({ projectIds } = {}) {
  const query = db("tor").groupBy("status").select("status", db.raw("COUNT(id) as total"));

  if (Array.isArray(projectIds)) {
    if (projectIds.length === 0) {
      return [];
    }
    query.whereIn("project_id", projectIds);
  }

  return query;
}

async function milestoneSummary({ projectIds } = {}) {
  const query = db("milestones")
    .groupBy("status")
    .select("status", db.raw("COUNT(id) as total"));

  if (Array.isArray(projectIds)) {
    if (projectIds.length === 0) {
      return [];
    }
    query.whereIn("project_id", projectIds);
  }

  return query;
}

async function taskCompletionRatesByProjectAndUser({ startDate, endDate, projectIds } = {}) {
  const query = db("tasks as t")
    .join("projects as p", "p.id", "t.project_id")
    .join("task_assignments as ta", "ta.task_id", "t.id")
    .join("users as u", "u.id", "ta.user_id")
    .groupBy("p.id", "p.name", "u.id", "u.name")
    .select(
      "p.id as project_id",
      "p.name as project_name",
      "u.id as user_id",
      "u.name as user_name",
      db.raw("COUNT(DISTINCT t.id) as assigned_tasks")
    );

  if (Array.isArray(projectIds)) {
    if (projectIds.length === 0) {
      return [];
    }
    query.whereIn("t.project_id", projectIds);
  }

  if (startDate) {
    query.where("t.created_at", ">=", startDate);
  }
  if (endDate) {
    query.where("t.created_at", "<=", endDate);
  }

  // Completed tasks in range (or all time if no range)
  if (startDate && endDate) {
    query.select(
      db.raw(
        "SUM(CASE WHEN t.status = 'done' AND t.completed_at IS NOT NULL AND t.completed_at >= ? AND t.completed_at <= ? THEN 1 ELSE 0 END) as completed_tasks",
        [startDate, endDate]
      )
    );
  } else if (startDate) {
    query.select(
      db.raw(
        "SUM(CASE WHEN t.status = 'done' AND t.completed_at IS NOT NULL AND t.completed_at >= ? THEN 1 ELSE 0 END) as completed_tasks",
        [startDate]
      )
    );
  } else if (endDate) {
    query.select(
      db.raw(
        "SUM(CASE WHEN t.status = 'done' AND t.completed_at IS NOT NULL AND t.completed_at <= ? THEN 1 ELSE 0 END) as completed_tasks",
        [endDate]
      )
    );
  } else {
    query.select(db.raw("SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as completed_tasks"));
  }

  const rows = await query;

  return rows.map((r) => {
    const assigned = Number(r.assigned_tasks || 0);
    const completed = Number(r.completed_tasks || 0);
    return {
      project_id: r.project_id,
      project_name: r.project_name,
      user_id: r.user_id,
      user_name: r.user_name,
      assigned_tasks: assigned,
      completed_tasks: completed,
      completion_percent: assigned === 0 ? 0 : Math.round((completed / assigned) * 100)
    };
  });
}

module.exports = {
  projectProgress,
  taskCompletionByUser,
  taskCompletionRatesByProjectAndUser,
  torStatusOverview,
  milestoneSummary
};
