<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $fillable = [
        'exercice','etablissements_id','themes_id','entreprises_id',
        'nbjours','nbparticipantsmax','cout_previsionnel',
        'date_debut_previsionnelle','nombre_groupes',
        'intervenant_id','status'
    ];
    protected $casts = ['date_debut_previsionnelle' => 'date'];
    public function theme() { return $this->belongsTo(Theme::class, 'themes_id'); }
    public function etablissement() { return $this->belongsTo(Etablissement::class, 'etablissements_id'); }
    public function entreprise() { return $this->belongsTo(Entreprise::class, 'entreprises_id'); }
    public function intervenant() { return $this->belongsTo(Intervenant::class); }
    public function actions() { return $this->hasMany(Action::class); }
}
