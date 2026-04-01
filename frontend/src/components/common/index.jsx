import { X, AlertTriangle, Loader2, Search, ChevronLeft, ChevronRight, Eye, Pencil, Trash2, Plus, MoreVertical } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'

// ─── Modal ────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null
  const sizeMap = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal w-full ${sizeMap[size]} animate-fadeIn`}>
        <div className="modal-header">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Confirm Dialog ───────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, loading, variant = 'danger' }) {
  if (!open) return null
  const btnClass = variant === 'danger' ? 'btn-danger' : 'btn-warning'
  return (
    <div className="modal-overlay">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeIn">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="text-red-600" size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-500">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary" disabled={loading}>Annuler</button>
          <button onClick={onConfirm} className={btnClass} disabled={loading}>
            {loading ? <Loader2 size={14} className="animate-spin" /> : null}
            Confirmer
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Spinner ──────────────────────────────────────────────────
export function Spinner({ size = 20, className = '' }) {
  return <Loader2 size={size} className={`animate-spin text-primary-600 ${className}`} />
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner size={32} />
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <Icon size={28} className="text-gray-400" />
        </div>
      )}
      <p className="text-lg font-semibold text-gray-700">{title}</p>
      {description && <p className="text-sm text-gray-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ─── Search Input ─────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="form-input pl-9"
      />
    </div>
  )
}

// ─── Pagination ───────────────────────────────────────────────
export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null
  const { current_page, last_page, from, to, total } = meta
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
      <p className="text-sm text-gray-500">
        Affichage {from}–{to} sur {total} résultats
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(current_page - 1)}
          disabled={current_page === 1}
          className="btn-secondary btn-sm"
        >
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: Math.min(5, last_page) }, (_, i) => {
          let page = i + 1
          if (last_page > 5 && current_page > 3) page = current_page - 2 + i
          if (page > last_page) return null
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={page === current_page ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            >
              {page}
            </button>
          )
        })}
        <button
          onClick={() => onPageChange(current_page + 1)}
          disabled={current_page === last_page}
          className="btn-secondary btn-sm"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

// ─── Table Actions ────────────────────────────────────────────
export function TableActions({ onView, onEdit, onDelete }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 hover:bg-gray-100 text-gray-500 rounded-lg transition-colors focus:outline-none"
        title="Actions"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-36 rounded-xl bg-white shadow-lg border border-gray-100 z-50 py-1 animate-fadeIn origin-top-right">
          {onView && (
            <button
              onClick={() => { onView(); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Eye size={14} /> Voir
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => { onEdit(); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-amber-50 hover:text-amber-600 transition-colors"
            >
              <Pencil size={14} /> Modifier
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => { onDelete(); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 mt-1"
            >
              <Trash2 size={14} /> Supprimer
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Status Badge ─────────────────────────────────────────────
export function StatusBadge({ status, map }) {
  const item = map[status] ?? { label: 'Inconnu', className: 'badge-gray' }
  return <span className={item.className}>{item.label}</span>
}

// ─── Form Row ─────────────────────────────────────────────────
export function FormRow({ cols = 2, children }) {
  return <div className={`grid grid-cols-1 md:grid-cols-${cols} gap-4`}>{children}</div>
}

// ─── Select Field ─────────────────────────────────────────────
export function SelectField({ label, name, register, error, options, required, placeholder = 'Sélectionner...' }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      <select className="form-select" {...(register ? register(name) : {})}>
        <option value="">{placeholder}</option>
        {options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="form-error">{error.message}</p>}
    </div>
  )
}

// ─── Input Field ──────────────────────────────────────────────
export function InputField({ label, name, register, error, required, type = 'text', placeholder, ...rest }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      <input
        type={type}
        placeholder={placeholder}
        className="form-input"
        {...(register ? register(name) : {})}
        {...rest}
      />
      {error && <p className="form-error">{error.message}</p>}
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────────
export function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', loading }) {
  const colors = {
    blue:   { bg: 'bg-blue-50',   icon: 'bg-blue-100 text-blue-600' },
    green:  { bg: 'bg-green-50',  icon: 'bg-green-100 text-green-600' },
    orange: { bg: 'bg-orange-50', icon: 'bg-orange-100 text-orange-600' },
    red:    { bg: 'bg-red-50',    icon: 'bg-red-100 text-red-600' },
    purple: { bg: 'bg-purple-50', icon: 'bg-purple-100 text-purple-600' },
  }
  const c = colors[color] || colors.blue
  return (
    <div className={`card p-5 ${c.bg} min-h-[120px]`}>
      {loading ? (
        <div className="flex flex-col gap-2 animate-pulse">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-8 w-16 bg-gray-300 rounded"></div>
          <div className="h-3 w-32 bg-gray-200 rounded"></div>
        </div>
      ) : (
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {value !== undefined && value !== null ? value : '0'}
            </p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          </div>
          {Icon && (
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.icon}`}>
              <Icon size={22} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
