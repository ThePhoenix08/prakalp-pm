import styles from './ui.module.css'

// ── Spinner ──────────────────────────────────────────────────────
export function Spinner({ size = 20, color }) {
  return (
    <div
      className={styles.spinner}
      style={{ width: size, height: size, borderTopColor: color || 'var(--accent)' }}
    />
  )
}

// ── Loading Page ─────────────────────────────────────────────────
export function LoadingPage() {
  return (
    <div className={styles.loadingPage}>
      <Spinner size={32} />
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────
export function EmptyState({ icon = '○', title, description, action }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>{icon}</div>
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDesc}>{description}</p>}
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  )
}

// ── Error Banner ──────────────────────────────────────────────────
export function ErrorBanner({ message }) {
  return (
    <div className={styles.errorBanner}>
      <span>⚠</span>
      <span>{message || 'Something went wrong'}</span>
    </div>
  )
}

// ── Page Header ───────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────
export function Button({
  children, variant = 'primary', size = 'md',
  disabled, loading, onClick, type = 'button', className = '', ...rest
}) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[`btn-${variant}`]} ${styles[`btn-${size}`]} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading ? <Spinner size={14} color={variant === 'primary' ? '#fff' : 'var(--accent)'} /> : children}
    </button>
  )
}

// ── Input ─────────────────────────────────────────────────────────
export function Input({ label, error, className = '', ...props }) {
  return (
    <div className={`${styles.inputWrapper} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.inputErrorMsg}>{error}</span>}
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────────
export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div className={`${styles.inputWrapper} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <textarea className={`${styles.input} ${styles.textarea} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.inputErrorMsg}>{error}</span>}
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────────
export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={`${styles.inputWrapper} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={`${styles.input} ${styles.select} ${error ? styles.inputError : ''}`} {...props}>
        {children}
      </select>
      {error && <span className={styles.inputErrorMsg}>{error}</span>}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────
const BADGE_VARIANTS = {
  // Status
  PENDING: { bg: 'var(--yellow-dim)', color: 'var(--yellow)', label: 'Pending' },
  IN_PROGRESS: { bg: 'var(--accent-dim)', color: 'var(--accent-light)', label: 'In Progress' },
  COMPLETED: { bg: 'var(--green-dim)', color: 'var(--green)', label: 'Completed' },
  // Project Status
  PLANNED: { bg: 'var(--purple-dim)', color: 'var(--purple)', label: 'Planned' },
  ACTIVE: { bg: 'var(--accent-dim)', color: 'var(--accent-light)', label: 'Active' },
  // Priority
  LOW: { bg: 'var(--green-dim)', color: 'var(--green)', label: 'Low' },
  MEDIUM: { bg: 'var(--yellow-dim)', color: 'var(--yellow)', label: 'Medium' },
  HIGH: { bg: 'var(--red-dim)', color: 'var(--red)', label: 'High' },
  // Role
  ADMIN: { bg: 'var(--purple-dim)', color: 'var(--purple)', label: 'Admin' },
  PROJECT_MANAGER: { bg: 'var(--accent-dim)', color: 'var(--accent-light)', label: 'Manager' },
  USER: { bg: 'var(--green-dim)', color: 'var(--green)', label: 'Member' },
}

export function Badge({ value }) {
  const config = BADGE_VARIANTS[value] || { bg: 'var(--surface-3)', color: 'var(--text-2)', label: value }
  return (
    <span
      className={styles.badge}
      style={{ background: config.bg, color: config.color }}
    >
      {config.label}
    </span>
  )
}

// ── Card ──────────────────────────────────────────────────────────
export function Card({ children, className = '', onClick, hover = false }) {
  return (
    <div
      className={`${styles.card} ${hover ? styles.cardHover : ''} ${className}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {children}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={`${styles.modal} ${styles[`modal-${size}`]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  )
}

// ── Confirm Dialog ────────────────────────────────────────────────
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, danger }) {
  if (!isOpen) return null
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Confirm'} size="sm">
      <p style={{ color: 'var(--text-2)', marginBottom: 20 }}>{message}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>Confirm</Button>
      </div>
    </Modal>
  )
}

// ── Stats Card ────────────────────────────────────────────────────
export function StatsCard({ label, value, icon, accent }) {
  return (
    <div className={styles.statsCard} style={{ borderColor: accent || 'var(--border)' }}>
      <div className={styles.statsIcon} style={{ background: accent ? `${accent}20` : 'var(--surface-2)', color: accent || 'var(--text-2)' }}>
        {icon}
      </div>
      <div className={styles.statsValue}>{value ?? '—'}</div>
      <div className={styles.statsLabel}>{label}</div>
    </div>
  )
}

// ── Progress Bar ──────────────────────────────────────────────────
export function ProgressBar({ value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className={styles.progressTrack}>
      <div
        className={styles.progressFill}
        style={{ width: `${pct}%`, background: color || 'var(--accent)' }}
      />
    </div>
  )
}
