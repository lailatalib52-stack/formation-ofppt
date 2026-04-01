import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Building } from 'lucide-react'
import { etablissementService, regionService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { getErrorMessage } from '../../utils/helpers'

export default function EtablissementsPage() {
  const qc = useQueryClient()
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['etablissements', page, search],
    queryFn: () => etablissementService.getAll({ page, search, per_page: 15 }).then(r => r.data),
  })

  const { data: regions } = useQuery({
    queryKey: ['regions-all'],
    queryFn: () => regionService.getAll({ per_page: 100 }).then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? etablissementService.update(editItem.id, d) : etablissementService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Établissement mis à jour' : 'Établissement créé')
      qc.invalidateQueries(['etablissements'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => etablissementService.delete(id),
    onSuccess: () => { toast.success('Établissement supprimé'); qc.invalidateQueries(['etablissements']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const regionItems = Array.isArray(regions) ? regions : regions?.data || []
  const regionOptions = regionItems.map(r => ({ value: r.id, label: r.nom_region }))

  const openCreate = () => { setEdit(null); reset(); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Établissements</h1>
          <p className="page-subtitle">Centres de formation OFPPT</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Nouvel établissement</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Rechercher un établissement..." className="w-80" />
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} établissement(s)</span>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={Building} title="Aucun établissement"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom EFP</th>
                      <th>Région</th>
                      <th>Ville</th>
                      <th>Téléphone</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => (
                      <tr key={item.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-xs font-bold">
                              {item.nom_efp?.[0]}
                            </div>
                            <span className="font-semibold text-sm">{item.nom_efp}</span>
                          </div>
                        </td>
                        <td><span className="badge-info">{item.region?.nom_region || '—'}</span></td>
                        <td className="text-sm text-gray-600">{item.ville || '—'}</td>
                        <td className="text-sm text-gray-500">{item.tel || '—'}</td>
                        <td>
                          <span className={item.status === 'actif' ? 'badge-success' : 'badge-gray'}>
                            {item.status || 'actif'}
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

      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); reset() }}
        title={editItem ? 'Modifier l\'établissement' : 'Nouvel établissement'} size="md">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Nom de l'EFP" name="nom_efp" register={register} required error={errors.nom_efp} placeholder="ISTA HAY RIAD" />
            <SelectField label="Région" name="regions_id" register={register} required error={errors.regions_id} options={regionOptions} />
            <FormRow>
              <InputField label="Ville" name="ville" register={register} error={errors.ville} />
              <InputField label="Téléphone" name="tel" register={register} error={errors.tel} />
            </FormRow>
            <div className="form-group">
              <label className="form-label">Adresse</label>
              <textarea className="form-textarea" rows={2} {...register('adresse')} />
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
        title="Supprimer l'établissement" message={`Supprimer "${delItem?.nom_efp}" ?`} />
    </div>
  )
}
