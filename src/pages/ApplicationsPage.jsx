import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { kycAPI } from '../services/api'
import { RiskBadge, StatusBadge, ScoreRing } from '../components/ui/Badge'
import { SkeletonTableRow } from '../components/ui/Skeleton'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, FilePlus } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function ApplicationsPage() {
  const navigate = useNavigate()
  const [apps,    setApps]    = useState([])
  const [meta,    setMeta]    = useState({ total:0, page:1, pages:1 })
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('')
  const [tier,    setTier]    = useState('')
  const [page,    setPage]    = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit:15 }
      if (status) params.status = status
      if (tier)   params.tier   = tier
      const { data } = await kycAPI.getAll(params)
      setApps(data.applications)
      setMeta({ total:data.total, page:data.page, pages:data.pages })
    } catch {
      toast.error('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }, [page, status, tier])

  useEffect(() => { load() }, [load])

  // Client-side name search
  const displayed = search
    ? apps.filter(a =>
        a.fullName.toLowerCase().includes(search.toLowerCase()) ||
        a.nationality.toLowerCase().includes(search.toLowerCase())
      )
    : apps

  function resetFilters() {
    setStatus(''); setTier(''); setPage(1); setSearch('')
  }

  const hasFilters = status || tier || search

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="page-eyebrow">KYC Records</p>
          <h1 className="page-title">Applications</h1>
          <p className="page-sub">
            {loading ? 'Loading…' : `${meta.total} total application${meta.total !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/submit')}>
          <FilePlus size={15} /> New Application
        </button>
      </div>

      {/* Filters */}
      <div style={{
        display:'flex', alignItems:'center', gap:10, marginBottom:16,
        flexWrap:'wrap',
      }}>
        {/* Search */}
        <div style={{ position:'relative', flex:'1', minWidth:200 }}>
          <Search size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-4)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or nationality…"
            className="field-input"
            style={{ paddingLeft:34, fontSize:'0.85rem' }}
          />
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <SlidersHorizontal size={13} style={{ color:'var(--color-text-3)', flexShrink:0 }} />

          <select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1) }}
            className="field-input"
            style={{ width:150, fontSize:'0.85rem' }}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">In Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={tier}
            onChange={e => { setTier(e.target.value); setPage(1) }}
            className="field-input"
            style={{ width:130, fontSize:'0.85rem' }}
          >
            <option value="">All risks</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {hasFilters && (
            <button onClick={resetFilters} className="btn btn-ghost btn-sm" style={{ color:'var(--color-text-3)', whiteSpace:'nowrap' }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow:'hidden' }}>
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
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(8).fill(0).map((_, i) => <SkeletonTableRow key={i} />)
              ) : displayed.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div style={{ textAlign:'center', padding:'56px 0', color:'var(--color-text-3)' }}>
                      <Search size={32} style={{ margin:'0 auto 12px', opacity:0.25, display:'block' }} />
                      <p style={{ fontSize:'0.875rem' }}>No applications match your filters</p>
                      {hasFilters && (
                        <button onClick={resetFilters} style={{ color:'var(--color-accent)', fontSize:'0.8rem', marginTop:8, background:'none', border:'none', cursor:'pointer' }}>
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                displayed.map((app) => (
                  <tr key={app._id} onClick={() => navigate(`/applications/${app._id}`)}>
                    <td style={{ fontWeight:600, color:'var(--color-text-1)' }}>{app.fullName}</td>
                    <td>{app.nationality}</td>
                    <td style={{ textTransform:'capitalize', color:'var(--color-text-3)', fontSize:'0.82rem' }}>
                      {app.documentType?.replace('_',' ')}
                    </td>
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
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.pages > 1 && (
          <div className="pagination">
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:'var(--color-text-3)' }}>
              Page {meta.page} of {meta.pages}
            </span>
            <div style={{ display:'flex', gap:6 }}>
              <button
                className="btn btn-secondary btn-sm btn-icon"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                className="btn btn-secondary btn-sm btn-icon"
                onClick={() => setPage(p => Math.min(meta.pages, p + 1))}
                disabled={page >= meta.pages}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}