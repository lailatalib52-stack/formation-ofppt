import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, ClipboardList, XCircle } from 'lucide-react'
import {
  planService, themeService, entrepriseService,
  etablissementService, intervenantService
} from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { formatDate, formatCurrency, getPlanStatus, getErrorMessage, EXERCICE_OPTIONS } from '../../utils/helpers'

const STATUS_MAP = {
  0: { label: 'Planifié',  className: 'badge-info' },
  1: { label: 'En cours',  className: 'badge-warning' },
  2: { label: 'Terminé',   className: 'badge-success' },
  3: { label: 'Annulé',    className: 'badge-danger' },
}

export default function PlansPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [exercice, setExercice] = useState(new Date().getFullYear())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatus] = useState('')
  const [modal, setModal] = useState(null) // 'create' | 'affecter'
  const [editItem, setEdit] = useState(null)
  const [affecterItem, setAffecter] = useState(null)
  const [cancelItem, setCancel] = useState(null)
  const [selectedIntervenant, setSelectedIntervenant] = useState('')

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['plans', page, exercice, statusFilter],
    queryFn: () => planService.getAll({ page, exercice, status: statusFilter, per_page: 15 }).then(r => r.data),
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

  const { data: intervenants } = useQuery({
    queryKey: ['intervenants-disponibles', affecterItem?.themes_id],
    queryFn: () => affecterItem ? intervenantService.getDisponibles(affecterItem.themes_id).then(r => r.data) : null,
    enabled: !!affecterItem,
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? planService.update(editItem.id, d) : planService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Plan mis à jour' : 'Plan créé')
      qc.invalidateQueries(['plans'])
      setModal(null); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => planService.annuler(id),
    onSuccess: () => { toast.success('Plan annulé'); qc.invalidateQueries(['plans']); setCancel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const affecterMutation = useMutation({
    mutationFn: ({ id, intervenant_id }) => planService.affecterIntervenant(id, { intervenant_id }),
    onSuccess: () => {
      toast.success('Intervenant affecté')
      qc.invalidateQueries(['plans'])
      setAffecter(null)
      setSelectedIntervenant('')
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const openCreate = () => { setEdit(null); reset({ exercice }); setModal('create') }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal('create') }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Plans de formation</h1>
          <p className="page-subtitle">Planification des formations par entreprise</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Nouveau plan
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
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} plan(s)</span>
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={ClipboardList} title="Aucun plan de formation"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Créer un plan</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Thème</th>
                      <th>Entreprise</th>
                      <th>Établissement</th>
                      <th>Date prévisionnelle</th>
                      <th>Nb groupes</th>
                      <th>Intervenant</th>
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
                            <div>
                              <p className="font-medium text-sm">{item.theme?.intitule_theme}</p>
                              <p className="text-xs text-gray-400">{item.theme?.domaine?.nom_domaine}</p>
                            </div>
                          </td>
                          <td className="text-sm">{item.entreprise?.raison}</td>
                          <td className="text-sm text-gray-500">{item.etablissement?.nom_efp}</td>
                          <td className="text-sm">{formatDate(item.date_debut_previsionnelle)}</td>
                          <td className="text-center">{item.nombre_groupes || 1}</td>
                          <td>
                            {item.intervenant
                              ? <span className="text-sm font-medium text-green-700">{item.intervenant.prenom} {item.intervenant.nom}</span>
                              : <button onClick={() => setAffecter(item)} className="text-xs text-primary-600 hover:underline">Affecter</button>
                            }
                          </td>
                          <td><span className={st.className}>{st.label}</span></td>
                          <td>
                            <div className="flex items-center gap-1">
                              <TableActions
                                onView={() => navigate(`/plans/${item.id}`)}
                                onEdit={() => item.status < 2 && openEdit(item)}
                              />
                              {item.status < 2 && (
                                <button onClick={() => setCancel(item)}
                                  className="p-1.5 hover:bg-red-50 text-red-500 rounded" title="Annuler">
                                  <XCircle size={15} />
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

      {/* Modal Create/Edit */}
      <Modal open={modal === 'create'} onClose={() => { setModal(null); setEdit(null); reset() }}
        title={editItem ? 'Modifier le plan' : 'Nouveau plan de formation'} size="lg">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <FormRow>
              <SelectField label="Exercice" name="exercice" register={register} required error={errors.exercice}
                options={EXERCICE_OPTIONS} />
              <SelectField label="Nombre de groupes" name="nombre_groupes" register={register} required error={errors.nombre_groupes}
                options={[1,2,3,4,5].map(n => ({ value: n, label: `${n} groupe(s)` }))} />
            </FormRow>
            <SelectField label="Thème de formation" name="themes_id" register={register} required error={errors.themes_id}
              options={themes?.map(t => ({ value: t.id, label: t.intitule_theme })) || []} />
            <SelectField label="Entreprise" name="entreprises_id" register={register} required error={errors.entreprises_id}
              options={entreprises?.map(e => ({ value: e.id, label: e.raison })) || []} />
            <SelectField label="Établissement" name="etablissements_id" register={register} required error={errors.etablissements_id}
              options={efps?.map(e => ({ value: e.id, label: e.nom_efp })) || []} />
            <FormRow>
              <InputField label="Nb jours" name="nbjours" type="number" register={register} error={errors.nbjours} />
              <InputField label="Nb participants max" name="nbparticipantsmax" type="number" register={register} error={errors.nbparticipantsmax} />
            </FormRow>
            <FormRow>
              <InputField label="Coût prévisionnel (MAD)" name="cout_previsionnel" type="number" register={register} error={errors.cout_previsionnel} />
              <InputField label="Date de démarrage prévisionnelle" name="date_debut_previsionnelle" type="date" register={register} error={errors.date_debut_previsionnelle} />
            </FormRow>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => { setModal(null); setEdit(null); reset() }}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Affecter Intervenant */}
      <Modal open={!!affecterItem} onClose={() => { setAffecter(null); setSelectedIntervenant('') }}
        title="Affecter un intervenant" size="sm">
        <div className="modal-body space-y-4">
          <p className="text-sm text-gray-600">
            Plan: <strong>{affecterItem?.theme?.intitule_theme}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">Choisir un intervenant disponible</label>
            <select className="form-select" value={selectedIntervenant} onChange={e => setSelectedIntervenant(e.target.value)}>
              <option value="">Sélectionner...</option>
              {intervenants?.map(i => (
                <option key={i.id} value={i.id}>{i.prenom} {i.nom} ({i.type})</option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={() => setAffecter(null)}>Annuler</button>
          <button className="btn-primary" disabled={!selectedIntervenant || affecterMutation.isPending}
            onClick={() => affecterMutation.mutate({ id: affecterItem.id, intervenant_id: selectedIntervenant })}>
            Affecter
          </button>
        </div>
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={!!cancelItem}
        onClose={() => setCancel(null)}
        onConfirm={() => cancelMutation.mutate(cancelItem.id)}
        loading={cancelMutation.isPending}
        title="Annuler le plan"
        message={`Êtes-vous sûr de vouloir annuler ce plan de formation ?`}
        variant="warning"
      />
    </div>
  )
}
