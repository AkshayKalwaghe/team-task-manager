const express = require('express');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard - get dashboard stats for current user
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Projects the user is in
    const projectsResult = await pool.query(
      `SELECT p.id, p.name, pm.role
       FROM projects p
       JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = $1`,
      [userId]
    );
    const projectIds = projectsResult.rows.map(p => p.id);

    if (projectIds.length === 0) {
      return res.json({
        totalTasks: 0,
        tasksByStatus: { todo: 0, in_progress: 0, done: 0 },
        overdueTasks: 0,
        tasksByUser: [],
        recentTasks: [],
        projects: [],
      });
    }

    // Total tasks in user's projects
    const totalResult = await pool.query(
      `SELECT COUNT(*) as count FROM tasks WHERE project_id = ANY($1)`,
      [projectIds]
    );

    // Tasks by status
    const statusResult = await pool.query(
      `SELECT status, COUNT(*) as count FROM tasks WHERE project_id = ANY($1) GROUP BY status`,
      [projectIds]
    );

    // Overdue tasks
    const overdueResult = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE project_id = ANY($1) AND due_date < CURRENT_DATE AND status != 'done'`,
      [projectIds]
    );

    // Tasks per user
    const perUserResult = await pool.query(
      `SELECT u.name, COUNT(t.id) as task_count,
        SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as done_count
       FROM tasks t
       JOIN users u ON u.id = t.assigned_to
       WHERE t.project_id = ANY($1) AND t.assigned_to IS NOT NULL
       GROUP BY u.id, u.name
       ORDER BY task_count DESC LIMIT 10`,
      [projectIds]
    );

    // Recent tasks
    const recentResult = await pool.query(
      `SELECT t.*, p.name as project_name, u.name as assignee_name
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.project_id = ANY($1)
       ORDER BY t.created_at DESC LIMIT 8`,
      [projectIds]
    );

    // Build status map
    const tasksByStatus = { todo: 0, in_progress: 0, done: 0 };
    statusResult.rows.forEach(r => {
      tasksByStatus[r.status] = parseInt(r.count);
    });

    res.json({
      totalTasks: parseInt(totalResult.rows[0].count),
      tasksByStatus,
      overdueTasks: parseInt(overdueResult.rows[0].count),
      tasksByUser: perUserResult.rows,
      recentTasks: recentResult.rows,
      projects: projectsResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
