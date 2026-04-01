import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Users, ShieldCheck } from 'lucide-react'
import { userService } from '../../services/services'
import { toast } from 'react-toastify'
import {
  Modal, ConfirmDialog, SearchInput, Pagination,
  TableActions, PageLoader, EmptyState, FormRow, InputField, SelectField
} from '../../components/common'
import { formatDate, getErrorMessage, getInitials } from '../../utils/helpers'

const ROLES = [
  { value: 'admin',      label: 'Administrateur' },
  { value: 'central',    label: 'Gestionnaire Central' },
  { value: 'regional',   label: 'Gestionnaire Régional' },
  { value: 'local',      label: 'Gestionnaire Local' },
  { value: 'entreprise', label: 'Entreprise' },
]

const ROLE_COLORS = {
  admin:      'badge-danger',
  central:    'badge-warning',
  regional:   'badge-info',
  local:      'badge-gray',
  entreprise: 'badge-success',
}

export default function UsersPage() {
  const qc = useQueryClient()
  const [page, setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEdit] = useState(null)
  const [delItem, setDel]  = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => userService.getAll({ page, search, per_page: 15 }).then(r => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (d) => editItem ? userService.update(editItem.id, d) : userService.create(d),
    onSuccess: () => {
      toast.success(editItem ? 'Utilisateur mis à jour' : 'Utilisateur créé')
      qc.invalidateQueries(['users'])
      setModal(false); setEdit(null); reset()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => userService.toggleStatus(id),
    onSuccess: () => { toast.success('Statut modifié'); qc.invalidateQueries(['users']) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => userService.delete(id),
    onSuccess: () => { toast.success('Utilisateur supprimé'); qc.invalidateQueries(['users']); setDel(null) },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const openCreate = () => { setEdit(null); reset(); setModal(true) }
  const openEdit   = (item) => { setEdit(item); reset({ ...item, role: item.roles?.[0]?.name }); setModal(true) }

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Utilisateurs</h1>
          <p className="page-subtitle">Gestion des accès et des comptes utilisateurs</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Nouvel utilisateur</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }}
          placeholder="Rechercher un utilisateur..." className="w-80" />
        <span className="ml-auto text-sm text-gray-400">{data?.total ?? 0} utilisateur(s)</span>
      </div>

      <div className="card">
        {isLoading ? <PageLoader /> : (
          <>
            {!data?.data?.length ? (
              <EmptyState icon={Users} title="Aucun utilisateur"
                action={<button className="btn-primary" onClick={openCreate}><Plus size={14} />Ajouter</button>} />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Date création</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map(item => {
                      const roleName = item.roles?.[0]?.name
                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                {getInitials(item.name)}
                              </div>
                              <div>
                                <p className="font-semibold text-sm">{item.name}</p>
                                {item.poste && <p className="text-xs text-gray-400">{item.poste}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="text-sm text-gray-500">{item.email}</td>
                          <td>
                            {roleName && (
                              <span className={ROLE_COLORS[roleName] || 'badge-gray'}>
                                <ShieldCheck size={10} className="mr-1" />
                                {ROLES.find(r => r.value === roleName)?.label || roleName}
                              </span>
                            )}
                          </td>
                          <td className="text-sm text-gray-400">{formatDate(item.created_at)}</td>
                          <td>
                            <button onClick={() => toggleMutation.mutate(item.id)}
                              className={`badge cursor-pointer transition-colors ${item.status !== false ? 'badge-success hover:bg-green-200' : 'badge-gray hover:bg-gray-200'}`}>
                              {item.status !== false ? 'Actif' : 'Inactif'}
                            </button>
                          </td>
                          <td>
                            <TableActions onEdit={() => openEdit(item)} onDelete={() => setDel(item)} />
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

      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); reset() }}
        title={editItem ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'} size="md">
        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Nom complet" name="name" register={register} required error={errors.name} />
            <FormRow>
              <InputField label="Email" name="email" type="email" register={register} required error={errors.email} />
              <SelectField label="Rôle" name="role" register={register} required error={errors.role} options={ROLES} />
            </FormRow>
            {!editItem && (
              <FormRow>
                <InputField label="Mot de passe" name="password" type="password" register={register} required error={errors.password} />
                <InputField label="Confirmation" name="password_confirmation" type="password" register={register} required error={errors.password_confirmation} />
              </FormRow>
            )}
            <FormRow>
              <InputField label="Poste" name="poste" register={register} error={errors.poste} />
              <InputField label="Département" name="departement" register={register} error={errors.departement} />
            </FormRow>
            <InputField label="Téléphone" name="telephone" register={register} error={errors.telephone} />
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
        title="Supprimer l'utilisateur" message={`Supprimer le compte de "${delItem?.name}" ?`} />
    </div>
  )
}
