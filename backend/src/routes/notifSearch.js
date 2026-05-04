const express = require('express');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const notifRouter = express.Router();
const searchRouter = express.Router();

/* ─── NOTIFICATIONS ─── */
notifRouter.get('/', auth, async (req, res) => {
  const r = await pool.query(
    'SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30',
    [req.user.id]
  );
  const unread = await pool.query(
    'SELECT COUNT(*) as count FROM notifications WHERE user_id=$1 AND read=FALSE',
    [req.user.id]
  );
  res.json({ notifications: r.rows, unreadCount: parseInt(unread.rows[0].count) });
});

notifRouter.put('/:id/read', auth, async (req, res) => {
  await pool.query(
    'UPDATE notifications SET read=TRUE WHERE id=$1 AND user_id=$2',
    [req.params.id, req.user.id]
  );
  res.json({ message: 'Marked as read' });
});

notifRouter.put('/read-all', auth, async (req, res) => {
  await pool.query('UPDATE notifications SET read=TRUE WHERE user_id=$1', [req.user.id]);
  res.json({ message: 'All read' });
});

notifRouter.delete('/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM notifications WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ message: 'Deleted' });
});

/* ─── GLOBAL SEARCH ─── */
searchRouter.get('/', auth, async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ tasks: [], projects: [] });

  const projectIds = await pool.query(
    'SELECT project_id FROM project_members WHERE user_id=$1',
    [req.user.id]
  );
  const ids = projectIds.rows.map(r => r.project_id);
  if (!ids.length) return res.json({ tasks: [], projects: [] });

  const searchTerm = `%${q}%`;

  const tasks = await pool.query(
    `SELECT t.id, t.title, t.status, t.priority, t.due_date, p.name as project_name, t.project_id
     FROM tasks t JOIN projects p ON p.id=t.project_id
     WHERE t.project_id=ANY($1)
       AND (LOWER(t.title) LIKE LOWER($2) OR LOWER(t.description) LIKE LOWER($2))
       AND t.parent_task_id IS NULL
     LIMIT 10`,
    [ids, searchTerm]
  );

  const projects = await pool.query(
    `SELECT p.id, p.name, p.description, pm.role
     FROM projects p JOIN project_members pm ON pm.project_id=p.id AND pm.user_id=$1
     WHERE LOWER(p.name) LIKE LOWER($2) OR LOWER(p.description) LIKE LOWER($2) LIMIT 5`,
    [req.user.id, searchTerm]
  );

  res.json({ tasks: tasks.rows, projects: projects.rows });
});

module.exports = { notifRouter, searchRouter };
