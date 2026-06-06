import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { kycAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { RiskBadge, StatusBadge, ScoreRing } from '../components/ui/Badge'
import {
  ArrowLeft, ExternalLink, Flag, Calendar,
  CheckCircle2, XCircle, Eye, MessageSquare,
  User, Briefcase, MapPin, FileText, ShieldCheck,
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

// ── Reusable info row ────────────────────────────────────────────────
function InfoRow({ label, value, mono }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value" style={mono ? { fontFamily:'var(--font-mono)', fontSize:'0.82rem' } : {}}>
        {value || '—'}
      </span>
    </div>
  )
}

// ── Section card ─────────────────────────────────────────────────────
function Section({ icon: Icon, title, children }) {
  return (
    <div className="card" style={{ padding:24 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:18, paddingBottom:14, borderBottom:'1px solid var(--color-border-soft)' }}>
        <Icon size={14} color="var(--color-accent)" />
        <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
          {title}
        </span>
      </div>
      {children}
    </div>
  )
}

export default function ApplicationDetailPage() {
  const { id }           = useParams()
  const navigate         = useNavigate()
  const { isAdmin }      = useAuth()
  const [app,       setApp]       = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [modal,     setModal]     = useState(false)
  const [note,      setNote]      = useState('')
  const [reviewing, setReviewing] = useState(false)

  useEffect(() => {
    kycAPI.getById(id)
      .then(r => setApp(r.data))
      .catch(() => { toast.error('Application not found'); navigate('/applications') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  async function handleReview(newStatus) {
    setReviewing(true)
    try {
      const { data } = await kycAPI.review(id, { status: newStatus, reviewNote: note })
      setApp(data.application)
      setModal(false)
      setNote('')
      toast.success(`Application ${newStatus}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed')
    } finally {
      setReviewing(false)
    }
  }

  // ── Loading spinner ──────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight:'60vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:28, height:28, border:'2px solid var(--color-border)', borderTopColor:'var(--color-accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!app) return null

  const tierBorder = {
    Low:'var(--color-low-border)', Medium:'var(--color-med-border)', High:'var(--color-hi-border)',
  }[app.riskScore?.tier] || 'var(--color-border)'

  const tierBg = {
    Low:'var(--color-low-bg)', Medium:'var(--color-med-bg)', High:'var(--color-hi-bg)',
  }[app.riskScore?.tier] || 'var(--color-surface-2)'

  return (
    <div className="page-enter">
      {/* Back + header */}
      <button onClick={() => navigate('/applications')} className="btn btn-ghost btn-sm" style={{ marginBottom:20, color:'var(--color-text-3)' }}>
        <ArrowLeft size={14} /> Back to Applications
      </button>

      <div className="page-header">
        <div>
          <p className="page-eyebrow">Application Detail</p>
          <h1 className="page-title">{app.fullName}</h1>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:8 }}>
            <span className="mono" style={{ fontSize:'0.72rem', color:'var(--color-text-4)' }}>{app._id}</span>
            <StatusBadge status={app.status} />
          </div>
        </div>
        {isAdmin && (app.status === 'pending' || app.status === 'under_review') && (
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <ShieldCheck size={15} /> Review Application
          </button>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20, alignItems:'start' }}>

        {/* ── Left column ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          <Section icon={User} title="Personal Information">
            <InfoRow label="Full Legal Name" value={app.fullName} />
            <InfoRow label="Date of Birth"   value={app.dateOfBirth} />
            <InfoRow label="Nationality"     value={app.nationality} />
            <InfoRow label="Document Type"   value={app.documentType?.replace(/_/g,' ')} />
          </Section>

          <Section icon={Briefcase} title="Employment & Finances">
            <InfoRow label="Occupation"      value={app.occupation} />
            <InfoRow label="Source of Funds" value={app.sourceOfFunds} />
          </Section>

          <Section icon={MapPin} title="Address">
            <InfoRow label="Residential Address" value={app.address} />
          </Section>

          {app.documentUrl && (
            <Section icon={FileText} title="Uploaded Document">
              <a
                href={app.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display:'inline-flex' }}
              >
                <ExternalLink size={14} /> View document on Cloudinary
              </a>
            </Section>
          )}

          {app.reviewNote && (
            <Section icon={MessageSquare} title="Reviewer Note">
              <p style={{ fontSize:'0.875rem', color:'var(--color-text-2)', lineHeight:1.6 }}>
                {app.reviewNote}
              </p>
              {app.reviewedBy && (
                <p className="mono" style={{ fontSize:'0.72rem', color:'var(--color-text-3)', marginTop:10 }}>
                  Reviewed by {app.reviewedBy.name}
                </p>
              )}
            </Section>
          )}
        </div>

        {/* ── Right column ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Risk score */}
          {app.riskScore ? (
            <div style={{ border:`1px solid ${tierBorder}`, borderRadius:14, background:tierBg, padding:24 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, paddingBottom:14, borderBottom:`1px solid ${tierBorder}` }}>
                <ShieldCheck size={14} color="var(--color-accent)" />
                <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                  Risk Assessment
                </span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:14, textAlign:'center' }}>
                <ScoreRing score={app.riskScore.score} size={100} />
                <RiskBadge tier={app.riskScore.tier} />
                <p style={{ fontSize:'0.82rem', color:'var(--color-text-2)', lineHeight:1.6 }}>
                  {app.riskScore.reasoning}
                </p>
                {app.riskScore.analyzedAt && (
                  <p className="mono" style={{ fontSize:'0.7rem', color:'var(--color-text-4)' }}>
                    {format(new Date(app.riskScore.analyzedAt), 'dd MMM yyyy · HH:mm')}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding:24, textAlign:'center', color:'var(--color-text-3)' }}>
              <ShieldCheck size={28} style={{ margin:'0 auto 10px', opacity:0.2, display:'block' }} />
              <p style={{ fontSize:'0.85rem' }}>No risk score</p>
            </div>
          )}

          {/* Flags */}
          {app.riskScore?.flags?.length > 0 && (
            <div className="card" style={{ padding:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:14 }}>
                <Flag size={13} color="var(--color-med)" />
                <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                  Risk Flags
                </span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {app.riskScore.flags.map((f, i) => (
                  <div key={i} style={{ display:'flex', gap:8, fontSize:'0.8rem', color:'var(--color-med)' }}>
                    <span style={{ flexShrink:0 }}>⚠</span><span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="card" style={{ padding:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
              <Calendar size={13} color="var(--color-accent)" />
              <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                Timeline
              </span>
            </div>
            <InfoRow
              label="Submitted"
              value={format(new Date(app.createdAt), 'dd MMM yyyy')}
            />
            <InfoRow label="By"       value={app.submittedBy?.name} />
            <InfoRow label="Updated"  value={format(new Date(app.updatedAt), 'dd MMM yyyy')} />
          </div>
        </div>
      </div>

      {/* ── Review Modal ── */}
      {modal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-panel">
            <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:700, color:'var(--color-text-1)', marginBottom:4 }}>
              Review Application
            </h3>
            <p style={{ fontSize:'0.85rem', color:'var(--color-text-2)', marginBottom:22 }}>
              {app.fullName} · Risk Score: <strong style={{ color:'var(--color-text-1)' }}>{app.riskScore?.score ?? '—'}</strong>
              <span style={{ marginLeft:8 }}><RiskBadge tier={app.riskScore?.tier} /></span>
            </p>

            <div className="field" style={{ marginBottom:20 }}>
              <label className="field-label">Review note (optional)</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Add a compliance note for the record…"
                className="field-input"
                rows={3}
                style={{ resize:'none' }}
              />
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                <button
                  className="btn btn-success"
                  onClick={() => handleReview('approved')}
                  disabled={reviewing}
                >
                  <CheckCircle2 size={15} /> Approve
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleReview('rejected')}
                  disabled={reviewing}
                >
                  <XCircle size={15} /> Reject
                </button>
              </div>
              <button
                className="btn btn-secondary"
                style={{ width:'100%' }}
                onClick={() => handleReview('under_review')}
                disabled={reviewing}
              >
                <Eye size={15} /> Flag for Review
              </button>
              <button
                className="btn btn-ghost"
                style={{ width:'100%', marginTop:4 }}
                onClick={() => { setModal(false); setNote('') }}
                disabled={reviewing}
              >
                Cancel
              </button>
            </div>

            {reviewing && (
              <p style={{ textAlign:'center', fontSize:'0.8rem', color:'var(--color-text-3)', marginTop:12 }}>
                Processing…
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}