import { ShieldCheck, ShieldAlert, ShieldOff, Clock, Eye, CheckCircle2, XCircle } from 'lucide-react'

// ── Risk tier badge ──────────────────────────────────────────────────
export function RiskBadge({ tier }) {
  if (!tier) return <span className="badge badge-medium">—</span>

  const map = {
    Low:    { cls: 'badge-low',    Icon: ShieldCheck },
    Medium: { cls: 'badge-medium', Icon: ShieldAlert },
    High:   { cls: 'badge-high',   Icon: ShieldOff   },
  }
  const { cls, Icon } = map[tier] || map.Medium
  return (
    <span className={`badge ${cls}`}>
      <Icon size={10} /> {tier}
    </span>
  )
}

// ── Application status badge ─────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    pending:      { cls: 'badge-pending',      Icon: Clock,        label: 'Pending'     },
    under_review: { cls: 'badge-under_review', Icon: Eye,          label: 'In Review'   },
    approved:     { cls: 'badge-approved',     Icon: CheckCircle2, label: 'Approved'    },
    rejected:     { cls: 'badge-rejected',     Icon: XCircle,      label: 'Rejected'    },
  }
  const { cls, Icon, label } = map[status] || map.pending
  return (
    <span className={`badge ${cls}`}>
      <Icon size={10} /> {label}
    </span>
  )
}

// ── Animated SVG score ring ──────────────────────────────────────────
export function ScoreRing({ score, size = 72 }) {
  if (score == null) return null

  const strokeWidth = size < 80 ? 4.5 : 6
  const r           = (size - strokeWidth * 2) / 2
  const circ        = 2 * Math.PI * r
  const offset      = circ - (Math.min(100, Math.max(0, score)) / 100) * circ

  const color =
    score >= 70 ? 'var(--color-hi)' :
    score >= 40 ? 'var(--color-med)' :
                  'var(--color-low)'

  const trackColor = 'var(--color-surface-4)'

  return (
    <div className="risk-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={trackColor} strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <span
        className="mono"
        style={{
          position: 'absolute',
          fontSize: size < 80 ? '0.9rem' : '1.25rem',
          fontWeight: 700,
          color,
          letterSpacing: '-0.02em',
        }}
      >
        {score}
      </span>
    </div>
  )
}