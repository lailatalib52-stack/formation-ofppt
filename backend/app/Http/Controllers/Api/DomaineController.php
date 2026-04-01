<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Domaine;
use Illuminate\Http\Request;

class DomaineController extends Controller
{
    public function index(Request $request)
    {
        $query = Domaine::query();
        if ($request->has('search') && $request->search != '') {
            $query->where('nom_domaine', 'like', '%' . $request->search . '%');
        }

        if ($request->has('per_page') && $request->per_page == 100) {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($request->per_page ?? 15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'status' => 'boolean'
        ]);

        $domaine = Domaine::create([
            'nom' => $request->nom,
            'status' => $request->status ?? 1
        ]);

        return response()->json([
            'message' => 'Domaine créé avec succès',
            'domaine' => $domaine
        ], 201);
    }
}
