import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, createProject } from '../api';

function TopBar({ title, subtitle, action }) {
  return (
    <div style={{ background:'#fff', borderBottom:'1px solid #e2e8f0', padding:'0 28px', height:58, display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
      <div>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:700, color:'#0a1628', letterSpacing:'-0.01em' }}>{title}</div>
        {subtitle && <div style={{ fontSize:11, color:'#9ca3af', marginTop:1 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

const PROJECT_PALETTES = [
  { bg:'linear-gradient(135deg,#0a1628 0%,#1e3a5f 60%,#2d4e7e 100%)', iconBg:'rgba(201,162,39,.2)', iconBorder:'rgba(201,162,39,.3)', iconColor:'#e8b831', prog:'linear-gradient(90deg,#0a1628,#c9a227)' },
  { bg:'linear-gradient(135deg,#1e3a5f,#1d4ed8,#1e40af)', iconBg:'rgba(59,130,246,.25)', iconBorder:'rgba(59,130,246,.35)', iconColor:'#93c5fd', prog:'linear-gradient(90deg,#1d4ed8,#3b82f6)' },
  { bg:'linear-gradient(135deg,#581c87,#7e22ce,#9333ea)', iconBg:'rgba(192,132,252,.2)', iconBorder:'rgba(192,132,252,.3)', iconColor:'#e9d5ff', prog:'linear-gradient(90deg,#7e22ce,#a855f7)' },
  { bg:'linear-gradient(135deg,#14532d,#16a34a,#22c55e)', iconBg:'rgba(134,239,172,.2)', iconBorder:'rgba(134,239,172,.3)', iconColor:'#bbf7d0', prog:'linear-gradient(90deg,#16a34a,#22c55e)' },
  { bg:'linear-gradient(135deg,#7c2d12,#c2410c,#ea580c)', iconBg:'rgba(253,186,116,.2)', iconBorder:'rgba(253,186,116,.3)', iconColor:'#fed7aa', prog:'linear-gradient(90deg,#c2410c,#ea580c)' },
];
const AV_COLORS = ['#0a1628','#1d4ed8','#9333ea','#0369a1','#16a34a'];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', description:'' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProjects = () => getProjects().then(r => setProjects(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Project name is required');
    setSaving(true); setError('');
    try { await createProject(form); setShowModal(false); setForm({ name:'', description:'' }); fetchProjects(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to create project'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div>
      <TopBar title="Projects" />
      <div style={{ display:'flex', justifyContent:'center', padding:80, color:'#9ca3af', gap:12, alignItems:'center' }}>
        <div style={{ width:20, height:20, border:'2px solid #e2e8f0', borderTopColor:'#0a1628', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
        Loading projects...
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', flex:1 }}>
      <TopBar
        title={<>Your <span style={{ color:'#92740f' }}>Projects</span></>}
        subtitle={`${projects.length} active project${projects.length !== 1 ? 's' : ''} in your workspace`}
        action={
          <button onClick={() => setShowModal(true)} style={{ display:'flex', alignItems:'center', gap:7, padding:'9px 20px', background:'#0a1628', border:'none', borderRadius:8, color:'white', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="white" strokeWidth="1.8" strokeLinecap="round"/></svg>
            New Project
          </button>
        }
      />

      <div style={{ padding:'22px 28px', flex:1, overflowY:'auto' }}>
        {projects.length === 0 ? (
          <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12 }}>
            <div style={{ textAlign:'center', padding:'70px 20px', color:'#9ca3af' }}>
              <div style={{ fontSize:48, marginBottom:14, opacity:0.5 }}>🚀</div>
              <p style={{ fontSize:16, fontWeight:700, marginBottom:8, color:'#0a1628', fontFamily:"'Playfair Display',serif" }}>No projects yet</p>
              <p style={{ fontSize:13, marginBottom:20 }}>Create your first project and start collaborating.</p>
              <button onClick={() => setShowModal(true)} style={{ padding:'10px 22px', background:'#0a1628', border:'none', borderRadius:8, color:'white', fontSize:13, fontWeight:600, cursor:'pointer' }}>Create your first project</button>
            </div>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:18 }}>
            {projects.map((proj, i) => {
              const pal = PROJECT_PALETTES[i % PROJECT_PALETTES.length];
              const taskCount = parseInt(proj.task_count) || 0;
              const memberCount = parseInt(proj.member_count) || 0;
              return (
                <Link to={`/projects/${proj.id}`} key={proj.id} style={{ textDecoration:'none' }}>
                  <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:16, overflow:'hidden', cursor:'pointer', transition:'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 20px 50px rgba(10,22,40,.12)'; e.currentTarget.style.borderColor='#9ca3af'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; e.currentTarget.style.borderColor='#e2e8f0'; }}
                  >
                    {/* Header */}
                    <div style={{ height:80, background:pal.bg, position:'relative' }}>
                      <div style={{ position:'absolute', top:14, left:14, width:38, height:38, borderRadius:9, background:pal.iconBg, border:`1px solid ${pal.iconBorder}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Playfair Display',serif", fontSize:17, fontWeight:700, color:pal.iconColor, zIndex:1 }}>
                        {proj.name.charAt(0)}
                      </div>
                      <div style={{ position:'absolute', top:10, right:12 }}>
                        <span style={{ display:'inline-flex', padding:'3px 10px', borderRadius:4, fontSize:10, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase', background:'rgba(255,255,255,.15)', color:'white', borderLeft:'2px solid rgba(255,255,255,.3)' }}>{proj.role}</span>
                      </div>
                    </div>
                    {/* Body */}
                    <div style={{ padding:16 }}>
                      <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:15, marginBottom:5, color:'#0a1628', letterSpacing:'-0.01em' }}>{proj.name}</div>
                      {proj.description && <div style={{ fontSize:11, color:'#9ca3af', lineHeight:1.45, marginBottom:12, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{proj.description}</div>}
                      {/* Progress */}
                      <div style={{ marginBottom:12 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, marginBottom:5, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>
                          <span style={{ color:'#9ca3af' }}>Progress</span>
                          <span style={{ color:'#92740f', fontWeight:700 }}>45%</span>
                        </div>
                        <div style={{ height:4, background:'#f3f4f6', borderRadius:99, overflow:'hidden' }}>
                          <div style={{ height:'100%', width:'45%', background:pal.prog, borderRadius:99 }} />
                        </div>
                      </div>
                      {/* Footer */}
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingTop:10, borderTop:'1px solid #f3f4f6' }}>
                        <div style={{ display:'flex' }}>
                          {['AK','PR','RJ'].slice(0, Math.min(memberCount, 3)).map((init, j) => (
                            <div key={j} style={{ width:22, height:22, borderRadius:6, background:AV_COLORS[j], border:'2px solid #fff', marginLeft: j > 0 ? -4 : 0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color: j === 0 ? '#e8b831' : 'white', zIndex: 3-j }}>{init}</div>
                          ))}
                          {memberCount > 3 && <div style={{ width:22, height:22, borderRadius:6, background:'#e5e7eb', border:'2px solid #fff', marginLeft:-4, display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, color:'#6b7280', fontWeight:700 }}>+{memberCount-3}</div>}
                        </div>
                        <div style={{ fontSize:11, color:'#9ca3af', fontWeight:500 }}>{taskCount} task{taskCount !== 1 ? 's' : ''} · by {proj.creator_name?.split(' ')[0]}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.5)', backdropFilter:'blur(6px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }} onClick={() => setShowModal(false)}>
          <div style={{ background:'#fff', borderRadius:16, width:'100%', maxWidth:480, border:'1px solid #e2e8f0', boxShadow:'0 25px 60px rgba(10,22,40,.2)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding:'22px 26px 18px', borderBottom:'1px solid #e2e8f0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:700, color:'#0a1628' }}>New Project</h3>
              <button onClick={() => setShowModal(false)} style={{ width:30, height:30, borderRadius:6, background:'#f3f4f6', border:'1px solid #e2e8f0', cursor:'pointer', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center', color:'#6b7280' }}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div style={{ padding:'22px 26px' }}>
                {error && <div style={{ padding:'10px 14px', background:'#fef2f2', color:'#b91c1c', border:'1px solid #fecaca', borderLeft:'3px solid #dc2626', borderRadius:8, fontSize:13, marginBottom:16 }}>{error}</div>}
                <div style={{ marginBottom:16 }}>
                  <label style={{ display:'block', marginBottom:6, fontWeight:600, fontSize:11, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.08em' }}>Project Name</label>
                  <input autoFocus required placeholder="e.g. Website Redesign" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:'none', color:'#0a1628' }} />
                </div>
                <div style={{ marginBottom:16 }}>
                  <label style={{ display:'block', marginBottom:6, fontWeight:600, fontSize:11, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.08em' }}>Description</label>
                  <textarea rows={3} placeholder="What is this project about?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:'none', resize:'vertical', color:'#0a1628' }} />
                </div>
              </div>
              <div style={{ padding:'18px 26px', borderTop:'1px solid #e2e8f0', display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding:'9px 18px', background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:13, fontWeight:500, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", color:'#6b7280' }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ padding:'9px 20px', background:'linear-gradient(135deg,#e8b831,#c9a227)', border:'none', borderRadius:8, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", color:'#0a1628', boxShadow:'0 2px 10px rgba(201,162,39,.3)' }}>
                  {saving ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
