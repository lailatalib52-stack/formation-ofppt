import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Calendar, Building, Briefcase, User, DollarSign, Users } from 'lucide-react'
import { planService } from '../../services/services'
import { PageLoader } from '../../components/common'
import { formatDate, formatCurrency } from '../../utils/helpers'

const STATUS_MAP = {
  0: { label: 'Planifié',  className: 'badge-info' },
  1: { label: 'En cours',  className: 'badge-warning' },
  2: { label: 'Terminé',   className: 'badge-success' },
  3: { label: 'Annulé',    className: 'badge-danger' },
}

export default function PlanDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: plan, isLoading } = useQuery({
    queryKey: ['plan', id],
    queryFn: () => planService.getById(id).then(r => r.data),
  })

  if (isLoading) return <PageLoader />
  if (!plan) return <div className="text-center py-20 text-gray-400">Plan introuvable</div>

  const st = STATUS_MAP[plan.status] || STATUS_MAP[0]

  return (
    <div className="space-y-5 animate-fadeIn max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary btn-sm">
          <ArrowLeft size={14} /> Retour
        </button>
        <div className="flex-1">
          <h1 className="page-title">{plan.theme?.intitule_theme}</h1>
          <p className="page-subtitle">Plan #{plan.id} — Exercice {plan.exercice}</p>
        </div>
        <span className={st.className}>{st.label}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Main info */}
        <div className="card p-6 space-y-4">
          <h3 className="font-bold text-gray-900 mb-3">Informations du plan</h3>
          {[
            { icon: Briefcase, label: 'Entreprise', value: plan.entreprise?.raison },
            { icon: Building,  label: 'Établissement', value: plan.etablissement?.nom_efp },
            { icon: Building,  label: 'Région', value: plan.etablissement?.region?.nom_region },
            { icon: Calendar,  label: 'Date prévisionnelle', value: formatDate(plan.date_debut_previsionnelle) },
            { icon: Users,     label: 'Nb groupes', value: plan.nombre_groupes },
            { icon: Users,     label: 'Participants max', value: plan.nbparticipantsmax },
            { icon: Calendar,  label: 'Durée (jours)', value: plan.nbjours },
            { icon: DollarSign,label: 'Coût prévisionnel', value: formatCurrency(plan.cout_previsionnel) },
          ].map(({ icon: Icon, label, value }) => value && (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={15} className="text-gray-500" />
              </div>
              <div className="flex-1 flex justify-between">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm font-semibold text-gray-800">{value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Theme info */}
        <div className="space-y-4">
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-3">Thème de formation</h3>
            <div className="space-y-2">
              <p className="font-semibold text-primary-700">{plan.theme?.intitule_theme}</p>
              <span className="badge-info">{plan.theme?.domaine?.nom_domaine}</span>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>{plan.theme?.duree_formation} jour(s)</span>
                {plan.theme?.nb_participants_max && <span>Max {plan.theme.nb_participants_max} participants</span>}
              </div>
              {plan.theme?.objectifs && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                  {plan.theme.objectifs}
                </div>
              )}
            </div>
          </div>

          {/* Intervenant */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <User size={16} className="text-primary-600" /> Intervenant assigné
            </h3>
            {plan.intervenant ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                  {plan.intervenant.prenom?.[0]}{plan.intervenant.nom?.[0]}
                </div>
                <div>
                  <p className="font-semibold">{plan.intervenant.prenom} {plan.intervenant.nom}</p>
                  <p className="text-xs text-gray-400">{plan.intervenant.email}</p>
                  <span className={plan.intervenant.type === 'interne' ? 'badge-success' : 'badge-info'}>
                    {plan.intervenant.type}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">Aucun intervenant affecté</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions liées */}
      {plan.actions?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800">Actions de formation liées</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date début</th>
                  <th>Date fin</th>
                  <th>Prix réel</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {plan.actions.map(a => {
                  const s = STATUS_MAP[a.status] || STATUS_MAP[0]
                  return (
                    <tr key={a.id}>
                      <td className="font-mono text-xs text-gray-400">#{a.id}</td>
                      <td>{formatDate(a.date_debut)}</td>
                      <td>{formatDate(a.date_fin)}</td>
                      <td>{a.prix_reel ? formatCurrency(a.prix_reel) : '—'}</td>
                      <td><span className={s.className}>{s.label}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
