const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

const getRole = async (projectId, userId) => {
  const r = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [projectId, userId]
  );
  return r.rows[0]?.role || null;
};

// GET /api/tasks - get all tasks assigned to me across all projects
router.get('/my', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, p.name as project_name, u.name as assignee_name
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.assigned_to = $1
       ORDER BY t.due_date ASC NULLS LAST`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/tasks/project/:projectId - get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  const role = await getRole(req.params.projectId, req.user.id);
  if (!role) return res.status(403).json({ message: 'Access denied' });

  try {
    const result = await pool.query(
      `SELECT t.*, u.name as assignee_name, c.name as creator_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       LEFT JOIN users c ON c.id = t.created_by
       WHERE t.project_id = $1
       ORDER BY
         CASE t.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
         t.due_date ASC NULLS LAST`,
      [req.params.projectId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/tasks - create a task (admin only)
router.post(
  '/',
  auth,
  [
    body('project_id').notEmpty().withMessage('Project ID is required'),
    body('title').trim().notEmpty().withMessage('Title is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { project_id, title, description, due_date, priority, assigned_to } = req.body;
    const role = await getRole(project_id, req.user.id);
    if (role !== 'admin') return res.status(403).json({ message: 'Admin only can create tasks' });

    try {
      const result = await pool.query(
        `INSERT INTO tasks (project_id, title, description, due_date, priority, assigned_to, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [project_id, title, description || '', due_date || null, priority || 'medium', assigned_to || null, req.user.id]
      );

      const task = result.rows[0];
      // Fetch with joined data
      const full = await pool.query(
        `SELECT t.*, u.name as assignee_name, c.name as creator_name
         FROM tasks t
         LEFT JOIN users u ON u.id = t.assigned_to
         LEFT JOIN users c ON c.id = t.created_by
         WHERE t.id = $1`,
        [task.id]
      );
      res.status(201).json(full.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// PUT /api/tasks/:id - update a task
router.put('/:id', auth, async (req, res) => {
  try {
    const taskResult = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.id]);
    if (taskResult.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    const task = taskResult.rows[0];
    const role = await getRole(task.project_id, req.user.id);
    if (!role) return res.status(403).json({ message: 'Access denied' });

    // Members can only update status of tasks assigned to them
    if (role === 'member') {
      if (task.assigned_to !== req.user.id) {
        return res.status(403).json({ message: 'You can only update your own tasks' });
      }
      // Members can only change status
      const { status } = req.body;
      if (!['todo', 'in_progress', 'done'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      const updated = await pool.query(
        'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
        [status, req.params.id]
      );
      return res.json(updated.rows[0]);
    }

    // Admin can update everything
    const { title, description, due_date, priority, status, assigned_to } = req.body;
    const updated = await pool.query(
      `UPDATE tasks SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        due_date = $3,
        priority = COALESCE($4, priority),
        status = COALESCE($5, status),
        assigned_to = $6
       WHERE id = $7 RETURNING *`,
      [title, description, due_date || null, priority, status, assigned_to || null, req.params.id]
    );

    const full = await pool.query(
      `SELECT t.*, u.name as assignee_name, c.name as creator_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       LEFT JOIN users c ON c.id = t.created_by
       WHERE t.id = $1`,
      [req.params.id]
    );
    res.json(full.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/tasks/:id - delete a task (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const taskResult = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.id]);
    if (taskResult.rows.length === 0) return res.status(404).json({ message: 'Task not found' });

    const task = taskResult.rows[0];
    const role = await getRole(task.project_id, req.user.id);
    if (role !== 'admin') return res.status(403).json({ message: 'Admin only' });

    await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
