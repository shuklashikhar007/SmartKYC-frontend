import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { kycAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { RiskBadge, StatusBadge, ScoreRing } from '../components/ui/Badge'
import { SkeletonStatCard, SkeletonTableRow } from '../components/ui/Skeleton'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import {
  Users, FileCheck, Clock, ShieldOff,
  ArrowRight, FilePlus, TrendingUp,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

const RISK_COLORS  = { Low:'var(--color-low)', Medium:'var(--color-med)', High:'var(--color-hi)' }
const CHART_STYLE  = { background:'var(--color-surface-2)', border:'1px solid var(--color-border)', borderRadius:8, fontSize:12 }

export default function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const [stats,   setStats]   = useState(null)
  const [recent,  setRecent]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [appRes, statRes] = await Promise.all([
          kycAPI.getAll({ limit: 8 }),
          isAdmin ? kycAPI.getStats() : Promise.resolve(null),
        ])
        setRecent(appRes.data.applications)
        if (statRes) setStats(statRes.data)
      } catch {
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isAdmin])

  const pieData = stats ? [
    { name:'Low',    value: stats.riskBreakdown.low    },
    { name:'Medium', value: stats.riskBreakdown.medium },
    { name:'High',   value: stats.riskBreakdown.high   },
  ] : []

  const barData = stats ? [
    { name:'Pending',  value: stats.pending  },
    { name:'Approved', value: stats.approved },
    { name:'Rejected', value: stats.rejected },
  ] : []

  const STAT_CARDS = stats ? [
    { label:'Total Applications', value: stats.total,               Icon: Users,      color:'#60a5fa', bg:'#0c1c33' },
    { label:'Approved',           value: stats.approved,            Icon: FileCheck,  color:'var(--color-low)', bg:'var(--color-low-bg)' },
    { label:'Pending Review',     value: stats.pending,             Icon: Clock,      color:'var(--color-med)', bg:'var(--color-med-bg)' },
    { label:'High Risk',          value: stats.riskBreakdown?.high, Icon: ShieldOff,  color:'var(--color-hi)',  bg:'var(--color-hi-bg)'  },
  ] : []

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Overview</p>
          <h1 className="page-title">
            Good {getGreeting()},{' '}
            <span style={{ color:'var(--color-accent)' }}>{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="page-sub">Here's what's happening with your KYC pipeline.</p>
        </div>
        <Link to="/submit" className="btn btn-primary">
          <FilePlus size={15} /> New Application
        </Link>
      </div>

      {/* Stat cards — admin only */}
      {isAdmin && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }} className="stagger">
          {loading
            ? Array(4).fill(0).map((_, i) => <SkeletonStatCard key={i} />)
            : STAT_CARDS.map(({ label, value, Icon, color, bg }) => (
              <div key={label} className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: bg }}>
                  <Icon size={18} color={color} />
                </div>
                <div className="stat-num">{value ?? 0}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))
          }
        </div>
      )}

      {/* Charts — admin only */}
      {isAdmin && !loading && stats && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:28 }}>
          {/* Pie */}
          <div className="card" style={{ padding:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <TrendingUp size={14} color="var(--color-accent)" />
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--color-text-3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>
                Risk distribution
              </span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:24 }}>
              <ResponsiveContainer width="55%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={60} dataKey="value" paddingAngle={3} strokeWidth={0}>
                    {pieData.map((e) => <Cell key={e.name} fill={RISK_COLORS[e.name]} />)}
                  </Pie>
                  <Tooltip contentStyle={CHART_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {pieData.map(({ name, value }) => (
                  <div key={name} style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background: RISK_COLORS[name], flexShrink:0 }} />
                    <span style={{ fontSize:'0.8rem', color:'var(--color-text-2)' }}>{name}</span>
                    <span style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--color-text-1)', fontFamily:'var(--font-mono)', marginLeft:'auto', paddingLeft:12 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar */}
          <div className="card" style={{ padding:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <TrendingUp size={14} color="var(--color-accent)" />
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--color-text-3)', textTransform:'uppercase', letterSpacing:'0.1em' }}>
                Status breakdown
              </span>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={barData} barSize={28} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-soft)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill:'var(--color-text-3)', fontSize:11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'var(--color-text-3)', fontSize:11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={CHART_STYLE} cursor={{ fill:'var(--color-surface-3)' }} />
                <Bar dataKey="value" radius={[5,5,0,0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={['#6366f1','var(--color-low)','var(--color-hi)'][i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent applications */}
      <div className="card">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 20px', borderBottom:'1px solid var(--color-border-soft)' }}>
          <span style={{ fontWeight:600, fontSize:'0.9rem', color:'var(--color-text-1)' }}>Recent Applications</span>
          <Link to="/applications" className="btn btn-ghost btn-sm" style={{ color:'var(--color-accent)', gap:4 }}>
            View all <ArrowRight size={12} />
          </Link>
        </div>

        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Nationality</th>
                <th>Document</th>
                <th>Score</th>
                <th>Risk</th>
                <th>Status</th>
                <th>Submitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array(5).fill(0).map((_, i) => <SkeletonTableRow key={i} />)
                : recent.length === 0
                  ? (
                    <tr>
                      <td colSpan={8}>
                        <div style={{ textAlign:'center', padding:'48px 0', color:'var(--color-text-3)' }}>
                          <FilePlus size={32} style={{ margin:'0 auto 12px', opacity:0.3, display:'block' }} />
                          <p style={{ fontSize:'0.875rem' }}>No applications yet</p>
                          <Link to="/submit" style={{ color:'var(--color-accent)', fontSize:'0.8rem', marginTop:6, display:'inline-block' }}>
                            Submit the first one →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                  : recent.map((app) => (
                    <tr key={app._id} onClick={() => window.location.href = `/applications/${app._id}`}>
                      <td style={{ color:'var(--color-text-1)', fontWeight:500 }}>{app.fullName}</td>
                      <td>{app.nationality}</td>
                      <td style={{ textTransform:'capitalize' }}>{app.documentType?.replace('_',' ')}</td>
                      <td>
                        {app.riskScore
                          ? <ScoreRing score={app.riskScore.score} size={44} />
                          : <span style={{ color:'var(--color-text-4)' }}>—</span>
                        }
                      </td>
                      <td><RiskBadge tier={app.riskScore?.tier} /></td>
                      <td><StatusBadge status={app.status} /></td>
                      <td style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:'var(--color-text-3)' }}>
                        {formatDistanceToNow(new Date(app.createdAt), { addSuffix:true })}
                      </td>
                      <td>
                        <ArrowRight size={14} style={{ color:'var(--color-text-4)' }} />
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}