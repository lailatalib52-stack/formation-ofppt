<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\IntervenantController;
use App\Http\Controllers\Api\DiplomeController;
use App\Http\Controllers\Api\CertificationController;
use App\Http\Controllers\Api\DomaineController;
use App\Http\Controllers\Api\ThemeController;
use App\Http\Controllers\Api\EntrepriseController;
use App\Http\Controllers\Api\EtablissementController;
use App\Http\Controllers\Api\RegionController;
use App\Http\Controllers\Api\PlanController;
use App\Http\Controllers\Api\ActionController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/change-password', [AuthController::class, 'changePassword']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    // Regions
    Route::apiResource('regions', RegionController::class);

    // Etablissements
    Route::apiResource('etablissements', EtablissementController::class);
    Route::get('/etablissements/{id}/intervenants', [EtablissementController::class, 'intervenants']);

    // Intervenants
    Route::apiResource('intervenants', IntervenantController::class);
    Route::post('/intervenants/{id}/diplomes', [IntervenantController::class, 'addDiplome']);
    Route::delete('/intervenants/{id}/diplomes/{diplomeId}', [IntervenantController::class, 'removeDiplome']);
    Route::post('/intervenants/{id}/certifications', [IntervenantController::class, 'addCertification']);
    Route::delete('/intervenants/{id}/certifications/{certId}', [IntervenantController::class, 'removeCertification']);
    Route::post('/intervenants/{id}/competences', [IntervenantController::class, 'addCompetence']);
    Route::get('/intervenants/disponibles/{themeId}', [IntervenantController::class, 'disponibles']);

    // Diplomes
    Route::apiResource('diplomes', DiplomeController::class);

    // Certifications
    Route::apiResource('certifications', CertificationController::class);

    // Domaines
    Route::apiResource('domaines', DomaineController::class);

    // Themes
    Route::apiResource('themes', ThemeController::class);
    Route::get('/themes/by-domaine/{domaineId}', [ThemeController::class, 'byDomaine']);

    // Entreprises
    Route::apiResource('entreprises', EntrepriseController::class);
    Route::get('/entreprises/{id}/plans', [EntrepriseController::class, 'plans']);
    Route::get('/entreprises/{id}/actions', [EntrepriseController::class, 'actions']);

    // Plans de formation
    Route::apiResource('plans', PlanController::class);
    Route::put('/plans/{id}/annuler', [PlanController::class, 'annuler']);
    Route::put('/plans/{id}/affecter-intervenant', [PlanController::class, 'affecterIntervenant']);

    // Actions de formation
    Route::apiResource('actions', ActionController::class);
    Route::put('/actions/{id}/demarrer', [ActionController::class, 'demarrer']);
    Route::put('/actions/{id}/terminer', [ActionController::class, 'terminer']);
    Route::put('/actions/{id}/annuler', [ActionController::class, 'annuler']);

    // Users management (admin)
    Route::apiResource('users', UserController::class);
    Route::put('/users/{id}/toggle-status', [UserController::class, 'toggleStatus']);
    Route::get('/roles', [UserController::class, 'roles']);

    // Reports / Stats
    Route::prefix('reports')->group(function () {
        Route::get('/formations-par-region', [DashboardController::class, 'formationsParRegion']);
        Route::get('/formations-par-domaine', [DashboardController::class, 'formationsParDomaine']);
        Route::get('/taux-realisation', [DashboardController::class, 'tauxRealisation']);
        Route::get('/entreprises-actives', [DashboardController::class, 'entreprisesActives']);
    });
});
