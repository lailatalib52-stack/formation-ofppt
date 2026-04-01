<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Region;
use Illuminate\Http\Request;

class RegionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Region::query();

        if ($request->has('search') && $request->search != '') {
            $query->where('nom_region', 'like', '%' . $request->search . '%');
        }

        if ($request->has('per_page') && $request->per_page == 100) {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($request->per_page ?? 15));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'nom_region' => 'required|string|max:100',
                'users_id'   => 'nullable|exists:users,id',
            ]);

            $region = Region::create($request->all());

            return response()->json($region, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de la création : ' . $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $region = Region::findOrFail($id);
        return response()->json($region);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'nom_region' => 'string|max:100',
            'users_id'   => 'nullable|exists:users,id',
        ]);

        $region = Region::findOrFail($id);
        $region->update($request->all());

        return response()->json($region);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $region = Region::findOrFail($id);
        $region->delete();

        return response()->json(null, 204);
    }
}
