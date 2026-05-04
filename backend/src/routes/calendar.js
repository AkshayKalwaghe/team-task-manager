const express = require('express');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/calendar?year=2026&month=5
// Returns all tasks with due dates in the given month for the user's projects
router.get('/', auth, async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const month = parseInt(req.query.month) || new Date().getMonth() + 1;

  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = new Date(year, month, 0); // last day of month
  const endStr = `${year}-${String(month).padStart(2, '0')}-${end.getDate()}`;

  try {
    const projectIds = await pool.query(
      'SELECT project_id FROM project_members WHERE user_id=$1',
      [req.user.id]
    );
    const ids = projectIds.rows.map(r => r.project_id);
    if (!ids.length) return res.json([]);

    const r = await pool.query(
      `SELECT t.id, t.title, t.status, t.priority, t.due_date,
         p.name as project_name, p.color as project_color, p.id as project_id,
         u.name as assignee_name
       FROM tasks t
       JOIN projects p ON p.id=t.project_id
       LEFT JOIN users u ON u.id=t.assigned_to
       WHERE t.project_id=ANY($1)
         AND t.due_date BETWEEN $2 AND $3
         AND t.parent_task_id IS NULL
       ORDER BY t.due_date, t.priority DESC`,
      [ids, start, endStr]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
