<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    protected $fillable = ['users_id','nom_region'];
    public function etablissements() { return $this->hasMany(Etablissement::class, 'regions_id'); }
}
