<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Intervenant;
use App\Models\Diplome;
use App\Models\Certification;
use Illuminate\Http\Request;

class IntervenantController extends Controller
{
    public function index(Request $request)
    {
        $query = Intervenant::with(['diplomes', 'certifications', 'competences', 'etablissement']);

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('nom', 'like', "%{$request->search}%")
                  ->orWhere('prenom', 'like', "%{$request->search}%")
                  ->orWhere('matricule', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        if ($request->type) {
            $query->where('type', $request->type);
        }

        if ($request->etablissement_id) {
            $query->where('etablissement_id', $request->etablissement_id);
        }

        $intervenants = $query->paginate($request->per_page ?? 15);

        return response()->json($intervenants);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'matricule'         => 'required|string|unique:intervenants',
            'nom'               => 'required|string|max:100',
            'prenom'            => 'required|string|max:100',
            'email'             => 'required|email|unique:intervenants',
            'adresse'           => 'nullable|string',
            'telephone'         => 'nullable|string|max:20',
            'date_naissance'    => 'nullable|date',
            'genre'             => 'required|in:M,F',
            'lieu_affectation'  => 'nullable|string',
            'type'              => 'required|in:interne,externe',
            'etablissement_id'  => 'nullable|exists:etablissements,id',
            'status'            => 'boolean',
        ]);

        $intervenant = Intervenant::create($validated);

        return response()->json([
            'message'     => 'Intervenant créé avec succès',
            'intervenant' => $intervenant->load(['diplomes', 'certifications']),
        ], 201);
    }

    public function show($id)
    {
        $intervenant = Intervenant::with(['diplomes', 'certifications', 'competences', 'etablissement', 'actions'])
            ->findOrFail($id);

        return response()->json($intervenant);
    }

    public function update(Request $request, $id)
    {
        $intervenant = Intervenant::findOrFail($id);

        $validated = $request->validate([
            'matricule'        => 'required|string|unique:intervenants,matricule,' . $id,
            'nom'              => 'required|string|max:100',
            'prenom'           => 'required|string|max:100',
            'email'            => 'required|email|unique:intervenants,email,' . $id,
            'adresse'          => 'nullable|string',
            'telephone'        => 'nullable|string|max:20',
            'date_naissance'   => 'nullable|date',
            'genre'            => 'required|in:M,F',
            'lieu_affectation' => 'nullable|string',
            'type'             => 'required|in:interne,externe',
            'etablissement_id' => 'nullable|exists:etablissements,id',
            'status'           => 'boolean',
        ]);

        $intervenant->update($validated);

        return response()->json([
            'message'     => 'Intervenant mis à jour',
            'intervenant' => $intervenant->fresh()->load(['diplomes', 'certifications']),
        ]);
    }

    public function destroy($id)
    {
        $intervenant = Intervenant::findOrFail($id);
        $intervenant->delete();

        return response()->json(['message' => 'Intervenant supprimé']);
    }

    public function addDiplome(Request $request, $id)
    {
        $intervenant = Intervenant::findOrFail($id);

        $validated = $request->validate([
            'intitule'         => 'required|string',
            'ecole_universite' => 'nullable|string',
            'annee_obtention'  => 'nullable|integer',
            'niveau'           => 'required|in:bac,bac+2,bac+3,bac+5,doctorat',
            'specialite'       => 'nullable|string',
        ]);

        $diplome = $intervenant->diplomes()->create($validated);

        return response()->json([
            'message' => 'Diplôme ajouté',
            'diplome' => $diplome,
        ], 201);
    }

    public function removeDiplome($id, $diplomeId)
    {
        $intervenant = Intervenant::findOrFail($id);
        $intervenant->diplomes()->where('id', $diplomeId)->delete();

        return response()->json(['message' => 'Diplôme supprimé']);
    }

    public function addCertification(Request $request, $id)
    {
        $intervenant = Intervenant::findOrFail($id);

        $validated = $request->validate([
            'code'             => 'nullable|string',
            'intitule'         => 'required|string',
            'type'             => 'nullable|string',
            'domaine'          => 'nullable|string',
            'organisme'        => 'nullable|string',
            'date_obtention'   => 'nullable|date',
        ]);

        $certification = $intervenant->certifications()->create($validated);

        return response()->json([
            'message'       => 'Certification ajoutée',
            'certification' => $certification,
        ], 201);
    }

    public function removeCertification($id, $certId)
    {
        $intervenant = Intervenant::findOrFail($id);
        $intervenant->certifications()->where('id', $certId)->delete();

        return response()->json(['message' => 'Certification supprimée']);
    }

    public function addCompetence(Request $request, $id)
    {
        $intervenant = Intervenant::findOrFail($id);

        $validated = $request->validate([
            'nom'         => 'required|string',
            'niveau'      => 'required|in:débutant,intermédiaire,expert',
            'description' => 'nullable|string',
        ]);

        $competence = $intervenant->competences()->create($validated);

        return response()->json([
            'message'    => 'Compétence ajoutée',
            'competence' => $competence,
        ], 201);
    }

    public function disponibles(Request $request, $themeId)
    {
        $intervenants = Intervenant::with(['competences'])
            ->where('status', true)
            ->whereDoesntHave('actions', function ($q) use ($request) {
                $q->where('status', 'en_cours')
                  ->when($request->date_debut, fn($q) => $q->where('date_debut', '<=', $request->date_debut))
                  ->when($request->date_fin, fn($q) => $q->where('date_fin', '>=', $request->date_fin));
            })
            ->get();

        return response()->json($intervenants);
    }
}
