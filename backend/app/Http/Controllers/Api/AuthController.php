<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role'     => ['required', 'string', 'in:admin,central,regional,local,entreprise'],
        ]);

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $user->assignRole($request->role);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Inscription réussie',
            'user'    => $user->load('roles'),
            'token'   => $token,
        ], 201);
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        $request->validate([
            'email'    => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        // جلب الـ user مع العلاقات ديالو
        $user  = User::where('email', $request->email)
            ->with('roles', 'entreprise', 'etablissement')
            ->first();

        $token = $user->createToken('auth_token')->plainTextToken;

        // هنا غادي يبان entreprise فالـ JSON مباشرة
        return response()->json([
            'message'    => 'Connexion réussie',
            'user'       => $user,
            'entreprise' => $user->entreprise, // البيانات ديال entreprise
            'token'      => $token,
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie']);
    }

    /**
     * Get current user
     */
    public function me(Request $request)
    {
        $user = $request->user()->load('roles', 'entreprise', 'etablissement');

        return response()->json([
            'user'       => $user,
            'entreprise' => $user->entreprise, // نفس الشي هنا
        ]);
    }

    // باقي الميثودات (updateProfile, changePassword, forgotPassword, resetPassword) تبقاو بحال ما هما
}
