const express = require('express');
const { pool } = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

const getMembership = async (taskId, userId) => {
  const t = await pool.query('SELECT project_id FROM tasks WHERE id=$1', [taskId]);
  if (!t.rows[0]) return null;
  const m = await pool.query(
    'SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',
    [t.rows[0].project_id, userId]
  );
  return m.rows[0] ? { role: m.rows[0].role, projectId: t.rows[0].project_id } : null;
};

/* ─── COMMENTS ─── */
router.get('/:id/comments', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const r = await pool.query(
    `SELECT c.*, u.name as user_name FROM task_comments c
     JOIN users u ON u.id=c.user_id WHERE c.task_id=$1 ORDER BY c.created_at ASC`,
    [req.params.id]
  );
  res.json(r.rows);
});

router.post('/:id/comments', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const { content } = req.body;
  if (!content?.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });
  const r = await pool.query(
    `INSERT INTO task_comments (task_id,user_id,content) VALUES($1,$2,$3)
     RETURNING *, (SELECT name FROM users WHERE id=$2) as user_name`,
    [req.params.id, req.user.id, content.trim()]
  );
  // notify task assignee
  const task = await pool.query('SELECT assigned_to, title FROM tasks WHERE id=$1', [req.params.id]);
  if (task.rows[0]?.assigned_to && task.rows[0].assigned_to !== req.user.id) {
    await pool.query(
      `INSERT INTO notifications (user_id,type,message,link) VALUES($1,'comment',$2,$3)`,
      [task.rows[0].assigned_to, `${req.user.name} commented on "${task.rows[0].title}"`, `/tasks/${req.params.id}`]
    );
  }
  res.status(201).json(r.rows[0]);
});

router.put('/:id/comments/:cid', auth, async (req, res) => {
  const c = await pool.query('SELECT * FROM task_comments WHERE id=$1', [req.params.cid]);
  if (!c.rows[0] || c.rows[0].user_id !== req.user.id) return res.status(403).json({ message: 'Not your comment' });
  const { content } = req.body;
  const r = await pool.query(
    'UPDATE task_comments SET content=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
    [content, req.params.cid]
  );
  res.json(r.rows[0]);
});

router.delete('/:id/comments/:cid', auth, async (req, res) => {
  const c = await pool.query('SELECT * FROM task_comments WHERE id=$1', [req.params.cid]);
  if (!c.rows[0]) return res.status(404).json({ message: 'Not found' });
  const m = await getMembership(req.params.id, req.user.id);
  if (c.rows[0].user_id !== req.user.id && m?.role !== 'admin')
    return res.status(403).json({ message: 'Access denied' });
  await pool.query('DELETE FROM task_comments WHERE id=$1', [req.params.cid]);
  res.json({ message: 'Deleted' });
});

/* ─── SUB-TASKS ─── */
router.get('/:id/subtasks', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const r = await pool.query(
    `SELECT t.*, u.name as assignee_name FROM tasks t
     LEFT JOIN users u ON u.id=t.assigned_to
     WHERE t.parent_task_id=$1 ORDER BY t.position, t.created_at`,
    [req.params.id]
  );
  res.json(r.rows);
});

router.post('/:id/subtasks', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const parent = await pool.query('SELECT * FROM tasks WHERE id=$1', [req.params.id]);
  if (!parent.rows[0]) return res.status(404).json({ message: 'Parent task not found' });
  const { title, assigned_to, due_date } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: 'Title required' });
  const r = await pool.query(
    `INSERT INTO tasks (project_id,title,parent_task_id,assigned_to,due_date,created_by,status)
     VALUES($1,$2,$3,$4,$5,$6,'todo') RETURNING *`,
    [parent.rows[0].project_id, title.trim(), req.params.id, assigned_to || null, due_date || null, req.user.id]
  );
  res.status(201).json(r.rows[0]);
});

router.put('/:id/subtasks/:sid', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const { title, status, assigned_to } = req.body;
  const r = await pool.query(
    'UPDATE tasks SET title=COALESCE($1,title), status=COALESCE($2,status), assigned_to=$3 WHERE id=$4 RETURNING *',
    [title, status, assigned_to || null, req.params.sid]
  );
  res.json(r.rows[0]);
});

router.delete('/:id/subtasks/:sid', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m || m.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  await pool.query('DELETE FROM tasks WHERE id=$1 AND parent_task_id=$2', [req.params.sid, req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ─── TIME TRACKING ─── */
router.get('/:id/time', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const r = await pool.query(
    `SELECT tl.*, u.name as user_name FROM time_logs tl
     JOIN users u ON u.id=tl.user_id WHERE tl.task_id=$1 ORDER BY tl.logged_at DESC`,
    [req.params.id]
  );
  const total = await pool.query(
    'SELECT COALESCE(SUM(minutes),0) as total FROM time_logs WHERE task_id=$1',
    [req.params.id]
  );
  res.json({ logs: r.rows, totalMinutes: parseInt(total.rows[0].total) });
});

router.post('/:id/time', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  const { minutes, description, logged_at } = req.body;
  if (!minutes || minutes < 1) return res.status(400).json({ message: 'Minutes must be positive' });
  const r = await pool.query(
    `INSERT INTO time_logs (task_id,user_id,minutes,description,logged_at)
     VALUES($1,$2,$3,$4,$5) RETURNING *`,
    [req.params.id, req.user.id, minutes, description || '', logged_at || new Date()]
  );
  res.status(201).json(r.rows[0]);
});

router.delete('/:id/time/:lid', auth, async (req, res) => {
  const log = await pool.query('SELECT * FROM time_logs WHERE id=$1', [req.params.lid]);
  if (!log.rows[0]) return res.status(404).json({ message: 'Not found' });
  if (log.rows[0].user_id !== req.user.id) return res.status(403).json({ message: 'Not your log' });
  await pool.query('DELETE FROM time_logs WHERE id=$1', [req.params.lid]);
  res.json({ message: 'Deleted' });
});

/* ─── LABELS ─── */
router.get('/labels/:projectId', auth, async (req, res) => {
  const m = await pool.query(
    'SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',
    [req.params.projectId, req.user.id]
  );
  if (!m.rows[0]) return res.status(403).json({ message: 'Access denied' });
  const r = await pool.query('SELECT * FROM labels WHERE project_id=$1 ORDER BY name', [req.params.projectId]);
  res.json(r.rows);
});

router.post('/labels/:projectId', auth, async (req, res) => {
  const m = await pool.query(
    'SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',
    [req.params.projectId, req.user.id]
  );
  if (m.rows[0]?.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  const { name, color } = req.body;
  const r = await pool.query(
    'INSERT INTO labels (project_id,name,color) VALUES($1,$2,$3) RETURNING *',
    [req.params.projectId, name, color || '#6366f1']
  );
  res.status(201).json(r.rows[0]);
});

router.post('/:id/labels', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m || m.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  const { label_id } = req.body;
  await pool.query(
    'INSERT INTO task_labels (task_id,label_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
    [req.params.id, label_id]
  );
  res.json({ message: 'Label added' });
});

router.delete('/:id/labels/:lid', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m || m.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  await pool.query('DELETE FROM task_labels WHERE task_id=$1 AND label_id=$2', [req.params.id, req.params.lid]);
  res.json({ message: 'Label removed' });
});

/* ─── WATCHERS ─── */
router.post('/:id/watch', auth, async (req, res) => {
  const m = await getMembership(req.params.id, req.user.id);
  if (!m) return res.status(403).json({ message: 'Access denied' });
  await pool.query(
    'INSERT INTO task_watchers (task_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
    [req.params.id, req.user.id]
  );
  res.json({ watching: true });
});

router.delete('/:id/watch', auth, async (req, res) => {
  await pool.query('DELETE FROM task_watchers WHERE task_id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ watching: false });
});

module.exports = router;
