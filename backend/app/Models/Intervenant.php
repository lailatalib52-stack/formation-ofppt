<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Intervenant extends Model
{
    protected $fillable = [
        'matricule','nom','prenom','email','adresse','telephone',
        'date_naissance','genre','lieu_affectation','type',
        'etablissement_id','status'
    ];
    public function etablissement() { return $this->belongsTo(Etablissement::class); }
    public function diplomes() { return $this->hasMany(Diplome::class); }
    public function certifications() { return $this->hasMany(Certification::class); }
    public function competences() { return $this->hasMany(Competence::class); }
    public function actions() { return $this->hasMany(Action::class); }
}
