import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProjectAnalytics, getProjects } from '../api';

const BAR_COLORS = { todo: '#888780', in_progress: '#378ADD', done: '#1D9E75' };
const PRI_COLORS = { high: '#E24B4A', medium: '#EF9F27', low: '#1D9E75' };

function MiniBar({ value, max, color, label, count }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
        <span style={{ fontWeight: 500 }}>{label}</span>
        <span style={{ color: '#64748b' }}>{count}</span>
      </div>
      <div style={{ height: 8, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width .6s' }} />
      </div>
    </div>
  );
}

function VelocityChart({ data }) {
  if (!data.length) return <div style={{ color: '#94a3b8', fontSize: 13, padding: '20px 0' }}>No completions in last 14 days</div>;
  const max = Math.max(...data.map(d => parseInt(d.completed)), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 500 }}>{d.completed}</div>
          <div style={{ width: '100%', background: '#6366f1', borderRadius: '3px 3px 0 0', height: `${Math.round((parseInt(d.completed) / max) * 60)}px`, minHeight: 4 }} />
          <div style={{ fontSize: 9, color: '#94a3b8' }}>{new Date(d.day).getDate()}</div>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProjects().then(r => {
      setProjects(r.data);
      if (r.data[0]) setSelectedId(r.data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    getProjectAnalytics(selectedId).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [selectedId]);

  const statusMap = {};
  data?.statusCounts.forEach(r => { statusMap[r.status] = parseInt(r.count); });
  const total = Object.values(statusMap).reduce((a, b) => a + b, 0) || 1;

  const priMap = {};
  data?.priorityCounts.forEach(r => { priMap[r.priority] = parseInt(r.count); });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Analytics & Reports</h1>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>Track progress, velocity and team performance</p>
        </div>
        <select
          value={selectedId || ''}
          onChange={e => setSelectedId(parseInt(e.target.value))}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 14, cursor: 'pointer' }}
        >
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading...</div>}

      {!loading && data && (
        <>
          {/* KPI row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total tasks', value: total, icon: '📋', color: '#6366f1', bg: '#eff0fe' },
              { label: 'Completion rate', value: `${total > 0 ? Math.round(((statusMap.done||0)/total)*100) : 0}%`, icon: '✅', color: '#1D9E75', bg: '#f0fdf4' },
              { label: 'Overdue tasks', value: data.overdue, icon: '⏰', color: '#E24B4A', bg: '#fef2f2' },
              { label: 'Avg completion', value: `${data.avgCompletionDays}d`, icon: '📅', color: '#EF9F27', bg: '#fffbeb' },
            ].map(k => (
              <div key={k.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: k.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12 }}>{k.icon}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{k.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            {/* Status breakdown */}
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Task status breakdown</h3>
              <MiniBar value={statusMap.todo||0} max={total} color={BAR_COLORS.todo} label="To Do" count={statusMap.todo||0} />
              <MiniBar value={statusMap.in_progress||0} max={total} color={BAR_COLORS.in_progress} label="In Progress" count={statusMap.in_progress||0} />
              <MiniBar value={statusMap.done||0} max={total} color={BAR_COLORS.done} label="Done" count={statusMap.done||0} />
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Priority distribution</h3>
                <MiniBar value={priMap.high||0} max={total} color={PRI_COLORS.high} label="High priority" count={priMap.high||0} />
                <MiniBar value={priMap.medium||0} max={total} color={PRI_COLORS.medium} label="Medium priority" count={priMap.medium||0} />
                <MiniBar value={priMap.low||0} max={total} color={PRI_COLORS.low} label="Low priority" count={priMap.low||0} />
              </div>
            </div>

            {/* Velocity */}
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Completion velocity</h3>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Tasks completed per day — last 14 days</p>
              <VelocityChart data={data.velocity} />
            </div>
          </div>

          {/* Member contribution */}
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Member contribution</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Member', 'Assigned', 'Done', 'In Progress', 'Completion', 'Time Logged'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.memberContrib.map(m => {
                  const pct = m.total > 0 ? Math.round((m.done / m.total) * 100) : 0;
                  const hrs = Math.round(m.logged_minutes / 60 * 10) / 10;
                  return (
                    <tr key={m.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                            {m.name.charAt(0)}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px', fontSize: 13 }}>{m.total}</td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#1D9E75', fontWeight: 600 }}>{m.done}</td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#378ADD' }}>{m.in_progress}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: '#1D9E75', borderRadius: 99 }} />
                          </div>
                          <span style={{ fontSize: 12, color: '#64748b', minWidth: 28 }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: '#64748b' }}>{hrs}h</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Time logged per user */}
          {data.timePerUser.length > 0 && (
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Time logged by member</h3>
              {data.timePerUser.map(u => {
                const max = parseInt(data.timePerUser[0].total_minutes);
                const pct = max > 0 ? Math.round((parseInt(u.total_minutes) / max) * 100) : 0;
                const hrs = Math.round(parseInt(u.total_minutes) / 60 * 10) / 10;
                return (
                  <MiniBar key={u.name} value={parseInt(u.total_minutes)} max={max} color="#6366f1" label={`${u.name} — ${hrs}h`} count={`${u.total_minutes}m`} />
                );
              })}
            </div>
          )}
        </>
      )}

      {!loading && !data && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          <p>Select a project to view analytics</p>
        </div>
      )}
    </div>
  );
}
