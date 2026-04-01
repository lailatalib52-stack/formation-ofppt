import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { GraduationCap, Loader2 } from 'lucide-react'
import { authService } from '../../services/services'
import { useAuthStore } from '../../store/authStore'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/helpers'

const ROLES = [
  { value: 'central',    label: 'Gestionnaire Central' },
  { value: 'regional',   label: 'Gestionnaire Régional' },
  { value: 'local',      label: 'Gestionnaire Local' },
  { value: 'entreprise', label: 'Entreprise' },
]

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const setAuth = useAuthStore(s => s.setAuth)
  const navigate = useNavigate()
  const pwd = watch('password')

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authService.register(data)
      setAuth(res.data.user, res.data.token)
      toast.success('Compte créé avec succès !')
      navigate('/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-primary-600 px-8 py-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-3">
              <GraduationCap size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Créer un compte</h1>
            <p className="text-primary-200 text-xs mt-1">OFPPT — Formation Continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="px-8 py-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Nom complet <span className="text-red-500">*</span></label>
                <input className="form-input" {...register('name', { required: 'Requis' })} />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Rôle <span className="text-red-500">*</span></label>
                <select className="form-select" {...register('role', { required: 'Requis' })}>
                  <option value="">Sélectionner...</option>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                {errors.role && <p className="form-error">{errors.role.message}</p>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email <span className="text-red-500">*</span></label>
              <input type="email" className="form-input"
                {...register('email', { required: 'Requis', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email invalide' } })} />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Mot de passe <span className="text-red-500">*</span></label>
                <input type="password" className="form-input"
                  {...register('password', { required: 'Requis', minLength: { value: 8, message: 'Min. 8 caractères' } })} />
                {errors.password && <p className="form-error">{errors.password.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirmation <span className="text-red-500">*</span></label>
                <input type="password" className="form-input"
                  {...register('password_confirmation', {
                    required: 'Requis',
                    validate: v => v === pwd || 'Les mots de passe ne correspondent pas'
                  })} />
                {errors.password_confirmation && <p className="form-error">{errors.password_confirmation.message}</p>}
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-3" disabled={loading}>
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>

            <p className="text-center text-sm text-gray-500">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">Se connecter</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
