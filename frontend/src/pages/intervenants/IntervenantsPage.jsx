import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, UserCheck, Filter } from 'lucide-react'
import { intervenantService, etablissementService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { formatDate, getErrorMessage, GENRES, TYPES_INTERVENANT, NIVEAUX_DIPLOME } from '../../utils/helpers'

export default function IntervenantsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [search, setSearch]   = useState('')
  const [page, setPage]       = useState(1)
  const [typeFilter, setType] = useState('')
  const [modalOpen, setModal] = useState(false)
  const [editItem, setEdit]   = useState(null)
  const [deleteItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['intervenants', page, search, typeFilter],
    queryFn: () => intervenantService.getAll({ page, search, type: typeFilter, per_page: 15 }).then(r => r.data),
  })

  const { data: efps } = useQuery({
    queryKey: ['etablissements-all'],
    queryFn: () => etablissementService.getAll({ per_page: 100 }).then(r => r.data?.data || []),
  })

  const saveMutation = useMutation({
    mutationFn: (form) => editItem
      ? intervenantService.update(editItem.id, form)
      : intervenantService.create(form),
    onSuccess: () => {
      toast.success(editItem ? 'Intervenant mis à jour' : 'Intervenant créé')
      qc.invalidateQueries(['intervenants'])
      closeModal()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => intervenantService.delete(id),
    onSuccess: () => {
      toast.success('Intervenant supprimé')
      qc.invalidateQueries(['intervenants'])
      setDel(null)
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  const openCreate = () => { setEdit(null); reset({}); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset(item); setModal(true) }
  const closeModal = () => { setModal(false); setEdit(null); reset({}) }

  const efpOptions = efps?.map(e => ({ value: e.id, label: e.nom_efp })) || []

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Intervenants</h1>
          <p className="page-subtitle">Gestion des intervenants et leurs compétences</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Nouvel intervenant
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="p-4 flex flex-wrap gap-3 items-center">
          <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
            placeholder="Rechercher par nom, matricule..." className="w-72" />
          <select className="form-select w-40" value={typeFilter}
            onChange={e => { setType(e.target.value); setPage(1) }}>
            <option value="">Tous les types</option>
            <option value="interne">Interne</option>
            <option value="externe">Externe</option>
          </select>
          <span className="text-sm text-gray-400 ml-auto">
            {data?.total ?? 0} intervenant(s)
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={UserCheck} title="Aucun intervenant"
                description="Ajoutez votre premier intervenant"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Matricule</th>
                      <th>Nom & Prénom</th>
                      <th>Email</th>
                      <th>Type</th>
                      <th>Genre</th>
                      <th>Établissement</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => (
                      <tr key={item.id}>
                        <td><span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{item.matricule}</span></td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold">
                              {item.prenom?.[0]}{item.nom?.[0]}
                            </div>
                            <span className="font-medium">{item.prenom} {item.nom}</span>
                          </div>
                        </td>
                        <td className="text-gray-500">{item.email}</td>
                        <td>
                          <span className={item.type === 'interne' ? 'badge-success' : 'badge-info'}>
                            {item.type}
                          </span>
                        </td>
                        <td>{item.genre === 'M' ? '♂ M' : '♀ F'}</td>
                        <td className="text-gray-500 text-xs">{item.etablissement?.nom_efp || '—'}</td>
                        <td>
                          <span className={item.status ? 'badge-success' : 'badge-danger'}>
                            {item.status ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td>
                          <TableActions
                            onView={() => navigate(`/intervenants/${item.id}`)}
                            onEdit={() => openEdit(item)}
                            onDelete={() => setDel(item)}
                          />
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

      {/* Modal Create/Edit */}
      <Modal open={modalOpen} onClose={closeModal}
        title={editItem ? 'Modifier l\'intervenant' : 'Nouvel intervenant'} size="lg">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <FormRow>
              <InputField label="Matricule" name="matricule" register={register} required
                error={errors.matricule} placeholder="INT-001" />
              <SelectField label="Type" name="type" register={register} required
                error={errors.type} options={TYPES_INTERVENANT} />
            </FormRow>
            <FormRow>
              <InputField label="Prénom" name="prenom" register={register} required error={errors.prenom} />
              <InputField label="Nom" name="nom" register={register} required error={errors.nom} />
            </FormRow>
            <FormRow>
              <InputField label="Email" name="email" type="email" register={register} required error={errors.email} />
              <InputField label="Téléphone" name="telephone" register={register} error={errors.telephone} />
            </FormRow>
            <FormRow>
              <InputField label="Date de naissance" name="date_naissance" type="date" register={register} error={errors.date_naissance} />
              <SelectField label="Genre" name="genre" register={register} required error={errors.genre} options={GENRES} />
            </FormRow>
            <FormRow>
              <InputField label="Lieu d'affectation" name="lieu_affectation" register={register} error={errors.lieu_affectation} />
              <SelectField label="Établissement" name="etablissement_id" register={register}
                error={errors.etablissement_id} options={efpOptions} placeholder="Aucun" />
            </FormRow>
            <div className="form-group">
              <label className="form-label">Adresse</label>
              <textarea className="form-textarea" rows={2} {...register('adresse')} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="status" className="w-4 h-4" {...register('status')} defaultChecked />
              <label htmlFor="status" className="text-sm font-medium text-gray-700">Actif</label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={closeModal}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDel(null)}
        onConfirm={() => deleteMutation.mutate(deleteItem.id)}
        loading={deleteMutation.isPending}
        title="Supprimer l'intervenant"
        message={`Êtes-vous sûr de vouloir supprimer ${deleteItem?.prenom} ${deleteItem?.nom} ?`}
      />
    </div>
  )
}
