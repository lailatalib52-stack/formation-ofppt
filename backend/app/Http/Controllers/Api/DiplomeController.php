<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Diplome;
use Illuminate\Http\Request;

class DiplomeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Diplome::with('intervenant')->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'intervenant_id' => 'required|exists:intervenants,id',
            'intitule'       => 'required|string|max:255',
            'niveau'         => 'required|in:bac,bac+2,bac+3,bac+5,doctorat',
        ]);

        $diplome = Diplome::create($request->all());

        return response()->json($diplome, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $diplome = Diplome::with('intervenant')->findOrFail($id);
        return response()->json($diplome);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'intervenant_id' => 'exists:intervenants,id',
            'intitule'       => 'string|max:255',
            'niveau'         => 'in:bac,bac+2,bac+3,bac+5,doctorat',
        ]);

        $diplome = Diplome::findOrFail($id);
        $diplome->update($request->all());

        return response()->json($diplome);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $diplome = Diplome::findOrFail($id);
        $diplome->delete();

        return response()->json(null, 204);
    }
}
