import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Layers } from 'lucide-react'
import { domaineService } from '../../services/services'
import { toast } from 'react-toastify'
import { Modal, ConfirmDialog, TableActions, PageLoader, EmptyState } from '../../components/common'
import { getErrorMessage } from '../../utils/helpers'

export default function DomainesPage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['domaines'],
    queryFn: () => domaineService.getAll({ per_page: 100 }).then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? domaineService.update(editItem.id, d) : domaineService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Domaine mis à jour' : 'Domaine créé')
      qc.invalidateQueries(['domaines'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => domaineService.delete(id),
    onSuccess: () => { toast.success('Domaine supprimé'); qc.invalidateQueries(['domaines']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const items = Array.isArray(data) ? data : data?.data || []
  const openCreate = () => { setEdit(null); reset({ status: 1 }); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Domaines de formation</h1>
          <p className="page-subtitle">Catégories thématiques de l'offre de formation</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Nouveau domaine</button>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!items.length ? (
              <EmptyState icon={Layers} title="Aucun domaine"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Nom du domaine</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id}>
                        <td className="text-gray-400 text-xs">#{item.id}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary-500" />
                            <span className="font-medium">{item.nom_domaine}</span>
                          </div>
                        </td>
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
          </>
        )}
      </div>

      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); reset() }}
        title={editItem ? 'Modifier le domaine' : 'Nouveau domaine'} size="sm">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <div className="form-group">
              <label className="form-label">Nom du domaine <span className="text-red-500">*</span></label>
              <input className="form-input" {...register('nom_domaine', { required: 'Requis' })}
                placeholder="Ex: Digital & Technologies de l'Information" />
              {errors.nom_domaine && <p className="form-error">{errors.nom_domaine.message}</p>}
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="status" className="w-4 h-4" {...register('status')} defaultChecked />
              <label htmlFor="status" className="text-sm font-medium text-gray-700">Actif</label>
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
        title="Supprimer le domaine" message={`Supprimer "${delItem?.nom_domaine}" ? Cette action supprimera aussi les thèmes associés.`} />
    </div>
  )
}
