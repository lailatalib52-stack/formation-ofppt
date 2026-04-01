import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Plus, Trash2, Award, BookOpen, Zap, GraduationCap } from 'lucide-react'
import { intervenantService } from '../../services/services'
import { toast } from 'react-toastify'
import { Modal, ConfirmDialog, PageLoader, FormRow, InputField, SelectField } from '../../components/common'
import { formatDate, getErrorMessage, NIVEAUX_DIPLOME, NIVEAUX_COMPETENCE } from '../../utils/helpers'

const TAB = { diplomes: 0, certifications: 1, competences: 2, actions: 3 }

export default function IntervenantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [tab, setTab] = useState(0)
  const [modal, setModal] = useState(null) // 'diplome' | 'certification' | 'competence'
  const [delItem, setDel] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data: item, isLoading } = useQuery({
    queryKey: ['intervenant', id],
    queryFn: () => intervenantService.getById(id).then(r => r.data),
  })

  const addDiplome = useMutation({
    mutationFn: (d) => intervenantService.addDiplome(id, d),
    onSuccess: () => { toast.success('Diplôme ajouté'); qc.invalidateQueries(['intervenant', id]); setModal(null); reset() },
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  const delDiplome = useMutation({
    mutationFn: (did) => intervenantService.removeDiplome(id, did),
    onSuccess: () => { toast.success('Diplôme supprimé'); qc.invalidateQueries(['intervenant', id]); setDel(null) },
  })
  const addCert = useMutation({
    mutationFn: (d) => intervenantService.addCertification(id, d),
    onSuccess: () => { toast.success('Certification ajoutée'); qc.invalidateQueries(['intervenant', id]); setModal(null); reset() },
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  const delCert = useMutation({
    mutationFn: (cid) => intervenantService.removeCertification(id, cid),
    onSuccess: () => { toast.success('Certification supprimée'); qc.invalidateQueries(['intervenant', id]); setDel(null) },
  })
  const addComp = useMutation({
    mutationFn: (d) => intervenantService.addCompetence(id, d),
    onSuccess: () => { toast.success('Compétence ajoutée'); qc.invalidateQueries(['intervenant', id]); setModal(null); reset() },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  if (isLoading) return <PageLoader />
  if (!item) return <div className="text-center py-20 text-gray-400">Intervenant introuvable</div>

  const TABS = [
    { label: 'Diplômes', icon: GraduationCap, count: item.diplomes?.length },
    { label: 'Certifications', icon: Award, count: item.certifications?.length },
    { label: 'Compétences', icon: Zap, count: item.competences?.length },
    { label: 'Actions', icon: BookOpen, count: item.actions?.length },
  ]

  const onConfirmDel = () => {
    if (delItem.type === 'diplome') delDiplome.mutate(delItem.id)
    else if (delItem.type === 'cert')  delCert.mutate(delItem.id)
  }

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary btn-sm">
          <ArrowLeft size={14} /> Retour
        </button>
        <div>
          <h1 className="page-title">{item.prenom} {item.nom}</h1>
          <p className="page-subtitle">Matricule: {item.matricule} • {item.type}</p>
        </div>
      </div>

      {/* Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-primary-100 rounded-2xl flex items-center justify-center mb-3">
              <span className="text-2xl font-bold text-primary-600">
                {item.prenom?.[0]}{item.nom?.[0]}
              </span>
            </div>
            <h3 className="font-bold text-lg text-gray-900">{item.prenom} {item.nom}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{item.email}</p>
            <div className="flex gap-2 mt-3">
              <span className={item.type === 'interne' ? 'badge-success' : 'badge-info'}>{item.type}</span>
              <span className={item.status ? 'badge-success' : 'badge-danger'}>{item.status ? 'Actif' : 'Inactif'}</span>
            </div>
          </div>
          <div className="mt-5 space-y-2.5 text-sm">
            {[
              ['Téléphone', item.telephone],
              ['Genre', item.genre === 'M' ? 'Masculin' : 'Féminin'],
              ['Date de naissance', formatDate(item.date_naissance)],
              ['Lieu d\'affectation', item.lieu_affectation],
              ['Établissement', item.etablissement?.nom_efp],
            ].map(([k, v]) => v && (
              <div key={k} className="flex justify-between">
                <span className="text-gray-400">{k}</span>
                <span className="font-medium text-gray-700">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="card lg:col-span-2">
          {/* Tab headers */}
          <div className="border-b border-gray-100 flex">
            {TABS.map((t, i) => (
              <button key={i} onClick={() => setTab(i)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === i ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}>
                <t.icon size={15} />
                {t.label}
                {t.count > 0 && (
                  <span className="badge-gray text-xs px-1.5 py-0.5">{t.count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Diplomes */}
            {tab === 0 && (
              <div>
                <div className="flex justify-end mb-4">
                  <button className="btn-primary btn-sm" onClick={() => { setModal('diplome'); reset() }}>
                    <Plus size={13} /> Ajouter un diplôme
                  </button>
                </div>
                {item.diplomes?.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Aucun diplôme enregistré</p>
                ) : (
                  <div className="space-y-3">
                    {item.diplomes.map(d => (
                      <div key={d.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-xl">
                        <div>
                          <p className="font-semibold text-sm">{d.intitule}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{d.ecole_universite} • {d.annee_obtention}</p>
                          <div className="flex gap-2 mt-1">
                            <span className="badge-info">{d.niveau}</span>
                            {d.specialite && <span className="badge-gray">{d.specialite}</span>}
                          </div>
                        </div>
                        <button onClick={() => setDel({ type: 'diplome', id: d.id, label: d.intitule })}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Certifications */}
            {tab === 1 && (
              <div>
                <div className="flex justify-end mb-4">
                  <button className="btn-primary btn-sm" onClick={() => { setModal('cert'); reset() }}>
                    <Plus size={13} /> Ajouter une certification
                  </button>
                </div>
                {item.certifications?.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Aucune certification enregistrée</p>
                ) : (
                  <div className="space-y-3">
                    {item.certifications.map(c => (
                      <div key={c.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-xl">
                        <div>
                          <p className="font-semibold text-sm">{c.intitule}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {c.organisme && `${c.organisme} • `}{formatDate(c.date_obtention)}
                          </p>
                          <div className="flex gap-2 mt-1">
                            {c.type   && <span className="badge-info">{c.type}</span>}
                            {c.domaine && <span className="badge-gray">{c.domaine}</span>}
                          </div>
                        </div>
                        <button onClick={() => setDel({ type: 'cert', id: c.id, label: c.intitule })}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Competences */}
            {tab === 2 && (
              <div>
                <div className="flex justify-end mb-4">
                  <button className="btn-primary btn-sm" onClick={() => { setModal('comp'); reset() }}>
                    <Plus size={13} /> Ajouter une compétence
                  </button>
                </div>
                {item.competences?.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Aucune compétence enregistrée</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {item.competences.map(c => (
                      <div key={c.id} className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl">
                        <span className="text-sm font-medium">{c.nom}</span>
                        <span className={`badge text-xs ${
                          c.niveau === 'expert' ? 'badge-success' :
                          c.niveau === 'intermédiaire' ? 'badge-warning' : 'badge-info'
                        }`}>{c.niveau}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            {tab === 3 && (
              <div>
                {item.actions?.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Aucune action assignée</p>
                ) : (
                  <div className="space-y-2">
                    {item.actions?.map(a => (
                      <div key={a.id} className="p-3 bg-gray-50 rounded-xl text-sm">
                        <p className="font-medium">{a.theme?.intitule_theme || `Action #${a.id}`}</p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {formatDate(a.date_debut)} → {formatDate(a.date_fin)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Diplome */}
      <Modal open={modal === 'diplome'} onClose={() => setModal(null)} title="Ajouter un diplôme">
        <form onSubmit={handleSubmit(d => addDiplome.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Intitulé du diplôme" name="intitule" register={register} required error={errors.intitule} />
            <FormRow>
              <InputField label="École / Université" name="ecole_universite" register={register} error={errors.ecole_universite} />
              <InputField label="Année d'obtention" name="annee_obtention" type="number" register={register} error={errors.annee_obtention} />
            </FormRow>
            <FormRow>
              <SelectField label="Niveau" name="niveau" register={register} required error={errors.niveau} options={NIVEAUX_DIPLOME} />
              <InputField label="Spécialité" name="specialite" register={register} error={errors.specialite} />
            </FormRow>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={addDiplome.isPending}>Ajouter</button>
          </div>
        </form>
      </Modal>

      {/* Modal Certification */}
      <Modal open={modal === 'cert'} onClose={() => setModal(null)} title="Ajouter une certification">
        <form onSubmit={handleSubmit(d => addCert.mutate(d))}>
          <div className="modal-body space-y-4">
            <FormRow>
              <InputField label="Code" name="code" register={register} error={errors.code} />
              <InputField label="Intitulé" name="intitule" register={register} required error={errors.intitule} />
            </FormRow>
            <FormRow>
              <InputField label="Type" name="type" register={register} error={errors.type} />
              <InputField label="Domaine" name="domaine" register={register} error={errors.domaine} />
            </FormRow>
            <FormRow>
              <InputField label="Organisme" name="organisme" register={register} error={errors.organisme} />
              <InputField label="Date d'obtention" name="date_obtention" type="date" register={register} error={errors.date_obtention} />
            </FormRow>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={addCert.isPending}>Ajouter</button>
          </div>
        </form>
      </Modal>

      {/* Modal Compétence */}
      <Modal open={modal === 'comp'} onClose={() => setModal(null)} title="Ajouter une compétence">
        <form onSubmit={handleSubmit(d => addComp.mutate(d))}>
          <div className="modal-body space-y-4">
            <InputField label="Nom de la compétence" name="nom" register={register} required error={errors.nom} />
            <SelectField label="Niveau de maîtrise" name="niveau" register={register} required error={errors.niveau}
              options={NIVEAUX_COMPETENCE} />
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows={3} {...register('description')} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setModal(null)}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={addComp.isPending}>Ajouter</button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!delItem}
        onClose={() => setDel(null)}
        onConfirm={onConfirmDel}
        loading={delDiplome.isPending || delCert.isPending}
        title={`Supprimer ${delItem?.type === 'diplome' ? 'le diplôme' : 'la certification'}`}
        message={`Supprimer "${delItem?.label}" ?`}
      />
    </div>
  )
}
