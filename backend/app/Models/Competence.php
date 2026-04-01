<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Competence extends Model
{
    protected $fillable = ['intervenant_id','nom','niveau','description'];
    public function intervenant() { return $this->belongsTo(Intervenant::class); }
}
