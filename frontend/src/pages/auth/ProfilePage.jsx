// ─── ProfilePage ───────────────────────────────────────────────
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { User, Lock, Save } from 'lucide-react'
import { authService } from '../../services/services'
import { useAuthStore } from '../../store/authStore'
import { toast } from 'react-toastify'
import { getErrorMessage, getInitials } from '../../utils/helpers'
import { FormRow, InputField } from '../../components/common'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [tab, setTab] = useState('profile')

  const { register: regP, handleSubmit: submitP, formState: { errors: errP } } = useForm({
    defaultValues: {
      name: user?.name, email: user?.email,
      poste: user?.poste, departement: user?.departement,
      telephone: user?.telephone, adresse: user?.adresse,
    }
  })

  const { register: regPwd, handleSubmit: submitPwd, reset: resetPwd, formState: { errors: errPwd } } = useForm()

  const profileMutation = useMutation({
    mutationFn: (d) => authService.updateProfile(d),
    onSuccess: (res) => { updateUser(res.data.user); toast.success('Profil mis à jour') },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const pwdMutation = useMutation({
    mutationFn: (d) => authService.changePassword(d),
    onSuccess: () => { toast.success('Mot de passe modifié'); resetPwd() },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fadeIn">
      <div>
        <h1 className="page-title">Mon profil</h1>
        <p className="page-subtitle">Gérez vos informations personnelles</p>
      </div>

      {/* Avatar */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center text-2xl font-bold text-white">
          {getInitials(user?.name)}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="flex gap-2 mt-2">
            {user?.roles?.map(r => (
              <span key={r.name} className="badge-info text-xs">{r.name}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-100 flex">
          {[{ id: 'profile', icon: User, label: 'Informations' },
            { id: 'password', icon: Lock, label: 'Mot de passe' }
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <form onSubmit={submitP(d => profileMutation.mutate(d))}>
            <div className="p-6 space-y-4">
              <FormRow>
                <InputField label="Nom complet" name="name" register={regP} required error={errP.name} />
                <InputField label="Email" name="email" type="email" register={regP} required error={errP.email} />
              </FormRow>
              <FormRow>
                <InputField label="Poste" name="poste" register={regP} error={errP.poste} />
                <InputField label="Département" name="departement" register={regP} error={errP.departement} />
              </FormRow>
              <InputField label="Téléphone" name="telephone" register={regP} error={errP.telephone} />
              <div className="form-group">
                <label className="form-label">Adresse</label>
                <textarea className="form-textarea" rows={2} {...regP('adresse')} />
              </div>
            </div>
            <div className="px-6 pb-6 flex justify-end">
              <button type="submit" className="btn-primary" disabled={profileMutation.isPending}>
                <Save size={15} />
                {profileMutation.isPending ? 'Enregistrement...' : 'Sauvegarder'}
              </button>
            </div>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={submitPwd(d => pwdMutation.mutate(d))}>
            <div className="p-6 space-y-4">
              <InputField label="Mot de passe actuel" name="current_password" type="password"
                register={regPwd} required error={errPwd.current_password} />
              <InputField label="Nouveau mot de passe" name="password" type="password"
                register={regPwd} required error={errPwd.password} />
              <InputField label="Confirmation" name="password_confirmation" type="password"
                register={regPwd} required error={errPwd.password_confirmation} />
            </div>
            <div className="px-6 pb-6 flex justify-end">
              <button type="submit" className="btn-primary" disabled={pwdMutation.isPending}>
                <Lock size={15} />
                {pwdMutation.isPending ? 'Modification...' : 'Changer le mot de passe'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
