<?php
// database/migrations/2024_01_01_000001_create_ofppt_tables.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Roles (via spatie/laravel-permission - auto-created)
        // Users
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->string('poste')->nullable();
            $table->string('departement')->nullable();
            $table->string('telephone')->nullable();
            $table->text('adresse')->nullable();
            $table->boolean('status')->default(true);
            $table->rememberToken();
            $table->timestamps();
        });

        // Regions
        Schema::create('regions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('users_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('nom_region', 100);
            $table->timestamps();
        });

        // Etablissements
        Schema::create('etablissements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('users_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('regions_id')->constrained('regions')->cascadeOnDelete();
            $table->string('nom_efp', 255);
            $table->string('adresse', 255)->nullable();
            $table->string('tel', 45)->nullable();
            $table->string('ville', 45)->nullable();
            $table->string('status', 45)->default('actif');
            $table->timestamps();
        });

        // Entreprises
        Schema::create('entreprises', function (Blueprint $table) {
            $table->id();
            $table->string('raison', 100);
            $table->string('email', 100)->nullable();
            $table->string('site', 100)->nullable();
            $table->string('logo', 100)->nullable();
            $table->integer('status')->default(1);
            $table->foreignId('users_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('representant', 100)->nullable();
            $table->string('telephone1', 45)->nullable();
            $table->string('telephone2', 45)->nullable();
            $table->string('telephone3', 45)->nullable();
            $table->timestamps();
        });

        // Domaines
        Schema::create('domaines', function (Blueprint $table) {
            $table->id();
            $table->string('nom_domaine', 255);
            $table->integer('status')->default(1);
            $table->timestamps();
        });

        // Themes
        Schema::create('themes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('domaines_id')->constrained('domaines')->cascadeOnDelete();
            $table->string('intitule_theme', 255);
            $table->integer('duree_formation');
            $table->integer('nb_participants_max')->nullable();
            $table->text('objectifs')->nullable();
            $table->integer('status')->default(1);
            $table->timestamps();
        });

        // Intervenants
        Schema::create('intervenants', function (Blueprint $table) {
            $table->id();
            $table->string('matricule')->unique();
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('email')->unique();
            $table->text('adresse')->nullable();
            $table->string('telephone', 20)->nullable();
            $table->date('date_naissance')->nullable();
            $table->enum('genre', ['M', 'F']);
            $table->string('lieu_affectation')->nullable();
            $table->enum('type', ['interne', 'externe'])->default('interne');
            $table->foreignId('etablissement_id')->nullable()->constrained('etablissements')->nullOnDelete();
            $table->boolean('status')->default(true);
            $table->timestamps();
        });

        // Diplomes
        Schema::create('diplomes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('intervenant_id')->constrained('intervenants')->cascadeOnDelete();
            $table->string('intitule');
            $table->string('ecole_universite')->nullable();
            $table->integer('annee_obtention')->nullable();
            $table->enum('niveau', ['bac', 'bac+2', 'bac+3', 'bac+5', 'doctorat']);
            $table->string('specialite')->nullable();
            $table->timestamps();
        });

        // Certifications
        Schema::create('certifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('intervenant_id')->constrained('intervenants')->cascadeOnDelete();
            $table->string('code')->nullable();
            $table->string('intitule');
            $table->string('type')->nullable();
            $table->string('domaine')->nullable();
            $table->string('organisme')->nullable();
            $table->date('date_obtention')->nullable();
            $table->timestamps();
        });

        // Competences
        Schema::create('competences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('intervenant_id')->constrained('intervenants')->cascadeOnDelete();
            $table->string('nom');
            $table->enum('niveau', ['débutant', 'intermédiaire', 'expert']);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Plans
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->integer('exercice');
            $table->foreignId('etablissements_id')->constrained('etablissements')->cascadeOnDelete();
            $table->foreignId('themes_id')->constrained('themes')->cascadeOnDelete();
            $table->foreignId('entreprises_id')->constrained('entreprises')->cascadeOnDelete();
            $table->integer('nbjours')->nullable();
            $table->integer('nbparticipantsmax')->nullable();
            $table->float('cout_previsionnel')->nullable();
            $table->date('date_debut_previsionnelle')->nullable();
            $table->integer('nombre_groupes')->default(1);
            $table->foreignId('intervenant_id')->nullable()->constrained('intervenants')->nullOnDelete();
            $table->integer('status')->default(0); // 0=planifié, 1=en_cours, 2=terminé, 3=annulé
            $table->timestamps();
        });

        // Actions
        Schema::create('actions', function (Blueprint $table) {
            $table->id();
            $table->integer('exercice')->nullable();
            $table->datetime('date_debut')->nullable();
            $table->datetime('date_fin')->nullable();
            $table->float('prix_reel')->nullable();
            $table->integer('status')->default(0); // 0=planifiée, 1=en_cours, 2=terminée, 3=annulée
            $table->foreignId('themes_id')->nullable()->constrained('themes')->nullOnDelete();
            $table->foreignId('entreprises_id')->nullable()->constrained('entreprises')->nullOnDelete();
            $table->foreignId('etablissements_id')->nullable()->constrained('etablissements')->nullOnDelete();
            $table->foreignId('intervenant_id')->nullable()->constrained('intervenants')->nullOnDelete();
            $table->foreignId('plan_id')->nullable()->constrained('plans')->nullOnDelete();
            $table->timestamps();
        });

        // Password reset tokens
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('actions');
        Schema::dropIfExists('plans');
        Schema::dropIfExists('competences');
        Schema::dropIfExists('certifications');
        Schema::dropIfExists('diplomes');
        Schema::dropIfExists('intervenants');
        Schema::dropIfExists('themes');
        Schema::dropIfExists('domaines');
        Schema::dropIfExists('entreprises');
        Schema::dropIfExists('etablissements');
        Schema::dropIfExists('regions');
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
    }
};
