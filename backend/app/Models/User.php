<?php
// ============================
// App\Models\User.php
// ============================

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;
    protected $guard_name = 'api';

    protected $fillable = [
        'name',
        'email',
        'password',
        'poste',
        'departement',
        'telephone',
        'adresse',
        'status'
    ];

    protected $hidden = [
        'password',
        'remember_token'
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed'
    ];

    // علاقة مع entreprise
    public function entreprise()
    {
        return $this->hasOne(Entreprise::class, 'users_id');
    }

    // علاقة مع etablissement
    public function etablissement()
    {
        return $this->hasOne(Etablissement::class, 'users_id');
    }
}
