<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Intervenant;
use App\Notifications\PlanAffecteNotification;
use Illuminate\Http\Request;

class PlanController extends Controller
{
    public function index(Request $request)
    {
        $query = Plan::with(['entreprise', 'theme.domaine', 'etablissement', 'intervenant']);

        // Filter by role
        $user = $request->user();
        if ($user->hasRole('entreprise')) {
            $query->where('entreprises_id', $user->entreprise->id ?? null);
        } elseif ($user->hasRole('regional')) {
            $etablissementIds = $user->etablissement->region->etablissements->pluck('id');
            $query->whereIn('etablissements_id', $etablissementIds);
        }

        if ($request->exercice) {
            $query->where('exercice', $request->exercice);
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->entreprise_id) {
            $query->where('entreprises_id', $request->entreprise_id);
        }
        if ($request->theme_id) {
            $query->where('themes_id', $request->theme_id);
        }
        if ($request->etablissement_id) {
            $query->where('etablissements_id', $request->etablissement_id);
        }

        $plans = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);

        return response()->json($plans);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'exercice'               => 'required|integer|min:2020|max:2099',
            'etablissements_id'      => 'required|exists:etablissements,id',
            'themes_id'              => 'required|exists:themes,id',
            'entreprises_id'         => 'required|exists:entreprises,id',
            'nbjours'                => 'nullable|integer|min:1',
            'nbparticipantsmax'      => 'nullable|integer|min:1',
            'cout_previsionnel'      => 'nullable|numeric|min:0',
            'date_debut_previsionnelle' => 'nullable|date',
            'nombre_groupes'         => 'nullable|integer|min:1',
        ]);

        $validated['status'] = 0; // Planifié

        $plan = Plan::create($validated);

        return response()->json([
            'message' => 'Plan de formation créé',
            'plan'    => $plan->load(['theme.domaine', 'etablissement', 'entreprise']),
        ], 201);
    }

    public function show($id)
    {
        $plan = Plan::with(['theme.domaine', 'etablissement.region', 'entreprise', 'intervenant', 'actions'])
            ->findOrFail($id);

        return response()->json($plan);
    }

    public function update(Request $request, $id)
    {
        $plan = Plan::findOrFail($id);

        if ($plan->status >= 2) {
            return response()->json(['message' => 'Impossible de modifier un plan démarré'], 422);
        }

        $validated = $request->validate([
            'exercice'               => 'required|integer',
            'etablissements_id'      => 'required|exists:etablissements,id',
            'themes_id'              => 'required|exists:themes,id',
            'entreprises_id'         => 'required|exists:entreprises,id',
            'nbjours'                => 'nullable|integer|min:1',
            'nbparticipantsmax'      => 'nullable|integer|min:1',
            'cout_previsionnel'      => 'nullable|numeric|min:0',
            'date_debut_previsionnelle' => 'nullable|date',
            'nombre_groupes'         => 'nullable|integer|min:1',
        ]);

        $plan->update($validated);

        return response()->json([
            'message' => 'Plan mis à jour',
            'plan'    => $plan->fresh()->load(['theme.domaine', 'etablissement', 'entreprise']),
        ]);
    }

    public function destroy($id)
    {
        $plan = Plan::findOrFail($id);

        if ($plan->status >= 2) {
            return response()->json(['message' => 'Impossible de supprimer un plan démarré'], 422);
        }

        $plan->delete();

        return response()->json(['message' => 'Plan supprimé']);
    }

    public function annuler(Request $request, $id)
    {
        $plan = Plan::findOrFail($id);

        if ($plan->status >= 2) {
            return response()->json(['message' => 'Impossible d\'annuler un plan déjà démarré'], 422);
        }

        $plan->update(['status' => 3]); // Annulé

        return response()->json([
            'message' => 'Plan annulé',
            'plan'    => $plan->fresh(),
        ]);
    }

    public function affecterIntervenant(Request $request, $id)
    {
        $plan = Plan::with('theme', 'entreprise')->findOrFail($id);

        $validated = $request->validate([
            'intervenant_id' => 'required|exists:intervenants,id',
        ]);

        $intervenant = Intervenant::findOrFail($validated['intervenant_id']);

        $plan->update(['intervenant_id' => $validated['intervenant_id']]);

        // Notify intervenant
        // $intervenant->notify(new PlanAffecteNotification($plan));

        return response()->json([
            'message' => 'Intervenant affecté avec succès',
            'plan'    => $plan->fresh()->load(['intervenant', 'theme']),
        ]);
    }
}
