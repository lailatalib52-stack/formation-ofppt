import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, BookOpen } from 'lucide-react'
import { themeService, domaineService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { getErrorMessage } from '../../utils/helpers'

export default function ThemesPage() {
  const qc = useQueryClient()
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['themes', page, search],
    queryFn: () => themeService.getAll({ page, search, per_page: 15 }).then(r => r.data),
  })

  const { data: domaines } = useQuery({
    queryKey: ['domaines-all'],
    queryFn: () => domaineService.getAll({ per_page: 100 }).then(r => r.data?.data || r.data || []),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? themeService.update(editItem.id, d) : themeService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Thème mis à jour' : 'Thème créé')
      qc.invalidateQueries(['themes'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => themeService.delete(id),
    onSuccess: () => { toast.success('Thème supprimé'); qc.invalidateQueries(['themes']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const domaineOptions = (Array.isArray(domaines) ? domaines : domaines?.data || [])
    .map(d => ({ value: d.id, label: d.nom_domaine }))

  const openCreate = () => { setEdit(null); reset({ status: true }); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Offre de formation</h1>
          <p className="page-subtitle">Catalogue des thèmes de formation disponibles</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Nouveau thème
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Rechercher un thème..." className="w-80" />
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} thème(s)</span>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={BookOpen} title="Aucun thème"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Intitulé</th>
                      <th>Domaine</th>
                      <th>Durée (jours)</th>
                      <th>Nb participants max</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => (
                      <tr key={item.id}>
                        <td>
                          <p className="font-medium">{item.intitule_theme}</p>
                          {item.objectifs && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{item.objectifs}</p>}
                        </td>
                        <td>
                          <span className="badge-info">{item.domaine?.nom_domaine}</span>
                        </td>
                        <td className="text-center font-semibold">{item.duree_formation}</td>
                        <td className="text-center">{item.nb_participants_max || '—'}</td>
                        <td>
                          <span className={item.status ? 'badge-success' : 'badge-gray'}>
                            {item.status ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td>
                          <TableActions onEdit={() => openEdit(item)} onDelete={() => setDel(item)} />
                        </td>
                      </tr>
                    ))}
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
        title={editItem ? 'Modifier le thème' : 'Nouveau thème de formation'} size="md">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Intitulé du thème" name="intitule_theme" register={register}
              required error={errors.intitule_theme} placeholder="Ex: Cybersécurité et Protection des Données" />
            <SelectField label="Domaine" name="domaines_id" register={register}
              required error={errors.domaines_id} options={domaineOptions} />
            <FormRow>
              <InputField label="Durée (jours)" name="duree_formation" type="number"
                register={register} required error={errors.duree_formation} />
              <InputField label="Nb participants max" name="nb_participants_max" type="number"
                register={register} error={errors.nb_participants_max} />
            </FormRow>
            <div className="form-group">
              <label className="form-label">Objectifs de la formation</label>
              <textarea className="form-textarea" rows={3} {...register('objectifs')}
                placeholder="Décrivez les objectifs pédagogiques..." />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="status" className="w-4 h-4" {...register('status')} defaultChecked />
              <label htmlFor="status" className="text-sm font-medium text-gray-700">Actif dans l'offre</label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => { setModal(false); setEdit(null); reset() }}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!delItem} onClose={() => setDel(null)}
        onConfirm={() => deleteMutation.mutate(delItem.id)} loading={deleteMutation.isPending}
        title="Supprimer le thème" message={`Supprimer "${delItem?.intitule_theme}" ?`} />
    </div>
  )
}
