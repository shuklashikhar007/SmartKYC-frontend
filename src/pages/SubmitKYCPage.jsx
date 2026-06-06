import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useDropzone } from 'react-dropzone'
import { kycAPI } from '../services/api'
import { RiskBadge, ScoreRing } from '../components/ui/Badge'
import {
  Upload, FileText, X, ShieldCheck,
  ArrowRight, Loader2, CheckCircle2,
  AlertCircle, Flag,
} from 'lucide-react'
import toast from 'react-hot-toast'

const FORM_FIELDS = [
  { name:'fullName',      label:'Full Legal Name',     placeholder:'As it appears on document', span:2 },
  { name:'dateOfBirth',   label:'Date of Birth',       type:'date',                              span:1 },
  { name:'nationality',   label:'Nationality',         placeholder:'e.g. Indian',                span:1 },
  { name:'occupation',    label:'Occupation',          placeholder:'e.g. Software Engineer',     span:1 },
  { name:'sourceOfFunds', label:'Source of Funds',     placeholder:'e.g. Monthly salary',        span:1 },
  { name:'address',       label:'Residential Address', placeholder:'Full address',               span:2 },
]

const DOC_TYPES = [
  { value:'passport',        label:'Passport'        },
  { value:'national_id',     label:'National ID Card' },
  { value:'driving_license', label:'Driving License' },
]

export default function SubmitKYCPage() {
  const navigate = useNavigate()
  const [file,    setFile]    = useState(null)
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)

  const {
    register, handleSubmit, reset,
    formState: { errors },
  } = useForm()

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error('File must be JPEG, PNG, WEBP, or PDF under 10 MB')
      return
    }
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg':[], 'image/png':[], 'image/webp':[], 'application/pdf':[] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  async function onSubmit(data) {
    if (!file) { toast.error('Please upload an identity document'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => fd.append(k, v))
      fd.append('document', file)
      const res = await kycAPI.submit(fd)
      setResult(res.data)
      toast.success('Risk assessment complete')
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg
             || err.response?.data?.message
             || 'Submission failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── Result screen ──────────────────────────────────────────────────
  if (result) {
    const { riskScore, applicationId } = result
    const tierColor = {
      Low:    'var(--color-low)',
      Medium: 'var(--color-med)',
      High:   'var(--color-hi)',
    }[riskScore.tier] || 'var(--color-text-2)'

    const tierBg = {
      Low:    'var(--color-low-bg)',
      Medium: 'var(--color-med-bg)',
      High:   'var(--color-hi-bg)',
    }[riskScore.tier] || 'var(--color-surface-2)'

    const tierBorder = {
      Low:    'var(--color-low-border)',
      Medium: 'var(--color-med-border)',
      High:   'var(--color-hi-border)',
    }[riskScore.tier] || 'var(--color-border)'

    return (
      <div className="page-enter" style={{ maxWidth: 680, margin:'0 auto' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:56, height:56, borderRadius:16,
            background:'var(--color-low-bg)', border:'1px solid var(--color-low-border)',
            display:'inline-flex', alignItems:'center', justifyContent:'center', marginBottom:16,
          }}>
            <CheckCircle2 size={26} color="var(--color-low)" />
          </div>
          <h1 className="page-title">Assessment Complete</h1>
          <p className="page-sub">Gemini AI has analysed the applicant's risk profile</p>
        </div>

        {/* Score card */}
        <div style={{
          border:`1px solid ${tierBorder}`, borderRadius:14,
          background: tierBg, padding:28, marginBottom:16,
          display:'flex', alignItems:'center', gap:28,
        }}>
          <ScoreRing score={riskScore.score} size={96} />
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'1.6rem', fontWeight:700, color: tierColor }}>
                {riskScore.tier} Risk
              </span>
              <RiskBadge tier={riskScore.tier} />
            </div>
            <p style={{ fontSize:'0.875rem', color:'var(--color-text-2)', lineHeight:1.6 }}>
              {riskScore.reasoning}
            </p>
          </div>
        </div>

        {/* Flags */}
        {riskScore.flags?.length > 0 && (
          <div className="card" style={{ padding:20, marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <Flag size={13} color="var(--color-med)" />
              <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                Risk flags detected
              </span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {riskScore.flags.map((f, i) => (
                <div key={i} style={{ display:'flex', gap:8, fontSize:'0.85rem', color:'var(--color-med)' }}>
                  <span style={{ flexShrink:0, marginTop:2 }}>⚠</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display:'flex', gap:12 }}>
          <button
            className="btn btn-primary btn-lg"
            style={{ flex:1 }}
            onClick={() => navigate(`/applications/${applicationId}`)}
          >
            View Full Application <ArrowRight size={16} />
          </button>
          <button
            className="btn btn-secondary btn-lg"
            style={{ flex:1 }}
            onClick={() => { setResult(null); reset(); setFile(null) }}
          >
            Submit Another
          </button>
        </div>
      </div>
    )
  }

  // ── Form screen ────────────────────────────────────────────────────
  return (
    <div className="page-enter" style={{ maxWidth:780, margin:'0 auto' }}>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">KYC Submission</p>
          <h1 className="page-title">New Application</h1>
          <p className="page-sub">Fill in customer details and upload an identity document for AI risk scoring</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

          {/* Customer info */}
          <div className="card" style={{ padding:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <ShieldCheck size={14} color="var(--color-accent)" />
              <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                Customer Information
              </span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {FORM_FIELDS.map(({ name, label, placeholder, type, span }) => (
                <div key={name} className="field" style={{ gridColumn: span === 2 ? 'span 2' : 'span 1' }}>
                  <label className="field-label">{label}</label>
                  <input
                    {...register(name, { required:`${label} is required` })}
                    type={type || 'text'}
                    placeholder={placeholder}
                    className={`field-input${errors[name] ? ' is-error' : ''}`}
                  />
                  {errors[name] && (
                    <span className="field-error"><AlertCircle size={11} />{errors[name].message}</span>
                  )}
                </div>
              ))}

              {/* Document type */}
              <div className="field" style={{ gridColumn:'span 2' }}>
                <label className="field-label">Document Type</label>
                <select
                  {...register('documentType', { required:'Document type is required' })}
                  className={`field-input${errors.documentType ? ' is-error' : ''}`}
                >
                  <option value="">Select document type…</option>
                  {DOC_TYPES.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {errors.documentType && (
                  <span className="field-error"><AlertCircle size={11} />{errors.documentType.message}</span>
                )}
              </div>
            </div>
          </div>

          {/* Document upload */}
          <div className="card" style={{ padding:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
              <Upload size={14} color="var(--color-accent)" />
              <span style={{ fontSize:'0.72rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--color-text-3)' }}>
                Identity Document
              </span>
            </div>

            {file ? (
              <div className="dropzone-file">
                <div style={{
                  width:38, height:38, borderRadius:8, flexShrink:0,
                  background:'var(--color-accent-dim)', border:'1px solid var(--color-accent-muted,#f5a62330)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  <FileText size={17} color="var(--color-accent)" />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--color-text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {file.name}
                  </div>
                  <div style={{ fontSize:'0.75rem', color:'var(--color-text-3)', marginTop:2 }}>
                    {(file.size / 1024).toFixed(0)} KB · {file.type}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="btn btn-ghost btn-icon"
                  style={{ color:'var(--color-text-3)' }}
                  aria-label="Remove file"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <div {...getRootProps()} className={`dropzone${isDragActive ? ' active' : ''}`}>
                <input {...getInputProps()} />
                <div style={{
                  width:44, height:44, borderRadius:12,
                  background: isDragActive ? 'var(--color-accent-dim)' : 'var(--color-surface-3)',
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  marginBottom:12,
                }}>
                  <Upload size={20} color={isDragActive ? 'var(--color-accent)' : 'var(--color-text-3)'} />
                </div>
                <p style={{ fontSize:'0.9rem', fontWeight:600, color: isDragActive ? 'var(--color-accent)' : 'var(--color-text-2)' }}>
                  {isDragActive ? 'Drop it here' : 'Drag & drop or click to upload'}
                </p>
                <p style={{ fontSize:'0.78rem', color:'var(--color-text-3)', marginTop:4 }}>
                  JPEG, PNG, WEBP or PDF · max 10 MB
                </p>
              </div>
            )}
          </div>

          {/* Submit */}
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width:'100%' }}>
            {loading ? (
              <><Loader2 size={17} style={{ animation:'spin 0.7s linear infinite' }} /> Analysing with Gemini AI…</>
            ) : (
              <><ShieldCheck size={17} /> Submit for Risk Assessment</>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}