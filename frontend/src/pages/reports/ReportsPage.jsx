import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import * as XLSX from 'xlsx'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { BarChart3, Download, TrendingUp, MapPin, Layers } from 'lucide-react'
import { dashboardService } from '../../services/services'
import { PageLoader, StatCard } from '../../components/common'
import { EXERCICE_OPTIONS } from '../../utils/helpers'

const COLORS = ['#3b82f6','#8b5cf6','#22c55e','#f59e0b','#ef4444','#06b6d4','#f97316','#84cc16']

export default function ReportsPage() {
  const [exercice, setExercice] = useState(new Date().getFullYear())

  const { data: taux, isLoading: t1 } = useQuery({
    queryKey: ['taux', exercice],
    queryFn: () => dashboardService.getTauxRealisation({ exercice }).then(r => r.data),
  })
  const { data: byRegion, isLoading: t2 } = useQuery({
    queryKey: ['by-region', exercice],
    queryFn: () => dashboardService.getFormationsParRegion({ exercice }).then(r => r.data || []),
  })
  const { data: byDomaine, isLoading: t3 } = useQuery({
    queryKey: ['by-domaine', exercice],
    queryFn: () => dashboardService.getFormationsParDomaine({ exercice }).then(r => r.data || []),
  })
  const { data: topEntreprises } = useQuery({
    queryKey: ['top-entreprises', exercice],
    queryFn: () => dashboardService.getEntreprisesActives({ exercice }).then(r => r.data || []),
  })
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['dashboard-stats', exercice],
    queryFn: () => dashboardService.getStats({ exercice }).then(r => r.data),
  })

  const handleExport = () => {
    try {
      toast.info('Préparation de l\'exportation...')
      const wb = XLSX.utils.book_new()

      // Sheet 1: Résumé
      const resumeData = [
        ['Rapport de formation continue - Exercice ' + exercice],
        [''],
        ['Indicateur', 'Valeur'],
        ['Plans planifiés', stats?.total_plans || 0],
        ['Actions réalisées', stats?.actions_terminees || 0],
        ['Taux de réalisation', taux ? `${taux.taux}%` : '0%'],
        ['Plans annulés', stats?.plans_annules || 0],
      ]
      const wsResume = XLSX.utils.aoa_to_sheet(resumeData)
      XLSX.utils.book_append_sheet(wb, wsResume, 'Résumé')

      // Sheet 2: Par Région
      if (byRegion?.length) {
        const regionData = [
          ['Région', 'Total Plans'],
          ...byRegion.map(r => [r.nom_region, r.total_plans])
        ]
        const wsRegion = XLSX.utils.aoa_to_sheet(regionData)
        XLSX.utils.book_append_sheet(wb, wsRegion, 'Par Région')
      }

      // Sheet 3: Par Domaine
      if (byDomaine?.length) {
        const domaineData = [
          ['Domaine', 'Total Plans'],
          ...byDomaine.map(d => [d.nom_domaine, d.total])
        ]
        const wsDomaine = XLSX.utils.aoa_to_sheet(domaineData)
        XLSX.utils.book_append_sheet(wb, wsDomaine, 'Par Domaine')
      }

      // Sheet 4: Top Entreprises
      if (topEntreprises?.length) {
        const entrepriseData = [
          ['Entreprise', 'Nombre de plans'],
          ...topEntreprises.map(e => [e.raison, e.total_plans])
        ]
        const wsEntreprise = XLSX.utils.aoa_to_sheet(entrepriseData)
        XLSX.utils.book_append_sheet(wb, wsEntreprise, 'Top Entreprises')
      }

      // Utiliser writeFile qui gère le nom du fichier
      XLSX.writeFile(wb, `Rapport_Formation_${exercice}.xlsx`)
      toast.success('Le téléchargement a commencé')
    } catch (error) {
      toast.error('Erreur lors de l\'exportation : ' + error.message)
    }
  }

  // if (t1 || t2 || t3) return <PageLoader />

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Rapports & Statistiques</h1>
          <p className="page-subtitle">Analyse de la performance de la formation continue</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="form-select w-32" value={exercice} onChange={e => setExercice(Number(e.target.value))}>
            {EXERCICE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button className="btn-secondary" onClick={handleExport}>
            <Download size={16} /> Exporter
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Plans planifiés" value={stats?.total_plans ?? 0} icon={BarChart3} color="blue" loading={loadingStats} />
        <StatCard title="Actions réalisées" value={stats?.actions_terminees ?? 0} icon={TrendingUp} color="green" loading={loadingStats} />
        <StatCard title="Taux de réalisation" value={taux ? `${taux.taux}%` : '—'} icon={TrendingUp} color="purple" loading={t1} />
        <StatCard title="Plans annulés" value={stats?.plans_annules ?? 0} icon={BarChart3} color="red" loading={loadingStats} />
      </div>

      {/* Progress taux */}
      {taux && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-600" />
            Taux de réalisation — Exercice {exercice}
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Progression</span>
                <span className="font-bold text-primary-600">{taux.taux}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-700 rounded-full transition-all duration-700"
                  style={{ width: `${taux.taux}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>{taux.total_realises} réalisés</span>
                <span>{taux.total_planifies} planifiés</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Region */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <MapPin size={16} className="text-primary-600" /> Formations par région
            </h3>
          </div>
          <div className="p-4">
            {t2 ? (
              <div className="h-52 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : byRegion?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={byRegion} layout="vertical" barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="nom_region" type="category" tick={{ fontSize: 10 }} width={150} />
                  <Tooltip />
                  <Bar dataKey="total_plans" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Plans" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-52 text-gray-400 text-sm italic">Aucune donnée par région</div>
            )}
          </div>
        </div>

        {/* By Domaine */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Layers size={16} className="text-purple-600" /> Formations par domaine
            </h3>
          </div>
          <div className="p-4">
            {t3 ? (
              <div className="h-52 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : byDomaine?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={byDomaine} dataKey="total" nameKey="nom_domaine"
                    cx="50%" cy="50%" outerRadius={90} paddingAngle={3}>
                    {byDomaine.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} formatter={(v) => v.length > 20 ? v.slice(0, 20) + '…' : v} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-52 text-gray-400 text-sm italic">Aucune donnée par domaine</div>
            )}
          </div>
        </div>
      </div>

      {/* Top entreprises */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-gray-800">Top entreprises — Exercice {exercice}</h3>
        </div>
        <div className="p-4">
          {topEntreprises?.length ? (
            <div className="space-y-3">
              {topEntreprises.slice(0, 10).map((e, i) => (
                <div key={e.id} className="flex items-center gap-4">
                  <span className="text-xs font-bold text-gray-400 w-6 text-right">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">{e.raison}</span>
                      <span className="text-xs font-bold text-primary-600">{e.total_plans} plans</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className="h-full rounded-full bg-primary-400"
                        style={{ width: `${(e.total_plans / (topEntreprises[0]?.total_plans || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm italic">Aucune donnée disponible</div>
          )}
        </div>
      </div>
    </div>
  )
}
