const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

// Helper: check if user is admin of project
const getRole = async (projectId, userId) => {
  const r = await pool.query(
    'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
    [projectId, userId]
  );
  return r.rows[0]?.role || null;
};

// GET /api/projects - list all projects the user is a member of
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, pm.role, u.name as creator_name,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count,
        (SELECT COUNT(*) FROM project_members pm2 WHERE pm2.project_id = p.id) as member_count
       FROM projects p
       JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = $1
       JOIN users u ON u.id = p.created_by
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/projects - create a project
router.post(
  '/',
  auth,
  [body('name').trim().notEmpty().withMessage('Project name is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, description } = req.body;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const proj = await client.query(
        'INSERT INTO projects (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
        [name, description || '', req.user.id]
      );
      const project = proj.rows[0];
      await client.query(
        'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
        [project.id, req.user.id, 'admin']
      );
      await client.query('COMMIT');
      res.status(201).json({ ...project, role: 'admin' });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    } finally {
      client.release();
    }
  }
);

// GET /api/projects/:id - get project details with members and tasks
router.get('/:id', auth, async (req, res) => {
  try {
    const role = await getRole(req.params.id, req.user.id);
    if (!role) return res.status(403).json({ message: 'Access denied' });

    const project = await pool.query(
      `SELECT p.*, u.name as creator_name FROM projects p
       JOIN users u ON u.id = p.created_by WHERE p.id = $1`,
      [req.params.id]
    );
    if (project.rows.length === 0) return res.status(404).json({ message: 'Project not found' });

    const members = await pool.query(
      `SELECT u.id, u.name, u.email, pm.role, pm.joined_at
       FROM project_members pm JOIN users u ON u.id = pm.user_id
       WHERE pm.project_id = $1 ORDER BY pm.role DESC, u.name`,
      [req.params.id]
    );

    const tasks = await pool.query(
      `SELECT t.*, u.name as assignee_name, c.name as creator_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       LEFT JOIN users c ON c.id = t.created_by
       WHERE t.project_id = $1 ORDER BY t.created_at DESC`,
      [req.params.id]
    );

    res.json({ ...project.rows[0], role, members: members.rows, tasks: tasks.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/projects/:id - update project (admin only)
router.put('/:id', auth, async (req, res) => {
  const role = await getRole(req.params.id, req.user.id);
  if (role !== 'admin') return res.status(403).json({ message: 'Admin only' });

  const { name, description } = req.body;
  try {
    const result = await pool.query(
      'UPDATE projects SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/projects/:id - delete project (admin only)
router.delete('/:id', auth, async (req, res) => {
  const role = await getRole(req.params.id, req.user.id);
  if (role !== 'admin') return res.status(403).json({ message: 'Admin only' });

  try {
    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/projects/:id/members - add member (admin only)
router.post('/:id/members', auth, async (req, res) => {
  const role = await getRole(req.params.id, req.user.id);
  if (role !== 'admin') return res.status(403).json({ message: 'Admin only' });

  const { email, memberRole } = req.body;
  try {
    const user = await pool.query('SELECT id, name, email FROM users WHERE email = $1', [email]);
    if (user.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const u = user.rows[0];
    await pool.query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3) ON CONFLICT (project_id, user_id) DO UPDATE SET role = $3',
      [req.params.id, u.id, memberRole || 'member']
    );
    res.json({ message: 'Member added', user: u });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/projects/:id/members/:userId - remove member (admin only)
router.delete('/:id/members/:userId', auth, async (req, res) => {
  const role = await getRole(req.params.id, req.user.id);
  if (role !== 'admin') return res.status(403).json({ message: 'Admin only' });

  if (parseInt(req.params.userId) === req.user.id) {
    return res.status(400).json({ message: 'Cannot remove yourself' });
  }

  try {
    await pool.query(
      'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2',
      [req.params.id, req.params.userId]
    );
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
