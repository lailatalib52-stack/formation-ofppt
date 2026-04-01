<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use Illuminate\Http\Request;

class CertificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(Certification::with('intervenant')->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'intervenant_id' => 'required|exists:intervenants,id',
            'intitule'       => 'required|string|max:255',
        ]);

        $certification = Certification::create($request->all());

        return response()->json($certification, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $certification = Certification::with('intervenant')->findOrFail($id);
        return response()->json($certification);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'intervenant_id' => 'exists:intervenants,id',
            'intitule'       => 'string|max:255',
        ]);

        $certification = Certification::findOrFail($id);
        $certification->update($request->all());

        return response()->json($certification);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $certification = Certification::findOrFail($id);
        $certification->delete();

        return response()->json(null, 204);
    }
}
