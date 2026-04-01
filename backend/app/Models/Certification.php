<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Certification extends Model
{
    protected $fillable = ['intervenant_id','code','intitule','type','domaine','organisme','date_obtention'];
    public function intervenant() { return $this->belongsTo(Intervenant::class); }
}
