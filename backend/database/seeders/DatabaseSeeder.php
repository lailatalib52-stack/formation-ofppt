<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Region;
use App\Models\Etablissement;
use App\Models\Entreprise;
use App\Models\Domaine;
use App\Models\Theme;
use App\Models\Intervenant;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Roles
        $roles = ['admin', 'central', 'regional', 'local', 'entreprise'];
        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'api']);
        }

        // Admin User
        $admin = User::create([
            'name'     => 'Administrateur OFPPT',
            'email'    => 'admin@ofppt.ma',
            'password' => Hash::make('Admin@2024'),
        ]);
        $admin->assignRole('admin');

        // Central User
        $central = User::create([
            'name'     => 'Gestionnaire Central',
            'email'    => 'central@ofppt.ma',
            'password' => Hash::make('Central@2024'),
        ]);
        $central->assignRole('central');

        // Regions
        $regions = [
            ['nom_region' => 'Casablanca-Settat'],
            ['nom_region' => 'Rabat-Salé-Kénitra'],
            ['nom_region' => 'Marrakech-Safi'],
            ['nom_region' => 'Fès-Meknès'],
            ['nom_region' => 'Tanger-Tétouan-Al Hoceima'],
            ['nom_region' => 'Souss-Massa'],
            ['nom_region' => 'Oriental'],
        ];
        foreach ($regions as $r) {
            Region::create($r);
        }

        // Etablissements
        $efps = [
            ['nom_efp' => 'ISTA HAY RIAD', 'regions_id' => 1, 'ville' => 'Casablanca'],
            ['nom_efp' => 'ISMONTICA', 'regions_id' => 1, 'ville' => 'Casablanca'],
            ['nom_efp' => 'ISTA AKKARI', 'regions_id' => 2, 'ville' => 'Rabat'],
            ['nom_efp' => 'ISTA SIDI YOUSSEF', 'regions_id' => 3, 'ville' => 'Marrakech'],
        ];
        foreach ($efps as $efp) {
            Etablissement::create($efp);
        }

        // Entreprises
        $entreprises = [
            ['raison' => 'OCP SA', 'email' => 'formation@ocp.ma', 'telephone1' => '0522000000'],
            ['raison' => 'Maroc Telecom', 'email' => 'rh@maroctelecom.ma', 'telephone1' => '0522111111'],
            ['raison' => 'ONEE', 'email' => 'formation@onee.ma', 'telephone1' => '0522222222'],
            ['raison' => 'RAM', 'email' => 'drh@royalairmaroc.ma', 'telephone1' => '0522333333'],
        ];
        foreach ($entreprises as $e) {
            Entreprise::create($e);
        }

        // Domaines
        $domaines = [
            'Digital & Technologies de l\'Information',
            'Industrie & Production',
            'Génie Civil & BTP',
            'Management & Administration',
            'Commerce & Marketing',
            'Tourisme & Hôtellerie',
            'Agroalimentaire',
            'Santé & Sécurité',
        ];
        foreach ($domaines as $d) {
            Domaine::create(['nom_domaine' => $d]);
        }

        // Themes
        $themes = [
            ['domaines_id' => 1, 'intitule_theme' => 'Cybersécurité et Protection des Données', 'duree_formation' => 5, 'nb_participants_max' => 20],
            ['domaines_id' => 1, 'intitule_theme' => 'Développement Web Full Stack', 'duree_formation' => 10, 'nb_participants_max' => 15],
            ['domaines_id' => 1, 'intitule_theme' => 'Intelligence Artificielle et Machine Learning', 'duree_formation' => 7, 'nb_participants_max' => 15],
            ['domaines_id' => 1, 'intitule_theme' => 'Cloud Computing - AWS/Azure', 'duree_formation' => 5, 'nb_participants_max' => 20],
            ['domaines_id' => 2, 'intitule_theme' => 'Maintenance Industrielle Préventive', 'duree_formation' => 5, 'nb_participants_max' => 25],
            ['domaines_id' => 2, 'intitule_theme' => 'Lean Manufacturing', 'duree_formation' => 3, 'nb_participants_max' => 30],
            ['domaines_id' => 3, 'intitule_theme' => 'AutoCAD et Conception Assistée', 'duree_formation' => 5, 'nb_participants_max' => 20],
            ['domaines_id' => 4, 'intitule_theme' => 'Management de Projet - PMP', 'duree_formation' => 5, 'nb_participants_max' => 25],
            ['domaines_id' => 4, 'intitule_theme' => 'Leadership et Management d\'équipe', 'duree_formation' => 3, 'nb_participants_max' => 20],
            ['domaines_id' => 5, 'intitule_theme' => 'Marketing Digital et Réseaux Sociaux', 'duree_formation' => 4, 'nb_participants_max' => 25],
        ];
        foreach ($themes as $t) {
            Theme::create($t);
        }

        // Intervenants
        $intervenants = [
            [
                'matricule' => 'INT-001', 'nom' => 'BENALI', 'prenom' => 'Mohammed',
                'email' => 'm.benali@ofppt.ma', 'genre' => 'M', 'type' => 'interne',
                'etablissement_id' => 1, 'lieu_affectation' => 'Casablanca'
            ],
            [
                'matricule' => 'INT-002', 'nom' => 'TAHIRI', 'prenom' => 'Fatima',
                'email' => 'f.tahiri@ofppt.ma', 'genre' => 'F', 'type' => 'interne',
                'etablissement_id' => 2, 'lieu_affectation' => 'Casablanca'
            ],
            [
                'matricule' => 'EXT-001', 'nom' => 'ALAOUI', 'prenom' => 'Karim',
                'email' => 'k.alaoui@consultant.ma', 'genre' => 'M', 'type' => 'externe',
                'etablissement_id' => null, 'lieu_affectation' => 'Rabat'
            ],
        ];
        foreach ($intervenants as $i) {
            Intervenant::create($i);
        }

        $this->command->info('✅ Base de données initialisée avec succès!');
        $this->command->info('👤 Admin: admin@ofppt.ma / Admin@2024');
        $this->command->info('👤 Central: central@ofppt.ma / Central@2024');
    }
}
