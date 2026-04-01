import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Map } from 'lucide-react'
import { regionService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField
} from '../../components/common'
import { getErrorMessage } from '../../utils/helpers'

export default function RegionsPage() {
  const qc = useQueryClient()
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['regions', page, search],
    queryFn: () => regionService.getAll({ page, search, per_page: 15 }).then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? regionService.update(editItem.id, d) : regionService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Région mise à jour' : 'Région créée')
      qc.invalidateQueries(['regions'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => regionService.delete(id),
    onSuccess: () => { toast.success('Région supprimée'); qc.invalidateQueries(['regions']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const openCreate = () => { setEdit(null); reset(); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Régions</h1>
          <p className="page-subtitle">Gestion des régions administratives</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Nouvelle région</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Rechercher une région..." className="w-80" />
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} région(s)</span>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={Map} title="Aucune région"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Nom de la région</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => (
                      <tr key={item.id}>
                        <td className="text-gray-400 text-xs">#{item.id}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center text-xs font-bold">
                              {item.nom_region?.[0]}
                            </div>
                            <span className="font-semibold text-sm">{item.nom_region}</span>
                          </div>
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
        title={editItem ? 'Modifier la région' : 'Nouvelle région'} size="sm">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Nom de la région" name="nom_region" register={register} required error={errors.nom_region} placeholder="Ex: Casablanca-Settat" />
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
        title="Supprimer la région" message={`Supprimer "${delItem?.nom_region}" ?`} />
    </div>
  )
}
