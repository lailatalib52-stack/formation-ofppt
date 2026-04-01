<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class EtablissementController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            Log::info('Etablissements index called. User: ' . ($request->user()->name ?? 'Guest'));
            
            $query = Etablissement::with(['region', 'user']);

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where('nom_efp', 'like', '%' . $search . '%');
                Log::info('Searching etablissements with: ' . $search);
            }

            $results = $query->paginate($request->per_page ?? 15);
            Log::info('Etablissements found: ' . $results->total());

            return response()->json($results);
        } catch (\Exception $e) {
            Log::error('Etablissements index error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nom_efp'    => 'required|string|max:255',
            'regions_id' => 'required|exists:regions,id',
            'users_id'   => 'nullable|exists:users,id',
            'status'     => 'string|max:45',
        ]);

        $etablissement = Etablissement::create($request->all());

        return response()->json($etablissement, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $etablissement = Etablissement::with('region', 'user')->findOrFail($id);
        return response()->json($etablissement);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'nom_efp'    => 'string|max:255',
            'regions_id' => 'exists:regions,id',
            'users_id'   => 'nullable|exists:users,id',
            'status'     => 'string|max:45',
        ]);

        $etablissement = Etablissement::findOrFail($id);
        $etablissement->update($request->all());

        return response()->json($etablissement);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $etablissement = Etablissement::findOrFail($id);
        $etablissement->delete();

        return response()->json(null, 204);
    }

    /**
     * Get intervenants of an etablissement
     */
    public function intervenants($id)
    {
        $etablissement = Etablissement::findOrFail($id);
        return response()->json($etablissement->intervenants);
    }
}
