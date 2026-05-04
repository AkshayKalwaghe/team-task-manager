const express = require('express');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/project/:id  — full project analytics
router.get('/project/:id', auth, async (req, res) => {
  const m = await pool.query(
    'SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',
    [req.params.id, req.user.id]
  );
  if (!m.rows[0]) return res.status(403).json({ message: 'Access denied' });

  try {
    // Task status counts
    const statusCounts = await pool.query(
      `SELECT status, COUNT(*) as count FROM tasks
       WHERE project_id=$1 AND parent_task_id IS NULL GROUP BY status`,
      [req.params.id]
    );

    // Priority breakdown
    const priorityCounts = await pool.query(
      `SELECT priority, COUNT(*) as count FROM tasks
       WHERE project_id=$1 AND parent_task_id IS NULL GROUP BY priority`,
      [req.params.id]
    );

    // Tasks completed per day (last 14 days) — velocity
    const velocity = await pool.query(
      `SELECT DATE(updated_at) as day, COUNT(*) as completed
       FROM tasks WHERE project_id=$1 AND status='done'
         AND updated_at >= NOW() - INTERVAL '14 days'
       GROUP BY DATE(updated_at) ORDER BY day`,
      [req.params.id]
    );

    // Time logged per user
    const timePerUser = await pool.query(
      `SELECT u.name, SUM(tl.minutes) as total_minutes
       FROM time_logs tl
       JOIN tasks t ON t.id=tl.task_id
       JOIN users u ON u.id=tl.user_id
       WHERE t.project_id=$1
       GROUP BY u.id, u.name ORDER BY total_minutes DESC`,
      [req.params.id]
    );

    // Overdue count
    const overdue = await pool.query(
      `SELECT COUNT(*) as count FROM tasks
       WHERE project_id=$1 AND due_date < CURRENT_DATE AND status != 'done'`,
      [req.params.id]
    );

    // Average completion time in days
    const avgTime = await pool.query(
      `SELECT AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/86400)::NUMERIC(5,1) as avg_days
       FROM tasks WHERE project_id=$1 AND status='done' AND parent_task_id IS NULL`,
      [req.params.id]
    );

    // Task creation per week (last 6 weeks)
    const creationTrend = await pool.query(
      `SELECT DATE_TRUNC('week', created_at) as week, COUNT(*) as count
       FROM tasks WHERE project_id=$1 AND parent_task_id IS NULL
         AND created_at >= NOW() - INTERVAL '6 weeks'
       GROUP BY week ORDER BY week`,
      [req.params.id]
    );

    // Member contribution (tasks completed)
    const memberContrib = await pool.query(
      `SELECT u.name, u.id,
         COUNT(t.id) as total,
         SUM(CASE WHEN t.status='done' THEN 1 ELSE 0 END) as done,
         SUM(CASE WHEN t.status='in_progress' THEN 1 ELSE 0 END) as in_progress,
         COALESCE(SUM(tl.minutes),0) as logged_minutes
       FROM project_members pm
       JOIN users u ON u.id=pm.user_id
       LEFT JOIN tasks t ON t.assigned_to=u.id AND t.project_id=$1
       LEFT JOIN time_logs tl ON tl.user_id=u.id AND tl.task_id=t.id
       WHERE pm.project_id=$1
       GROUP BY u.id, u.name ORDER BY done DESC`,
      [req.params.id]
    );

    res.json({
      statusCounts: statusCounts.rows,
      priorityCounts: priorityCounts.rows,
      velocity: velocity.rows,
      timePerUser: timePerUser.rows,
      overdue: parseInt(overdue.rows[0].count),
      avgCompletionDays: parseFloat(avgTime.rows[0].avg_days) || 0,
      creationTrend: creationTrend.rows,
      memberContrib: memberContrib.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/analytics/global  — cross-project overview for user
router.get('/global', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const projectIds = await pool.query(
      'SELECT project_id FROM project_members WHERE user_id=$1',
      [userId]
    );
    const ids = projectIds.rows.map(r => r.project_id);
    if (!ids.length) return res.json({ weekly: [], projectHealth: [] });

    // Tasks completed last 7 days
    const weekly = await pool.query(
      `SELECT DATE(updated_at) as day, COUNT(*) as count
       FROM tasks WHERE project_id=ANY($1) AND status='done'
         AND updated_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(updated_at) ORDER BY day`,
      [ids]
    );

    // Project health scores
    const health = await pool.query(
      `SELECT p.id, p.name, p.color,
         COUNT(t.id) as total,
         SUM(CASE WHEN t.status='done' THEN 1 ELSE 0 END) as done,
         SUM(CASE WHEN t.due_date < CURRENT_DATE AND t.status!='done' THEN 1 ELSE 0 END) as overdue
       FROM projects p
       JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=$1
       LEFT JOIN tasks t ON t.project_id=p.id AND t.parent_task_id IS NULL
       GROUP BY p.id, p.name, p.color`,
      [userId]
    );

    res.json({ weekly: weekly.rows, projectHealth: health.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
