<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Entreprise;
use Illuminate\Http\Request;

class EntrepriseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Entreprise::with('user');

        if ($request->has('search') && $request->search != '') {
            $query->where('raison', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->paginate($request->per_page ?? 15));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'raison'   => 'required|string|max:100',
            'email'    => 'nullable|email|max:100',
            'users_id' => 'nullable|exists:users,id',
        ]);

        $entreprise = Entreprise::create($request->all());

        return response()->json($entreprise, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $entreprise = Entreprise::with('user')->findOrFail($id);
        return response()->json($entreprise);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'raison'   => 'string|max:100',
            'email'    => 'nullable|email|max:100',
            'users_id' => 'nullable|exists:users,id',
        ]);

        $entreprise = Entreprise::findOrFail($id);
        $entreprise->update($request->all());

        return response()->json($entreprise);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $entreprise = Entreprise::findOrFail($id);
        $entreprise->delete();

        return response()->json(null, 204);
    }

    /**
     * Get plans of an entreprise
     */
    public function plans($id)
    {
        $entreprise = Entreprise::findOrFail($id);
        return response()->json($entreprise->plans()->with('theme', 'etablissement')->get());
    }

    /**
     * Get actions of an entreprise
     */
    public function actions($id)
    {
        $entreprise = Entreprise::findOrFail($id);
        return response()->json($entreprise->actions()->with('theme', 'etablissement')->get());
    }
}
