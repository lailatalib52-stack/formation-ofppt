import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Activity, Play, CheckCircle, XCircle } from 'lucide-react'
import {
  actionService, themeService, entrepriseService, etablissementService
} from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, Pagination, TableActions,
  PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { formatDate, formatCurrency, getErrorMessage, EXERCICE_OPTIONS } from '../../utils/helpers'

const STATUS_MAP = {
  0: { label: 'Planifiée',  className: 'badge-info' },
  1: { label: 'En cours',   className: 'badge-warning' },
  2: { label: 'Terminée',   className: 'badge-success' },
  3: { label: 'Annulée',    className: 'badge-danger' },
}

export default function ActionsPage() {
  const qc = useQueryClient()
  const [page, setPage]       = useState(1)
  const [exercice, setExercice] = useState(new Date().getFullYear())
  const [statusFilter, setStatus] = useState('')
  const [modal, setModal]     = useState(false)
  const [editItem, setEdit]   = useState(null)
  const [confirmItem, setConfirm] = useState(null) // { action, item }

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['actions', page, exercice, statusFilter],
    queryFn: () => actionService.getAll({ page, exercice, status: statusFilter, per_page: 15 }).then(r => r.data),
  })

  const { data: themes } = useQuery({
    queryKey: ['themes-all'],
    queryFn: () => themeService.getAll({ per_page: 200 }).then(r => r.data?.data || []),
  })
  const { data: entreprises } = useQuery({
    queryKey: ['entreprises-all'],
    queryFn: () => entrepriseService.getAll({ per_page: 200 }).then(r => r.data?.data || []),
  })
  const { data: efps } = useQuery({
    queryKey: ['etablissements-all'],
    queryFn: () => etablissementService.getAll({ per_page: 200 }).then(r => r.data?.data || []),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? actionService.update(editItem.id, d) : actionService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Action mise à jour' : 'Action créée')
      qc.invalidateQueries(['actions'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const statusMutation = useMutation({
    mutationFn: ({ action, id }) => {
      if (action === 'demarrer') return actionService.demarrer(id)
      if (action === 'terminer') return actionService.terminer(id)
      if (action === 'annuler')  return actionService.annuler(id)
    },
    onSuccess: (_, vars) => {
      const msgs = { demarrer: 'Action démarrée', terminer: 'Action terminée', annuler: 'Action annulée' }
      toast.success(msgs[vars.action])
      qc.invalidateQueries(['actions'])
      setConfirm(null)
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const openCreate = () => { setEdit(null); reset({ exercice }); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset({ ...item, themes_id: item.themes_id, entreprises_id: item.entreprises_id, etablissements_id: item.etablissements_id, date_debut: item.date_debut?.slice(0,10), date_fin: item.date_fin?.slice(0,10) }); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Actions de formation</h1>
          <p className="page-subtitle">Suivi de la réalisation des formations</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Nouvelle action
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <select className="form-select w-32" value={exercice} onChange={e => { setExercice(Number(e.target.value)); setPage(1) }}>
          {EXERCICE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="form-select w-40" value={statusFilter} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">Tous les statuts</option>
          {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} action(s)</span>
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={Activity} title="Aucune action de formation"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Créer une action</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Thème</th>
                      <th>Entreprise</th>
                      <th>Établissement</th>
                      <th>Date début</th>
                      <th>Date fin</th>
                      <th>Prix réel</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => {
                      const st = STATUS_MAP[item.status] || STATUS_MAP[0]
                      return (
                        <tr key={item.id}>
                          <td className="font-mono text-xs text-gray-400">#{item.id}</td>
                          <td>
                            <p className="font-medium text-sm">{item.theme?.intitule_theme || `Thème #${item.id_theme}`}</p>
                          </td>
                          <td className="text-sm">{item.entreprise?.raison || '—'}</td>
                          <td className="text-sm text-gray-500">{item.etablissement?.nom_efp || '—'}</td>
                          <td className="text-sm">{formatDate(item.date_debut)}</td>
                          <td className="text-sm">{formatDate(item.date_fin)}</td>
                          <td className="text-sm">{item.prix_reel ? formatCurrency(item.prix_reel) : '—'}</td>
                          <td><span className={st.className}>{st.label}</span></td>
                          <td>
                            <div className="flex items-center gap-1">
                              <TableActions onEdit={() => openEdit(item)} />
                              {item.status === 0 && (
                                <button onClick={() => setConfirm({ action: 'demarrer', item })}
                                  className="p-1.5 hover:bg-green-50 text-green-600 rounded" title="Démarrer">
                                  <Play size={14} />
                                </button>
                              )}
                              {item.status === 1 && (
                                <button onClick={() => setConfirm({ action: 'terminer', item })}
                                  className="p-1.5 hover:bg-blue-50 text-blue-600 rounded" title="Terminer">
                                  <CheckCircle size={14} />
                                </button>
                              )}
                              {item.status < 2 && (
                                <button onClick={() => setConfirm({ action: 'annuler', item })}
                                  className="p-1.5 hover:bg-red-50 text-red-500 rounded" title="Annuler">
                                  <XCircle size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination meta={data} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Modal */}
      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); reset() }}
        title={editItem ? 'Modifier l\'action' : 'Nouvelle action de formation'} size="lg">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <FormRow>
              <SelectField label="Exercice" name="exercice" register={register} required error={errors.exercice}
                options={EXERCICE_OPTIONS} />
              <InputField label="Prix réel (MAD)" name="prix_reel" type="number" register={register} error={errors.prix_reel} />
            </FormRow>
            <SelectField label="Thème de formation" name="themes_id" register={register} required error={errors.themes_id}
              options={themes?.map(t => ({ value: t.id, label: t.intitule_theme })) || []} />
            <SelectField label="Entreprise" name="entreprises_id" register={register} required error={errors.entreprises_id}
              options={entreprises?.map(e => ({ value: e.id, label: e.raison })) || []} />
            <SelectField label="Établissement" name="etablissements_id" register={register} required error={errors.etablissements_id}
              options={efps?.map(e => ({ value: e.id, label: e.nom_efp })) || []} />
            <FormRow>
              <InputField label="Date de début" name="date_debut" type="date" register={register} required error={errors.date_debut} />
              <InputField label="Date de fin" name="date_fin" type="date" register={register} required error={errors.date_fin} />
            </FormRow>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => { setModal(false); setEdit(null); reset() }}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm status change */}
      <ConfirmDialog
        open={!!confirmItem}
        onClose={() => setConfirm(null)}
        onConfirm={() => statusMutation.mutate({ action: confirmItem.action, id: confirmItem.item.id })}
        loading={statusMutation.isPending}
        variant={confirmItem?.action === 'annuler' ? 'danger' : 'warning'}
        title={{
          demarrer: 'Démarrer l\'action',
          terminer: 'Terminer l\'action',
          annuler:  'Annuler l\'action',
        }[confirmItem?.action]}
        message={{
          demarrer: 'Confirmer le démarrage de cette action de formation ?',
          terminer: 'Confirmer la clôture de cette action de formation ?',
          annuler:  'Êtes-vous sûr de vouloir annuler cette action ?',
        }[confirmItem?.action]}
      />
    </div>
  )
}
