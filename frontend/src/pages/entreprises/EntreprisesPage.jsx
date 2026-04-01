import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Briefcase } from 'lucide-react'
import { entrepriseService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField
} from '../../components/common'
import { getErrorMessage } from '../../utils/helpers'

export default function EntreprisesPage() {
  const qc = useQueryClient()
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['entreprises', page, search],
    queryFn: () => entrepriseService.getAll({ page, search, per_page: 15 }).then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? entrepriseService.update(editItem.id, d) : entrepriseService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Entreprise mise à jour' : 'Entreprise créée')
      qc.invalidateQueries(['entreprises'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => entrepriseService.delete(id),
    onSuccess: () => { toast.success('Entreprise supprimée'); qc.invalidateQueries(['entreprises']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const openCreate = () => { setEdit(null); reset({ status: 1 }); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Entreprises</h1>
          <p className="page-subtitle">Gestion des entreprises clientes</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Nouvelle entreprise</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Rechercher une entreprise..." className="w-80" />
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} entreprise(s)</span>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={Briefcase} title="Aucune entreprise"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Raison sociale</th>
                      <th>Email</th>
                      <th>Représentant</th>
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
                            <div className="w-8 h-8 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {item.raison?.[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{item.raison}</p>
                              {item.site && <a href={item.site} target="_blank" rel="noreferrer" className="text-xs text-primary-500 hover:underline">{item.site}</a>}
                            </div>
                          </div>
                        </td>
                        <td className="text-sm text-gray-500">{item.email || '—'}</td>
                        <td className="text-sm">{item.representant || '—'}</td>
                        <td className="text-sm text-gray-500">{item.telephone1 || '—'}</td>
                        <td>
                          <span className={item.status ? 'badge-success' : 'badge-gray'}>
                            {item.status ? 'Active' : 'Inactive'}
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
        title={editItem ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'} size="lg">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <FormRow>
              <InputField label="Raison sociale" name="raison" register={register} required error={errors.raison} />
              <InputField label="Email" name="email" type="email" register={register} error={errors.email} />
            </FormRow>
            <FormRow>
              <InputField label="Représentant" name="representant" register={register} error={errors.representant} />
              <InputField label="Site web" name="site" register={register} error={errors.site} placeholder="https://..." />
            </FormRow>
            <FormRow>
              <InputField label="Téléphone 1" name="telephone1" register={register} error={errors.telephone1} />
              <InputField label="Téléphone 2" name="telephone2" register={register} error={errors.telephone2} />
            </FormRow>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="status" className="w-4 h-4" {...register('status')} defaultChecked />
              <label htmlFor="status" className="text-sm font-medium text-gray-700">Entreprise active</label>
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
        title="Supprimer l'entreprise" message={`Supprimer "${delItem?.raison}" ?`} />
    </div>
  )
}
