import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCalendar } from '../api';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const PRI_COLORS = { high: '#fef2f2', medium: '#fffbeb', low: '#f0fdf4' };
const PRI_TEXT = { high: '#991b1b', medium: '#854f0b', low: '#166534' };
const STATUS_DOT = { todo: '#888780', in_progress: '#378ADD', done: '#1D9E75' };

export default function Calendar() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    setLoading(true);
    getCalendar(year, month).then(r => setTasks(r.data)).finally(() => setLoading(false));
  }, [year, month]);

  const prevMonth = () => { if (month === 1) { setMonth(12); setYear(y => y-1); } else setMonth(m => m-1); };
  const nextMonth = () => { if (month === 12) { setMonth(1); setYear(y => y+1); } else setMonth(m => m+1); };

  // Build calendar grid
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const tasksByDay = {};
  tasks.forEach(t => {
    const d = new Date(t.due_date).getDate();
    if (!tasksByDay[d]) tasksByDay[d] = [];
    tasksByDay[d].push(t);
  });

  const todayDate = now.getDate();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
  const selectedTasks = selectedDay ? (tasksByDay[selectedDay] || []) : [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Calendar</h1>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>{tasks.length} tasks due this month</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={prevMonth} style={{ padding: '6px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: 16 }}>‹</button>
          <span style={{ fontSize: 16, fontWeight: 700, minWidth: 160, textAlign: 'center' }}>{MONTHS[month-1]} {year}</span>
          <button onClick={nextMonth} style={{ padding: '6px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: 16 }}>›</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedDay ? '1fr 300px' : '1fr', gap: 16 }}>
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', background: '#f8fafc' }}>
            {DAYS.map(d => (
              <div key={d} style={{ padding: '10px 0', textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{d}</div>
            ))}
          </div>
          {/* Calendar cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
            {cells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} style={{ minHeight: 80, borderTop: '1px solid #f1f5f9', background: '#fafafa' }} />;
              const dayTasks = tasksByDay[day] || [];
              const isToday = isCurrentMonth && day === todayDate;
              const isSelected = selectedDay === day;
              const hasOverdue = dayTasks.some(t => t.status !== 'done' && new Date(t.due_date) < now);
              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  style={{
                    minHeight: 80, borderTop: '1px solid #f1f5f9', padding: '6px 8px', cursor: 'pointer',
                    background: isSelected ? '#eff0fe' : isToday ? '#fefce8' : 'white',
                    borderLeft: isSelected ? '3px solid #6366f1' : '3px solid transparent',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{
                      fontSize: 12, fontWeight: isToday ? 700 : 500,
                      color: isToday ? 'white' : '#1e293b',
                      background: isToday ? '#6366f1' : 'transparent',
                      borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>{day}</span>
                    {hasOverdue && <span style={{ fontSize: 9, background: '#fef2f2', color: '#991b1b', borderRadius: 4, padding: '1px 4px', fontWeight: 600 }}>LATE</span>}
                  </div>
                  {dayTasks.slice(0, 2).map(t => (
                    <div key={t.id} style={{
                      fontSize: 10, padding: '2px 5px', borderRadius: 4, marginBottom: 2,
                      background: PRI_COLORS[t.priority] || '#f8fafc',
                      color: PRI_TEXT[t.priority] || '#64748b',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: STATUS_DOT[t.status], flexShrink: 0 }} />
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && <div style={{ fontSize: 9, color: '#6366f1', fontWeight: 600 }}>+{dayTasks.length - 2} more</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Side panel */}
        {selectedDay && (
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, alignSelf: 'flex-start', position: 'sticky', top: 80 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 700, fontSize: 15 }}>{MONTHS[month-1]} {selectedDay}</h3>
              <button onClick={() => setSelectedDay(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 18 }}>×</button>
            </div>
            {selectedTasks.length === 0
              ? <p style={{ color: '#94a3b8', fontSize: 13 }}>No tasks due on this day.</p>
              : selectedTasks.map(t => (
                <Link to={`/projects/${t.project_id}`} key={t.id} style={{ textDecoration: 'none' }}>
                  <div style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 8, borderLeft: `3px solid ${PRI_TEXT[t.priority] || '#94a3b8'}` }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', marginBottom: 4 }}>{t.title}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{t.project_name}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: PRI_COLORS[t.priority], color: PRI_TEXT[t.priority], fontWeight: 600 }}>{t.priority}</span>
                      <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: '#f1f5f9', color: '#64748b', fontWeight: 600 }}>{t.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                </Link>
              ))
            }
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, color: '#64748b', flexWrap: 'wrap' }}>
        {[['#fef2f2','#991b1b','High priority'], ['#fffbeb','#854f0b','Medium priority'], ['#f0fdf4','#166534','Low priority']].map(([bg, c, l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: bg, border: `1px solid ${c}` }} />
            {l}
          </div>
        ))}
        {[['#888780','To Do'], ['#378ADD','In Progress'], ['#1D9E75','Done']].map(([c, l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
}
