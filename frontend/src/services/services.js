import api from './api'

// ─── Auth ────────────────────────────────────────────────────
export const authService = {
  login:           (data)     => api.post('/login', data),
  register:        (data)     => api.post('/register', data),
  logout:          ()         => api.post('/logout'),
  me:              ()         => api.get('/me'),
  updateProfile:   (data)     => api.put('/profile', data),
  changePassword:  (data)     => api.put('/change-password', data),
  forgotPassword:  (data)     => api.post('/forgot-password', data),
  resetPassword:   (data)     => api.post('/reset-password', data),
}

// ─── Dashboard ───────────────────────────────────────────────
export const dashboardService = {
  getStats:              (params) => api.get('/dashboard', { params }),
  getChartStats:         (params) => api.get('/dashboard/stats', { params }),
  getFormationsParRegion:(params) => api.get('/reports/formations-par-region', { params }),
  getFormationsParDomaine:(params)=> api.get('/reports/formations-par-domaine', { params }),
  getTauxRealisation:    (params) => api.get('/reports/taux-realisation', { params }),
  getEntreprisesActives: (params) => api.get('/reports/entreprises-actives', { params }),
}

// ─── Regions ─────────────────────────────────────────────────
export const regionService = {
  getAll:  (params) => api.get('/regions', { params }),
  getById: (id)     => api.get(`/regions/${id}`),
  create:  (data)   => api.post('/regions', data),
  update:  (id,data)=> api.put(`/regions/${id}`, data),
  delete:  (id)     => api.delete(`/regions/${id}`),
}

// ─── Etablissements ──────────────────────────────────────────
export const etablissementService = {
  getAll:  (params) => api.get('/etablissements', { params }),
  getById: (id)     => api.get(`/etablissements/${id}`),
  create:  (data)   => api.post('/etablissements', data),
  update:  (id,data)=> api.put(`/etablissements/${id}`, data),
  delete:  (id)     => api.delete(`/etablissements/${id}`),
}

// ─── Intervenants ────────────────────────────────────────────
export const intervenantService = {
  getAll:             (params)   => api.get('/intervenants', { params }),
  getById:            (id)       => api.get(`/intervenants/${id}`),
  create:             (data)     => api.post('/intervenants', data),
  update:             (id, data) => api.put(`/intervenants/${id}`, data),
  delete:             (id)       => api.delete(`/intervenants/${id}`),
  addDiplome:         (id, data) => api.post(`/intervenants/${id}/diplomes`, data),
  removeDiplome:      (id, dId)  => api.delete(`/intervenants/${id}/diplomes/${dId}`),
  addCertification:   (id, data) => api.post(`/intervenants/${id}/certifications`, data),
  removeCertification:(id, cId)  => api.delete(`/intervenants/${id}/certifications/${cId}`),
  addCompetence:      (id, data) => api.post(`/intervenants/${id}/competences`, data),
  getDisponibles:     (themeId, params) => api.get(`/intervenants/disponibles/${themeId}`, { params }),
}

// ─── Domaines ────────────────────────────────────────────────
export const domaineService = {
  getAll:  (params) => api.get('/domaines', { params }),
  getById: (id)     => api.get(`/domaines/${id}`),
  create:  (data)   => api.post('/domaines', data),
  update:  (id,data)=> api.put(`/domaines/${id}`, data),
  delete:  (id)     => api.delete(`/domaines/${id}`),
}

// ─── Themes ──────────────────────────────────────────────────
export const themeService = {
  getAll:      (params)   => api.get('/themes', { params }),
  getById:     (id)       => api.get(`/themes/${id}`),
  create:      (data)     => api.post('/themes', data),
  update:      (id, data) => api.put(`/themes/${id}`, data),
  delete:      (id)       => api.delete(`/themes/${id}`),
  byDomaine:   (domaineId)=> api.get(`/themes/by-domaine/${domaineId}`),
}

// ─── Entreprises ─────────────────────────────────────────────
export const entrepriseService = {
  getAll:  (params)   => api.get('/entreprises', { params }),
  getById: (id)       => api.get(`/entreprises/${id}`),
  create:  (data)     => api.post('/entreprises', data),
  update:  (id, data) => api.put(`/entreprises/${id}`, data),
  delete:  (id)       => api.delete(`/entreprises/${id}`),
  getPlans:(id)       => api.get(`/entreprises/${id}/plans`),
  getActions:(id)     => api.get(`/entreprises/${id}/actions`),
}

// ─── Plans ───────────────────────────────────────────────────
export const planService = {
  getAll:             (params)   => api.get('/plans', { params }),
  getById:            (id)       => api.get(`/plans/${id}`),
  create:             (data)     => api.post('/plans', data),
  update:             (id, data) => api.put(`/plans/${id}`, data),
  delete:             (id)       => api.delete(`/plans/${id}`),
  annuler:            (id)       => api.put(`/plans/${id}/annuler`),
  affecterIntervenant:(id, data) => api.put(`/plans/${id}/affecter-intervenant`, data),
}

// ─── Actions ─────────────────────────────────────────────────
export const actionService = {
  getAll:   (params)   => api.get('/actions', { params }),
  getById:  (id)       => api.get(`/actions/${id}`),
  create:   (data)     => api.post('/actions', data),
  update:   (id, data) => api.put(`/actions/${id}`, data),
  delete:   (id)       => api.delete(`/actions/${id}`),
  demarrer: (id)       => api.put(`/actions/${id}/demarrer`),
  terminer: (id)       => api.put(`/actions/${id}/terminer`),
  annuler:  (id)       => api.put(`/actions/${id}/annuler`),
}

// ─── Users ───────────────────────────────────────────────────
export const userService = {
  getAll:        (params)   => api.get('/users', { params }),
  getById:       (id)       => api.get(`/users/${id}`),
  create:        (data)     => api.post('/users', data),
  update:        (id, data) => api.put(`/users/${id}`, data),
  delete:        (id)       => api.delete(`/users/${id}`),
  toggleStatus:  (id)       => api.put(`/users/${id}/toggle-status`),
  getRoles:      ()         => api.get('/roles'),
}

// ─── Notifications ───────────────────────────────────────────
export const notificationService = {
  getAll:     () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
}
