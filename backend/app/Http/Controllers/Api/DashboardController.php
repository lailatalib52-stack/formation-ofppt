<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Action;
use App\Models\Plan;
use App\Models\Intervenant;
use App\Models\Entreprise;
use App\Models\Theme;
use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');
        $user = Auth::user();
        Log::info("Dashboard index() called for exercice: " . $exercice . " by user: " . ($user ? $user->name : 'Anonymous'));
        Log::info("Request headers: " . json_encode($request->headers->all()));

        try {
            $stats = [
                'total_plans'       => Plan::where('exercice', $exercice)->count(),
                'plans_en_cours'    => Plan::where('exercice', $exercice)->where('status', 1)->count(),
                'plans_termines'    => Plan::where('exercice', $exercice)->where('status', 2)->count(),
                'plans_annules'     => Plan::where('exercice', $exercice)->where('status', 3)->count(),
                'total_actions'     => Action::where('exercice', $exercice)->count(),
                'actions_en_cours'  => Action::where('exercice', $exercice)->where('status', 1)->count(),
                'actions_terminees' => Action::where('exercice', $exercice)->where('status', 2)->count(),
                'total_intervenants'=> Intervenant::count(),
                'total_entreprises' => Entreprise::count(),
                'total_themes'      => Theme::count(),
            ];

            Log::info('Dashboard stats to return:', $stats);
            return response()->json($stats);
        } catch (\Exception $e) {
            Log::error('Dashboard index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
                'total_plans' => 0,
                'plans_en_cours' => 0,
                'plans_termines' => 0,
                'plans_annules' => 0,
                'total_actions' => 0,
                'actions_en_cours' => 0,
                'actions_terminees' => 0,
                'total_intervenants' => 0,
                'total_entreprises' => 0,
                'total_themes' => 0
            ], 200);
        }
    }

    public function stats(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');
        Log::info("Dashboard stats() called for exercice: " . $exercice);

        try {
            // Actions par mois
            $actionsParMois = Action::where('exercice', $exercice)
                ->selectRaw('MONTH(date_debut) as mois, COUNT(*) as total')
                ->groupBy('mois')
                ->orderBy('mois')
                ->get();
            Log::info("Actions par mois count: " . $actionsParMois->count());

            // Plans par status
            $plansParStatus = Plan::where('exercice', $exercice)
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->get();
            Log::info("Plans par status count: " . $plansParStatus->count());

            // Top thèmes
            $topThemes = Plan::where('exercice', $exercice)
                ->select('themes_id', DB::raw('COUNT(*) as total'))
                ->with('theme:id,intitule_theme')
                ->groupBy('themes_id')
                ->orderByDesc('total')
                ->limit(10)
                ->get();
            Log::info("Top themes count: " . $topThemes->count());

            return response()->json([
                'actions_par_mois' => $actionsParMois,
                'plans_par_status' => $plansParStatus,
                'top_themes'       => $topThemes,
            ]);
        } catch (\Exception $e) {
            Log::error('Dashboard stats error: ' . $e->getMessage());
            Log::error($e->getTraceAsString());
            return response()->json([
                'actions_par_mois' => [],
                'plans_par_status' => [],
                'top_themes'       => [],
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function formationsParRegion(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');

        try {
            $data = Region::select('id', 'nom_region')
                ->withCount(['etablissements as total_plans' => function ($q) use ($exercice) {
                    $q->join('plans', 'plans.etablissements_id', '=', 'etablissements.id')
                      ->where('plans.exercice', $exercice);
                }])->get();

            return response()->json($data);
        } catch (\Exception $e) {
            Log::error('Dashboard regions error: ' . $e->getMessage());
            return response()->json([], 200);
        }
    }

    public function formationsParDomaine(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');

        try {
            $data = DB::table('domaines')
                ->leftJoin('themes', 'themes.domaines_id', '=', 'domaines.id')
                ->leftJoin('plans', function ($join) use ($exercice) {
                    $join->on('plans.themes_id', '=', 'themes.id')
                         ->where('plans.exercice', $exercice);
                })
                ->select('domaines.nom_domaine', DB::raw('COUNT(plans.id) as total'))
                ->groupBy('domaines.id', 'domaines.nom_domaine')
                ->get();

            return response()->json($data);
        } catch (\Exception $e) {
            Log::error('Dashboard domaines error: ' . $e->getMessage());
            return response()->json([], 200);
        }
    }

    public function tauxRealisation(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');

        try {
            $total    = Plan::where('exercice', $exercice)->count();
            $realises = Action::where('exercice', $exercice)->where('status', 2)->count();
            $taux     = $total > 0 ? round(($realises / $total) * 100, 2) : 0;

            return response()->json([
                'exercice'        => $exercice,
                'total_planifies' => $total,
                'total_realises'  => $realises,
                'taux'            => $taux,
            ]);
        } catch (\Exception $e) {
            Log::error('Dashboard taux error: ' . $e->getMessage());
            return response()->json([
                'exercice'        => $exercice,
                'total_planifies' => 0,
                'total_realises'  => 0,
                'taux'            => 0,
            ]);
        }
    }

    public function entreprisesActives(Request $request)
    {
        $exercice = $request->exercice ?? date('Y');

        $data = Entreprise::withCount([
            'plans as total_plans' => fn($q) => $q->where('exercice', $exercice),
        ])
        ->having('total_plans', '>', 0)
        ->orderByDesc('total_plans')
        ->limit(20)
        ->get(['id', 'raison', 'total_plans']);

        return response()->json($data);
    }
}
