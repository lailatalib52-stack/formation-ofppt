<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Action;
use Illuminate\Http\Request;

class ActionController extends Controller
{
    public function index(Request $request)
    {
        $query = Action::with(['theme', 'entreprise', 'etablissement', 'intervenant']);

        if ($request->exercice) {
            $query->where('exercice', $request->exercice);
        }
        if ($request->status !== null) {
            $query->where('status', $request->status);
        }
        if ($request->entreprise_id) {
            $query->where('entreprises_id', $request->entreprise_id);
        }
        if ($request->etablissement_id) {
            $query->where('etablissements_id', $request->etablissement_id);
        }
        if ($request->theme_id) {
            $query->where('themes_id', $request->theme_id);
        }

        $actions = $query->orderBy('date_debut', 'desc')->paginate($request->per_page ?? 15);

        return response()->json($actions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'exercice'          => 'required|integer',
            'themes_id'         => 'required|exists:themes,id',
            'etablissements_id' => 'required|exists:etablissements,id',
            'entreprises_id'    => 'required|exists:entreprises,id',
            'date_debut'        => 'required|date',
            'date_fin'          => 'required|date|after:date_debut',
            'prix_reel'         => 'nullable|numeric|min:0',
        ]);

        $validated['status'] = 0; // Planifiée

        $action = Action::create($validated);

        return response()->json([
            'message' => 'Action créée',
            'action'  => $action->load(['theme', 'etablissement', 'entreprise']),
        ], 201);
    }

    public function show($id)
    {
        $action = Action::with(['theme.domaine', 'entreprise', 'etablissement.region', 'intervenant'])
            ->findOrFail($id);

        return response()->json($action);
    }

    public function update(Request $request, $id)
    {
        $action = Action::findOrFail($id);

        $validated = $request->validate([
            'exercice'          => 'required|integer',
            'themes_id'         => 'required|exists:themes,id',
            'etablissements_id' => 'required|exists:etablissements,id',
            'entreprises_id'    => 'required|exists:entreprises,id',
            'date_debut'        => 'required|date',
            'date_fin'          => 'required|date|after:date_debut',
            'prix_reel'         => 'nullable|numeric|min:0',
        ]);

        $action->update($validated);

        return response()->json([
            'message' => 'Action mise à jour',
            'action'  => $action->fresh()->load(['theme', 'etablissement', 'entreprise']),
        ]);
    }

    public function destroy($id)
    {
        $action = Action::findOrFail($id);
        $action->delete();

        return response()->json(['message' => 'Action supprimée']);
    }

    public function demarrer($id)
    {
        $action = Action::findOrFail($id);

        if ($action->status !== 0) {
            return response()->json(['message' => 'L\'action ne peut pas être démarrée'], 422);
        }

        $action->update(['status' => 1, 'date_debut' => now()]);

        return response()->json([
            'message' => 'Action démarrée',
            'action'  => $action->fresh(),
        ]);
    }

    public function terminer($id)
    {
        $action = Action::findOrFail($id);

        if ($action->status !== 1) {
            return response()->json(['message' => 'L\'action n\'est pas en cours'], 422);
        }

        $action->update(['status' => 2, 'date_fin' => now()]);

        return response()->json([
            'message' => 'Action terminée',
            'action'  => $action->fresh(),
        ]);
    }

    public function annuler($id)
    {
        $action = Action::findOrFail($id);

        if ($action->status === 2) {
            return response()->json(['message' => 'Impossible d\'annuler une action terminée'], 422);
        }

        $action->update(['status' => 3]);

        return response()->json([
            'message' => 'Action annulée',
            'action'  => $action->fresh(),
        ]);
    }
}
