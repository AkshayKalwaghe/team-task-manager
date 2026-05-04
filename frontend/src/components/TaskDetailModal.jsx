import { useState, useEffect } from 'react';
import {
  getComments, addComment, deleteComment,
  getSubtasks, addSubtask, updateSubtask,
  getTimeLogs, logTime, deleteTimeLog,
  updateTask, watchTask, unwatchTask,
} from '../api';
import { useAuth } from '../context/AuthContext';

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };
const STATUS_OPTIONS = ['todo', 'in_progress', 'done'];
const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

function fmtMinutes(m) {
  if (!m) return '0m';
  const h = Math.floor(m / 60), mins = m % 60;
  return h > 0 ? `${h}h ${mins > 0 ? mins + 'm' : ''}` : `${mins}m`;
}

export default function TaskDetailModal({ task, members, isAdmin, onClose, onUpdate }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('detail');
  const [comments, setComments] = useState([]);
  const [subtasks, setSubtasks] = useState([]);
  const [timeLogs, setTimeLogs] = useState({ logs: [], totalMinutes: 0 });
  const [newComment, setNewComment] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [timeForm, setTimeForm] = useState({ minutes: '', description: '' });
  const [status, setStatus] = useState(task.status);
  const [saving, setSaving] = useState(false);

  const canEdit = isAdmin || task.assigned_to === user.id;

  useEffect(() => {
    if (activeTab === 'comments') getComments(task.id).then(r => setComments(r.data));
    if (activeTab === 'subtasks') getSubtasks(task.id).then(r => setSubtasks(r.data));
    if (activeTab === 'time') getTimeLogs(task.id).then(r => setTimeLogs(r.data));
  }, [activeTab, task.id]);

  const handleStatusChange = async (s) => {
    setStatus(s);
    await updateTask(task.id, { status: s });
    onUpdate?.();
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;
    const r = await addComment(task.id, { content: newComment.trim() });
    setComments(c => [...c, r.data]);
    setNewComment('');
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;
    const r = await addSubtask(task.id, { title: newSubtask.trim() });
    setSubtasks(s => [...s, r.data]);
    setNewSubtask('');
  };

  const handleToggleSubtask = async (st) => {
    const newStatus = st.status === 'done' ? 'todo' : 'done';
    await updateSubtask(task.id, st.id, { status: newStatus });
    setSubtasks(s => s.map(x => x.id === st.id ? { ...x, status: newStatus } : x));
  };

  const handleLogTime = async () => {
    if (!timeForm.minutes || timeForm.minutes < 1) return;
    const r = await logTime(task.id, { minutes: parseInt(timeForm.minutes), description: timeForm.description });
    setTimeLogs(tl => ({ logs: [r.data, ...tl.logs], totalMinutes: tl.totalMinutes + parseInt(timeForm.minutes) }));
    setTimeForm({ minutes: '', description: '' });
  };

  const handleDeleteTimeLog = async (lid, mins) => {
    await deleteTimeLog(task.id, lid);
    setTimeLogs(tl => ({ logs: tl.logs.filter(l => l.id !== lid), totalMinutes: tl.totalMinutes - mins }));
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && status !== 'done';
  const completedSubs = subtasks.filter(s => s.status === 'done').length;
  const pct = subtasks.length > 0 ? Math.round((completedSubs / subtasks.length) * 100) : 0;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: 16, width: '100%', maxWidth: 700, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '18px 24px 14px', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 4, height: 16, background: PRIORITY_COLORS[task.priority], borderRadius: 2 }} />
                <h2 style={{ fontSize: 17, fontWeight: 700 }}>{task.title}</h2>
              </div>
              {task.description && <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>{task.description}</p>}
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 22, lineHeight: 1 }}>×</button>
          </div>
          {/* Meta row */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
            <select value={status} onChange={e => canEdit && handleStatusChange(e.target.value)} disabled={!canEdit}
              style={{ padding: '4px 10px', borderRadius: 20, border: '1.5px solid #e2e8f0', fontSize: 12, cursor: canEdit ? 'pointer' : 'default', fontWeight: 600 }}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            <span style={{ padding: '4px 10px', borderRadius: 20, background: task.priority === 'high' ? '#fef2f2' : task.priority === 'medium' ? '#fffbeb' : '#f0fdf4', color: PRIORITY_COLORS[task.priority], fontSize: 12, fontWeight: 600 }}>{task.priority}</span>
            {task.assignee_name && <span style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>👤 {task.assignee_name}</span>}
            {task.due_date && <span style={{ fontSize: 12, color: isOverdue ? '#ef4444' : '#64748b', fontWeight: isOverdue ? 600 : 400 }}>{isOverdue ? '⚠️' : '📅'} {new Date(task.due_date).toLocaleDateString()}</span>}
            {task.estimated_hours && <span style={{ fontSize: 12, color: '#64748b' }}>⏱ Est. {task.estimated_hours}h</span>}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
          {[['detail','Details'],['subtasks',`Sub-tasks${subtasks.length ? ` (${subtasks.length})` : ''}`],['comments',`Comments${comments.length ? ` (${comments.length})` : ''}`],['time','Time']].map(([k,l]) => (
            <button key={k} onClick={() => setActiveTab(k)} style={{
              padding: '10px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13,
              color: activeTab === k ? '#6366f1' : '#64748b', fontWeight: activeTab === k ? 600 : 400,
              borderBottom: `2px solid ${activeTab === k ? '#6366f1' : 'transparent'}`, marginBottom: -1,
            }}>{l}</button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>

          {activeTab === 'detail' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Project</div><div style={{ fontSize: 13, fontWeight: 500 }}>{task.project_name || '—'}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Created by</div><div style={{ fontSize: 13 }}>{task.creator_name}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Assigned to</div><div style={{ fontSize: 13 }}>{task.assignee_name || 'Unassigned'}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Due date</div><div style={{ fontSize: 13, color: isOverdue ? '#ef4444' : 'inherit' }}>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Priority</div><div style={{ fontSize: 13 }}>{task.priority}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Estimated</div><div style={{ fontSize: 13 }}>{task.estimated_hours ? `${task.estimated_hours}h` : '—'}</div></div>
              </div>
              {isOverdue && <div style={{ marginTop: 16, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, color: '#dc2626' }}>⚠️ This task is overdue. Please update its status or due date.</div>}
            </div>
          )}

          {activeTab === 'subtasks' && (
            <div>
              {subtasks.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                    <span>{completedSubs}/{subtasks.length} completed</span>
                    <span style={{ fontWeight: 600 }}>{pct}%</span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: '#22c55e', borderRadius: 99, transition: 'width .3s' }} />
                  </div>
                </div>
              )}
              {subtasks.map(st => (
                <div key={st.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <button onClick={() => handleToggleSubtask(st)} style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${st.status === 'done' ? '#22c55e' : '#e2e8f0'}`, background: st.status === 'done' ? '#22c55e' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'white', fontSize: 10 }}>
                    {st.status === 'done' ? '✓' : ''}
                  </button>
                  <span style={{ flex: 1, fontSize: 13, textDecoration: st.status === 'done' ? 'line-through' : 'none', color: st.status === 'done' ? '#94a3b8' : '#1e293b' }}>{st.title}</span>
                </div>
              ))}
              {canEdit && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <input value={newSubtask} onChange={e => setNewSubtask(e.target.value)} placeholder="Add sub-task..." onKeyDown={e => e.key === 'Enter' && handleAddSubtask()} style={{ flex: 1, padding: '7px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
                  <button onClick={handleAddSubtask} style={{ padding: '7px 14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Add</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div>
              {comments.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 16 }}>No comments yet. Start the conversation!</p>}
              {comments.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{c.user_name.charAt(0)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{c.user_name}</span>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{new Date(c.created_at).toLocaleString()}</span>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '0 8px 8px 8px', fontSize: 13, lineHeight: 1.5, border: '1px solid #e2e8f0' }}>{c.content}</div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{user.name.charAt(0)}</div>
                <div style={{ flex: 1, display: 'flex', gap: 8 }}>
                  <input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Write a comment..." onKeyDown={e => e.key === 'Enter' && handleComment()} style={{ flex: 1, padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
                  <button onClick={handleComment} style={{ padding: '8px 14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Post</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'time' && (
            <div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginBottom: 16, display: 'flex', gap: 24 }}>
                <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Total logged</div><div style={{ fontSize: 22, fontWeight: 700 }}>{fmtMinutes(timeLogs.totalMinutes)}</div></div>
                {task.estimated_hours && <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Estimated</div><div style={{ fontSize: 22, fontWeight: 700 }}>{task.estimated_hours}h</div></div>}
                {task.estimated_hours && <div><div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Remaining</div><div style={{ fontSize: 22, fontWeight: 700, color: timeLogs.totalMinutes/60 > task.estimated_hours ? '#ef4444' : '#22c55e' }}>{fmtMinutes(Math.max(0, task.estimated_hours*60 - timeLogs.totalMinutes))}</div></div>}
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <input type="number" value={timeForm.minutes} onChange={e => setTimeForm(f => ({ ...f, minutes: e.target.value }))} placeholder="Minutes" style={{ width: 100, padding: '7px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
                <input value={timeForm.description} onChange={e => setTimeForm(f => ({ ...f, description: e.target.value }))} placeholder="What did you work on?" style={{ flex: 1, padding: '7px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
                <button onClick={handleLogTime} style={{ padding: '7px 14px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Log</button>
              </div>
              {timeLogs.logs.map(l => (
                <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ width: 50, height: 50, borderRadius: 8, background: '#eff0fe', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#6366f1' }}>{fmtMinutes(l.minutes)}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{l.description || 'No description'}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>by {l.user_name} · {new Date(l.logged_at).toLocaleDateString()}</div>
                  </div>
                  {l.user_id === user.id && <button onClick={() => handleDeleteTimeLog(l.id, l.minutes)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 16 }}>×</button>}
                </div>
              ))}
              {timeLogs.logs.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13 }}>No time logged yet.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
