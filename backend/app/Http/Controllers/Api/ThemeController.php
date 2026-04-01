<?php
// ============================================================
// ThemeController
// ============================================================
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Theme;
use Illuminate\Http\Request;

class ThemeController extends Controller
{
    public function index(Request $request)
    {
        $query = Theme::with('domaine');
        if ($request->search) $query->where('intitule_theme', 'like', "%{$request->search}%");
        if ($request->domaine_id) $query->where('domaines_id', $request->domaine_id);
        if ($request->status !== null) $query->where('status', $request->status);
        return response()->json($query->paginate($request->per_page ?? 20));
    }
    public function store(Request $request)
    {
        $data = $request->validate([
            'domaines_id'     => 'required|exists:domaines,id',
            'intitule_theme'  => 'required|string|max:255',
            'duree_formation' => 'required|integer|min:1',
            'nb_participants_max' => 'nullable|integer|min:1',
            'objectifs'       => 'nullable|string',
            'status'          => 'boolean',
        ]);
        $theme = Theme::create($data);
        return response()->json(['message' => 'Thème créé', 'theme' => $theme->load('domaine')], 201);
    }
    public function show($id) { return response()->json(Theme::with(['domaine', 'plans'])->findOrFail($id)); }
    public function update(Request $request, $id)
    {
        $theme = Theme::findOrFail($id);
        $data = $request->validate([
            'domaines_id'     => 'required|exists:domaines,id',
            'intitule_theme'  => 'required|string|max:255',
            'duree_formation' => 'required|integer|min:1',
            'nb_participants_max' => 'nullable|integer|min:1',
            'objectifs'       => 'nullable|string',
            'status'          => 'boolean',
        ]);
        $theme->update($data);
        return response()->json(['message' => 'Thème mis à jour', 'theme' => $theme->fresh()->load('domaine')]);
    }
    public function destroy($id) { Theme::findOrFail($id)->delete(); return response()->json(['message' => 'Thème supprimé']); }
    public function byDomaine($domaineId) { return response()->json(Theme::where('domaines_id', $domaineId)->where('status', true)->get()); }
}
