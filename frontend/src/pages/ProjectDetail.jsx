// TopBar used inline below
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProject, addMember, removeMember, createTask, updateTask, deleteTask, deleteProject } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const STATUS_OPTIONS = ['todo', 'in_progress', 'done'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high'];

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');
  const [taskModal, setTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [memberModal, setMemberModal] = useState(false);
  const [taskFilter, setTaskFilter] = useState('all');
  const [error, setError] = useState('');

  const fetchProject = async () => {
    try {
      const r = await getProject(id);
      setProject(r.data);
    } catch {
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProject(); }, [id]);

  if (loading) return <div className="loading">⏳</div>;
  if (!project) return null;

  const isAdmin = project.role === 'admin';
  const filteredTasks = taskFilter === 'all'
    ? project.tasks
    : project.tasks.filter(t => t.status === taskFilter);

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '16px' }}>
        <div>
          <button onClick={() => navigate('/projects')} style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: 500, cursor: 'pointer', fontSize: '13px', marginBottom: '6px', padding: 0 }}>
            ← Back to Projects
          </button>
          <h1 className="page-title">{project.name}</h1>
          {project.description && <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>{project.description}</p>}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className={`badge badge-${project.role}`}>{project.role}</span>
          {isAdmin && (
            <button className="btn btn-danger btn-sm" onClick={async () => {
              if (!confirm('Delete this project? This cannot be undone.')) return;
              await deleteProject(id);
              navigate('/projects');
            }}>
              🗑 Delete Project
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {STATUS_OPTIONS.map(s => (
          <div key={s} className="card" style={{ padding: '12px 20px', cursor: 'pointer', border: taskFilter === s ? '2px solid #6366f1' : undefined }}
            onClick={() => setTaskFilter(taskFilter === s ? 'all' : s)}>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{STATUS_LABELS[s]}</div>
            <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '2px' }}>
              {project.tasks.filter(t => t.status === s).length}
            </div>
          </div>
        ))}
        <div className="card" style={{ padding: '12px 20px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total</div>
          <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '2px' }}>{project.tasks.length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '0' }}>
        {['tasks', 'members'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === tab ? '2px solid #6366f1' : '2px solid transparent', color: activeTab === tab ? '#6366f1' : '#64748b', fontWeight: activeTab === tab ? 600 : 400, cursor: 'pointer', fontSize: '14px', marginBottom: '-1px' }}>
            {tab === 'tasks' ? `📋 Tasks (${project.tasks.length})` : `👥 Members (${project.members.length})`}
          </button>
        ))}
      </div>

      {activeTab === 'tasks' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className={`btn btn-sm ${taskFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTaskFilter('all')}>All</button>
              {STATUS_OPTIONS.map(s => (
                <button key={s} className={`btn btn-sm ${taskFilter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTaskFilter(taskFilter === s ? 'all' : s)}>
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            {isAdmin && <button className="btn btn-primary" onClick={() => { setEditTask(null); setTaskModal(true); }}>+ Add Task</button>}
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state card card-body">
              <div className="empty-icon">📭</div>
              <p>{isAdmin ? 'No tasks yet. Add your first task!' : 'No tasks in this category.'}</p>
              {isAdmin && <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={() => setTaskModal(true)}>+ Add Task</button>}
            </div>
          ) : (
            <div>
              {filteredTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isAdmin={isAdmin}
                  currentUserId={user.id}
                  onEdit={() => { setEditTask(task); setTaskModal(true); }}
                  onStatusChange={async (status) => {
                    await updateTask(task.id, { status });
                    fetchProject();
                  }}
                  onDelete={async () => {
                    if (!confirm('Delete this task?')) return;
                    await deleteTask(task.id);
                    fetchProject();
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'members' && (
        <div>
          {isAdmin && (
            <div style={{ marginBottom: '16px' }}>
              <button className="btn btn-primary" onClick={() => setMemberModal(true)}>+ Add Member</button>
            </div>
          )}
          <div className="card">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  {isAdmin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {project.members.map(m => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px', flexShrink: 0 }}>
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{m.name}</span>
                        {m.id === user.id && <span style={{ fontSize: '11px', color: '#94a3b8' }}>(you)</span>}
                      </div>
                    </td>
                    <td style={{ color: '#64748b' }}>{m.email}</td>
                    <td><span className={`badge badge-${m.role}`}>{m.role}</span></td>
                    <td style={{ color: '#64748b' }}>{new Date(m.joined_at).toLocaleDateString()}</td>
                    {isAdmin && (
                      <td>
                        {m.id !== user.id && (
                          <button className="btn btn-danger btn-sm" onClick={async () => {
                            if (!confirm(`Remove ${m.name} from project?`)) return;
                            await removeMember(id, m.id);
                            fetchProject();
                          }}>Remove</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {taskModal && (
        <TaskModal
          task={editTask}
          members={project.members}
          projectId={id}
          onClose={() => { setTaskModal(false); setEditTask(null); }}
          onSave={async (data) => {
            if (editTask) await updateTask(editTask.id, data);
            else await createTask({ ...data, project_id: id });
            setTaskModal(false);
            setEditTask(null);
            fetchProject();
          }}
        />
      )}

      {/* Member Modal */}
      {memberModal && (
        <MemberModal
          onClose={() => setMemberModal(false)}
          onAdd={async (email, role) => {
            await addMember(id, { email, memberRole: role });
            setMemberModal(false);
            fetchProject();
          }}
        />
      )}
    </div>
  );
}

function TaskCard({ task, isAdmin, currentUserId, onEdit, onStatusChange, onDelete }) {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';
  const canEdit = isAdmin || task.assigned_to === currentUserId;

  return (
    <div className="task-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div className="task-title" style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? '#94a3b8' : 'inherit' }}>
            {task.title}
          </div>
          {task.description && <p style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>{task.description}</p>}
        </div>
        {canEdit && (
          <div style={{ display: 'flex', gap: '4px', marginLeft: '12px' }}>
            <button className="btn btn-secondary btn-sm" onClick={onEdit}>✏️</button>
            {isAdmin && <button className="btn btn-danger btn-sm" onClick={onDelete}>🗑</button>}
          </div>
        )}
      </div>
      <div className="task-meta">
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        <select
          value={task.status}
          onChange={e => canEdit && onStatusChange(e.target.value)}
          disabled={!canEdit}
          style={{ width: 'auto', padding: '3px 8px', fontSize: '12px', borderRadius: '20px', cursor: canEdit ? 'pointer' : 'default' }}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        {task.assignee_name && (
          <span style={{ fontSize: '12px', color: '#64748b' }}>👤 {task.assignee_name}</span>
        )}
        {task.due_date && (
          <span style={{ fontSize: '12px', color: isOverdue ? '#ef4444' : '#64748b', fontWeight: isOverdue ? 600 : 400 }}>
            {isOverdue ? '⚠️' : '📅'} {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}

function TaskModal({ task, members, projectId, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    due_date: task?.due_date ? task.due_date.split('T')[0] : '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    assigned_to: task?.assigned_to || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    setSaving(true);
    try {
      await onSave({ ...form, assigned_to: form.assigned_to || null, due_date: form.due_date || null });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task ? 'Edit Task' : 'Create Task'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label>Title *</label>
              <input autoFocus required placeholder="Task title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} placeholder="Task description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Assign To</label>
                <select value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MemberModal({ onClose, onAdd }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await onAdd(email, role);
    } catch (err) {
      setError(err.response?.data?.message || 'User not found or already a member');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Member</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
              The user must already have a TaskFlow account.
            </p>
            <div className="form-group">
              <label>User Email *</label>
              <input autoFocus type="email" required placeholder="colleague@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={e => setRole(e.target.value)}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
