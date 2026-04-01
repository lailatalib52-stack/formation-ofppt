<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Theme extends Model
{
    protected $fillable = ['domaines_id','intitule_theme','duree_formation','nb_participants_max','objectifs','status'];
    public function domaine() { return $this->belongsTo(Domaine::class, 'domaines_id'); }
    public function plans() { return $this->hasMany(Plan::class); }
    public function actions() { return $this->hasMany(Action::class, 'themes_id'); }
}
