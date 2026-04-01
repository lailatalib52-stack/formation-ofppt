import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { GraduationCap, Eye, EyeOff, Loader2 } from 'lucide-react'
import { authService } from '../../services/services'
import { useAuthStore } from '../../store/authStore'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/helpers'

export default function LoginPage() {
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()
  const setAuth = useAuthStore(s => s.setAuth)
  const navigate = useNavigate()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await authService.login(data)
      setAuth(res.data.user, res.data.token)
      toast.success('Connexion réussie !')
      navigate('/dashboard')
    } catch (err) {
      if (err.isNetworkError) {
        toast.warning(
          <div>
            <p className="font-bold">Le serveur semble injoignable.</p>
            <p className="text-xs mt-1">Vérifiez :</p>
            <ul className="text-xs list-disc ml-4 mt-1">
              <li>Que le backend Laravel est bien démarré (port 8000)</li>
              <li>La configuration CORS dans <code className="bg-orange-100 px-1">cors.php</code></li>
              <li>L'URL de l'API dans le fichier <code className="bg-orange-100 px-1">.env</code> du frontend</li>
            </ul>
          </div>, 
          { autoClose: 15000 }
        )
      } else {
        toast.error(getErrorMessage(err))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-primary-600 px-8 py-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <GraduationCap size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">OFPPT</h1>
            <p className="text-primary-200 text-sm mt-1">Plateforme Formation Continue</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Connexion</h2>
            <p className="text-sm text-gray-500 mb-6">Accédez à votre espace de gestion</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="form-group">
                <label className="form-label">Adresse e-mail</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="votre@email.ma"
                  {...register('email', {
                    required: 'Email requis',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email invalide' }
                  })}
                />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="form-input pr-10"
                    placeholder="••••••••"
                    {...register('password', { required: 'Mot de passe requis' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="form-error">{errors.password.message}</p>}
              </div>

              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">
                  Mot de passe oublié ?
                </Link>
              </div>

              <button type="submit" className="btn-primary w-full justify-center py-3" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-primary-600 font-medium hover:underline">S'inscrire</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-white/60 text-xs mt-4">
          © {new Date().getFullYear()} OFPPT — Tous droits réservés
        </p>
      </div>
    </div>
  )
}
