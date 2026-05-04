import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };

function TopBar({ title, subtitle, action }) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 28px', height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
      <div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: '#0a1628', letterSpacing: '-0.01em' }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1, fontWeight: 400 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const MEMBER_COLORS = ['#0a1628','#1d4ed8','#9333ea','#0369a1','#16a34a'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => { getDashboard().then(r => setData(r.data)).finally(() => setLoading(false)); }, []);

  if (loading) return (
    <div>
      <TopBar title="Dashboard" subtitle="Loading your workspace..." />
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 80, color: '#9ca3af', gap: 12 }}>
        <div style={{ width: 20, height: 20, border: '2px solid #e2e8f0', borderTopColor: '#0a1628', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
        Loading dashboard...
      </div>
    </div>
  );

  const { totalTasks = 0, tasksByStatus = {}, overdueTasks = 0, tasksByUser = [], recentTasks = [], projects = [] } = data || {};
  const total = totalTasks || 1;
  const completionRate = totalTasks ? Math.round(((tasksByStatus.done || 0) / totalTasks) * 100) : 0;
  const now = new Date();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <TopBar
        title={<>{greeting()}, <span style={{ color: '#92740f' }}>{user?.name?.split(' ')[0]}</span></>}
        subtitle={`${now.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})} · ${projects.length} active project${projects.length !== 1 ? 's' : ''}`}
        action={
          <Link to="/projects">
            <button style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 20px', background: '#0a1628', border: 'none', borderRadius: 8, color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", letterSpacing: '0.01em' }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="white" strokeWidth="1.8" strokeLinecap="round"/></svg>
              New Project
            </button>
          </Link>
        }
      />

      <div style={{ padding: '22px 28px', flex: 1, overflowY: 'auto' }}>

        {/* Page tag */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, background: '#fef3c7', color: '#92740f', fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 18 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#d97706' }} />
          Live Overview
        </div>

        {/* ── STAT CARDS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Total Tasks',  value: totalTasks,                   color: '#0a1628', dot: '#0a1628', variant: 'navy',   sub: '+3 added this week',            subC: '#16a34a' },
            { label: 'In Progress',  value: tasksByStatus.in_progress||0, color: '#92740f', dot: '#c9a227', variant: 'gold',   sub: '2 due today',                   subC: '#6b7280' },
            { label: 'Completed',    value: tasksByStatus.done||0,         color: '#166534', dot: '#16a34a', variant: 'sage',   sub: `${completionRate}% completion`, subC: '#16a34a' },
            { label: 'Overdue',      value: overdueTasks,                  color: '#991b1b', dot: '#dc2626', variant: 'danger', sub: overdueTasks > 0 ? 'Action needed' : 'All on track', subC: overdueTasks > 0 ? '#dc2626' : '#16a34a' },
          ].map((s) => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 18, position: 'relative', overflow: 'hidden', transition: 'all .2s', cursor: 'default' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(10,22,40,.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: s.dot }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
                <div style={{ width: 6, height: 6, borderRadius: 2, background: s.dot }} />
                {s.label}
              </div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, fontWeight: 700, color: s.color, lineHeight: 1, letterSpacing: '-0.03em' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 7, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: s.subC, fontWeight: 600 }}>{s.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── ROW 2: Task Distribution + Team Performance ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>

          {/* Task Distribution */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
            <div style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 700, color: '#0a1628' }}>
                  <div style={{ width: 3, height: 15, borderRadius: 2, background: '#0a1628' }} />
                  Task Distribution
                </div>
                <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>{totalTasks} total</span>
              </div>

              {/* Segmented bar */}
              <div style={{ display: 'flex', height: 6, borderRadius: 3, overflow: 'hidden', gap: 2, marginBottom: 18 }}>
                {[['#d1d5db', tasksByStatus.todo||0], ['#0a1628', tasksByStatus.in_progress||0], ['#16a34a', tasksByStatus.done||0]].map(([c,v],i) => (
                  <div key={i} style={{ flex: v || 0, background: c, minWidth: v > 0 ? 3 : 0, transition: 'flex .6s' }} />
                ))}
              </div>

              {[['todo','#9ca3af','To Do'], ['in_progress','#0a1628','In Progress'], ['done','#16a34a','Completed']].map(([s,c,l]) => (
                <div key={s} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                      <span style={{ fontWeight: 600, color: '#374151' }}>{l}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span style={{ fontWeight: 700, color: c }}>{tasksByStatus[s]||0}</span>
                      <span style={{ color: '#9ca3af' }}>{Math.round(((tasksByStatus[s]||0)/total)*100)}%</span>
                    </div>
                  </div>
                  <div style={{ height: 5, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round(((tasksByStatus[s]||0)/total)*100)}%`, background: c, borderRadius: 99, transition: 'width .7s' }} />
                  </div>
                </div>
              ))}

              <div style={{ height: 1, background: '#f3f4f6', margin: '14px 0' }} />
              <div style={{ display: 'flex', gap: 14, fontSize: 11, color: '#9ca3af' }}>
                {[['#9ca3af','To Do'],['#0a1628','In Progress'],['#16a34a','Done']].map(([c,l]) => (
                  <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: c, display: 'inline-block' }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Team Performance */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
            <div style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 700, color: '#0a1628', marginBottom: 16 }}>
                <div style={{ width: 3, height: 15, borderRadius: 2, background: '#c9a227' }} />
                Team Performance
              </div>
              {tasksByUser.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: 13 }}>No assigned tasks yet.</p>
              ) : (
                tasksByUser.map((u, i) => {
                  const pct = u.task_count > 0 ? Math.round((u.done_count / u.task_count) * 100) : 0;
                  const color = MEMBER_COLORS[i % MEMBER_COLORS.length];
                  return (
                    <div key={u.name} style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: i === 0 ? '#e8b831' : 'white', flexShrink: 0 }}>
                          {u.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                            <span style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</span>
                            <span style={{ fontSize: 11, color: '#9ca3af' }}>{u.done_count}/{u.task_count} · {pct}%</span>
                          </div>
                          <div style={{ height: 5, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width .7s' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ── RECENT TASKS TABLE ── */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <div style={{ padding: '18px 20px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 700, color: '#0a1628' }}>
              <div style={{ width: 3, height: 15, borderRadius: 2, background: '#c9a227' }} />
              Recent Tasks
            </div>
            <Link to="/projects" style={{ fontSize: 12, color: '#0a1628', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2 }}>View all →</Link>
          </div>

          {recentTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#9ca3af' }}>
              <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.5 }}>📋</div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 6 }}>No tasks yet</p>
              <p style={{ fontSize: 13 }}>Create a project and start adding tasks.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Task Title','Project','Assignee','Priority','Status','Due Date'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', background: '#f8fafc', borderBottom: '1.5px solid #e2e8f0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentTasks.map(task => {
                  const isOverdue = task.due_date && new Date(task.due_date) < now && task.status !== 'done';
                  const priDots = { high: '#dc2626', medium: '#d97706', low: '#16a34a' };
                  return (
                    <tr key={task.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: '#0a1628' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 4, height: 4, borderRadius: 1, background: priDots[task.priority], flexShrink: 0 }} />
                          {task.title}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13 }}>
                        <Link to={`/projects/${task.project_id}`} style={{ color: '#0a1628', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 2 }}>{task.project_name}</Link>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, color: '#6b7280', fontWeight: 400 }}>{task.assignee_name || '—'}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ display:'inline-flex', padding:'3px 10px', borderRadius:4, fontSize:10, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase', borderLeft:'2px solid', ...({high:{background:'#fef2f2',color:'#b91c1c',borderLeftColor:'#dc2626'},medium:{background:'#fef3c7',color:'#92740f',borderLeftColor:'#c9a227'},low:{background:'#f0fdf4',color:'#166534',borderLeftColor:'#16a34a'}}[task.priority]||{}) }}>
                          {task.priority}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ display:'inline-flex', padding:'3px 10px', borderRadius:4, fontSize:10, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase', borderLeft:'2px solid', ...({todo:{background:'#f3f4f6',color:'#6b7280',borderLeftColor:'#9ca3af'},in_progress:{background:'#eff6ff',color:'#1d4ed8',borderLeftColor:'#3b82f6'},done:{background:'#f0fdf4',color:'#166534',borderLeftColor:'#16a34a'}}[task.status]||{}) }}>
                          {STATUS_LABELS[task.status]}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 12, color: isOverdue ? '#dc2626' : '#6b7280', fontWeight: isOverdue ? 700 : 400 }}>
                        {task.due_date ? (isOverdue ? '⚠ ' : '') + new Date(task.due_date).toLocaleDateString('en-US',{month:'short',day:'numeric'}) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
}
