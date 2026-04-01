<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Action extends Model
{
    protected $fillable = [
        'exercice','id_theme','id_etablissement','entreprises_id',
        'date_debut','date_fin','prix_reel','status',
        'themes_id','etablissements_id','intervenant_id','plan_id'
    ];
    protected $casts = ['date_debut' => 'datetime', 'date_fin' => 'datetime'];
    public function theme() { return $this->belongsTo(Theme::class, 'themes_id'); }
    public function etablissement() { return $this->belongsTo(Etablissement::class, 'etablissements_id'); }
    public function entreprise() { return $this->belongsTo(Entreprise::class, 'entreprises_id'); }
    public function intervenant() { return $this->belongsTo(Intervenant::class); }
}
