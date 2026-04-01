<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Entreprise extends Model
{
    protected $fillable = [
        'raison','email','site','logo','status','users_id',
        'representant','telephone1','telephone2','telephone3'
    ];
public function user() {
    return $this->belongsTo(User::class, 'users_id');
}

    public function plans() { return $this->hasMany(Plan::class, 'entreprises_id'); }
    public function actions() { return $this->hasMany(Action::class, 'entreprises_id'); }
}
