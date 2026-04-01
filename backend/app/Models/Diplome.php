<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Diplome extends Model
{
    protected $fillable = ['intervenant_id','intitule','ecole_universite','annee_obtention','niveau','specialite'];
    public function intervenant() { return $this->belongsTo(Intervenant::class); }
}
