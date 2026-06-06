export function Skeleton({ style = {}, className = '' }) {
  return <div className={`skeleton ${className}`} style={{ minHeight: 14, ...style }} />
}

export function SkeletonStatCard() {
  return (
    <div className="stat-card">
      <Skeleton style={{ width: 38, height: 38, borderRadius: 9, marginBottom: 14 }} />
      <Skeleton style={{ width: '45%', height: 28, marginBottom: 6 }} />
      <Skeleton style={{ width: '60%', height: 12 }} />
    </div>
  )
}

export function SkeletonTableRow() {
  return (
    <tr style={{ borderBottom: '1px solid var(--color-border-soft)' }}>
      {[200, 120, 100, 80, 90, 70].map((w, i) => (
        <td key={i} style={{ padding: '14px 16px' }}>
          <Skeleton style={{ width: w, height: 13 }} />
        </td>
      ))}
    </tr>
  )
}