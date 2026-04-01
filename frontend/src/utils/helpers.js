import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

export const formatDate = (date, fmt = 'dd/MM/yyyy') => {
  if (!date) return '—'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, fmt, { locale: fr })
  } catch { return date }
}

export const formatDateTime = (date) => formatDate(date, 'dd/MM/yyyy HH:mm')

export const formatCurrency = (amount) => {
  if (amount == null) return '—'
  return new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(amount)
}

export const getPlanStatus = (status) => {
  const map = {
    0: { label: 'Planifié',   className: 'badge-info' },
    1: { label: 'En cours',   className: 'badge-warning' },
    2: { label: 'Terminé',    className: 'badge-success' },
    3: { label: 'Annulé',     className: 'badge-danger' },
  }
  return map[status] ?? { label: 'Inconnu', className: 'badge-gray' }
}

export const getActionStatus = getPlanStatus

export const getNiveauBadge = (niveau) => {
  const map = {
    'débutant':      'badge-info',
    'intermédiaire': 'badge-warning',
    'expert':        'badge-success',
  }
  return map[niveau] ?? 'badge-gray'
}

export const getInitials = (name) => {
  if (!name) return '??'
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

export const debounce = (fn, ms = 300) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => fn(...args), ms)
  }
}

export const getErrorMessage = (error) => {
  // If it's the custom error object from our api interceptor
  if (error?.message) {
    // If it has a specific response data errors (Laravel validation)
    if (error.data?.errors) {
      return Object.values(error.data.errors).flat().join('\n')
    }
    return error.message
  }

  // Fallback for standard axios error objects
  if (error?.response?.data?.errors) {
    return Object.values(error.response.data.errors).flat().join('\n')
  }
  return error?.response?.data?.message || error?.message || 'Une erreur est survenue'
}

export const EXERCICE_OPTIONS = Array.from({ length: 6 }, (_, i) => {
  const y = new Date().getFullYear() - 1 + i
  return { value: y, label: String(y) }
})

export const GENRES = [
  { value: 'M', label: 'Masculin' },
  { value: 'F', label: 'Féminin' },
]

export const TYPES_INTERVENANT = [
  { value: 'interne', label: 'Interne' },
  { value: 'externe', label: 'Externe' },
]

export const NIVEAUX_DIPLOME = [
  { value: 'bac',      label: 'Bac' },
  { value: 'bac+2',    label: 'Bac+2' },
  { value: 'bac+3',    label: 'Bac+3' },
  { value: 'bac+5',    label: 'Bac+5' },
  { value: 'doctorat', label: 'Doctorat' },
]

export const NIVEAUX_COMPETENCE = [
  { value: 'débutant',      label: 'Débutant' },
  { value: 'intermédiaire', label: 'Intermédiaire' },
  { value: 'expert',        label: 'Expert' },
]
