import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts'
import {
  ClipboardList, Activity, UserCheck, Briefcase,
  CheckCircle, XCircle, Clock, TrendingUp
} from 'lucide-react'
import { dashboardService } from '../../services/services'
import { StatCard, PageLoader, Spinner } from '../../components/common'
import { useAuthStore } from '../../store/authStore'
import { EXERCICE_OPTIONS } from '../../utils/helpers'

const STATUS_COLORS = ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444']
const STATUS_LABELS = ['Planifié', 'En cours', 'Terminé', 'Annulé']
const CHART_COLORS = ['#3b82f6','#8b5cf6','#22c55e','#f59e0b','#ef4444','#06b6d4','#f97316','#84cc16']

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc']

export default function DashboardPage() {
  const [exercice, setExercice] = useState(new Date().getFullYear())
  const { user } = useAuthStore()

  const { data: stats, isLoading: loadingStats, isError: errorStats } = useQuery({
    queryKey: ['dashboard-stats', exercice],
    queryFn: () => dashboardService.getStats({ exercice }).then(r => r.data),
  })

  const { data: charts, isLoading: loadingCharts, isError: errorCharts } = useQuery({
    queryKey: ['dashboard-charts', exercice],
    queryFn: () => dashboardService.getChartStats({ exercice }).then(r => r.data),
  })

  const { data: byRegion, isLoading: loadingRegion } = useQuery({
    queryKey: ['by-region', exercice],
    queryFn: () => dashboardService.getFormationsParRegion({ exercice }).then(r => r.data || []),
  })

  const { data: byDomaine, isLoading: loadingDomaine } = useQuery({
    queryKey: ['by-domaine', exercice],
    queryFn: () => dashboardService.getFormationsParDomaine({ exercice }).then(r => r.data || []),
  })

  const { data: taux, isLoading: loadingTaux } = useQuery({
    queryKey: ['taux', exercice],
    queryFn: () => dashboardService.getTauxRealisation({ exercice }).then(r => r.data),
  })

  // Format chart data with defensive filtering
  const actionsParMois = MOIS.map((m, i) => ({
    mois: m,
    total: charts?.actions_par_mois?.find(a => a && a.mois === i + 1)?.total || 0,
  }))

  const pieData = charts?.plans_par_status?.filter(p => p && p.status !== undefined).map(p => ({
    name: STATUS_LABELS[p.status] || 'Inconnu',
    value: p.total || 0,
  })) || []

  const filteredByRegion = byRegion?.filter(r => r && r.nom_region && r.total_plans !== undefined) || []
  const filteredByDomaine = byDomaine?.filter(d => d && d.nom_domaine && d.total !== undefined) || []

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">Vue d'ensemble — Exercice {exercice}</p>
        </div>
        <select
          value={exercice}
          onChange={e => setExercice(Number(e.target.value))}
          className="form-select w-32"
        >
          {EXERCICE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Plans de formation" 
          value={stats?.total_plans ?? 0}
          subtitle={stats ? `${stats.plans_termines ?? 0} terminés` : 'Chargement...'} 
          icon={ClipboardList} 
          color="blue" 
          loading={loadingStats}
        />
        <StatCard 
          title="Actions réalisées" 
          value={stats?.actions_terminees ?? 0}
          subtitle={stats ? `${stats.total_actions ?? 0} total` : 'Chargement...'} 
          icon={Activity} 
          color="green" 
          loading={loadingStats}
        />
        <StatCard 
          title="Intervenants actifs" 
          value={stats?.total_intervenants ?? 0}
          icon={UserCheck} 
          color="purple" 
          loading={loadingStats}
        />
        <StatCard 
          title="Entreprises" 
          value={stats?.total_entreprises ?? 0}
          icon={Briefcase} 
          color="orange" 
          loading={loadingStats}
        />
      </div>

      {/* Taux réalisation banner */}
      {loadingTaux ? (
        <div className="card p-5 h-24 bg-gray-100 animate-pulse rounded-2xl"></div>
      ) : taux ? (
        <div className="card p-5 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-200 text-sm font-medium">Taux de réalisation {exercice}</p>
              <p className="text-4xl font-bold mt-1">{taux.taux}%</p>
              <p className="text-primary-200 text-sm mt-1">{taux.total_realises} / {taux.total_planifies} plans réalisés</p>
            </div>
            <div className="w-48 h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-1000"
                style={{ width: `${taux.taux}%` }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actions par mois */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-600" />
              Actions de formation par mois
            </h3>
          </div>
          <div className="p-4">
            {loadingCharts ? (
              <div className="h-64 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : actionsParMois?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={actionsParMois}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="mois" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Actions" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 w-full flex items-center justify-center text-gray-400 text-sm italic">
                Aucune donnée disponible pour cet exercice
              </div>
            )}
          </div>
        </div>

        {/* Plans par statut */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <ClipboardList size={18} className="text-purple-600" />
              Plans par statut
            </h3>
          </div>
          <div className="p-4">
            {loadingCharts ? (
              <div className="h-64 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : pieData?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={60}
                    paddingAngle={5}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 w-full flex items-center justify-center text-gray-400 text-sm italic">
                Aucune donnée disponible pour cet exercice
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formations par région */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800">Plans par région</h3>
          </div>
          <div className="p-4">
            {loadingRegion ? (
              <div className="h-52 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : filteredByRegion.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={filteredByRegion} layout="vertical" barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="nom_region" type="category" tick={{ fontSize: 11 }} width={140} />
                  <Tooltip />
                  <Bar dataKey="total_plans" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Plans" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-52 w-full flex items-center justify-center text-gray-400 text-sm italic">
                Aucune donnée par région
              </div>
            )}
          </div>
        </div>

        {/* Formations par domaine */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-800">Plans par domaine</h3>
          </div>
          <div className="p-4">
            {loadingDomaine ? (
              <div className="h-52 w-full bg-gray-50 animate-pulse rounded-lg flex items-center justify-center">
                <Spinner size={24} />
              </div>
            ) : filteredByDomaine.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={filteredByDomaine} barSize={22}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="nom_domaine" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]} name="Plans">
                    {filteredByDomaine.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-52 w-full flex items-center justify-center text-gray-400 text-sm italic">
                Aucune donnée par domaine
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
