# OFPPT — Plateforme Gestion Formation Continue
## Guide d'Installation Complet

---

## 🏗️ Architecture

```
ofppt-platform/
├── backend/          ← Laravel 10 (API REST)
│   ├── app/
│   │   ├── Http/Controllers/Api/   ← 10 contrôleurs API
│   │   ├── Models/                 ← 12 modèles Eloquent
│   ├── database/
│   │   ├── migrations/             ← Schéma BD complet
│   │   └── seeders/                ← Données initiales
│   └── routes/api.php              ← 40+ endpoints REST
└── frontend/         ← React 18 + Vite + Tailwind CSS
    └── src/
        ├── pages/                  ← 12 pages complètes
        ├── components/             ← Composants réutilisables
        ├── services/               ← Appels API Axios
        └── store/                  ← State Zustand
```

---

## ⚙️ Prérequis

| Outil        | Version minimale |
|--------------|------------------|
| PHP          | 8.1+             |
| Composer     | 2.x              |
| MySQL        | 8.0+             |
| Node.js      | 18+              |
| npm          | 9+               |

---

## 🔵 Installation Backend (Laravel)

### 1. Préparer l'environnement

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

### 2. Configurer la base de données

Éditer `.env` :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ofppt_formation
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe
```

Créer la base de données :
```sql
CREATE DATABASE ofppt_formation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Migrer et seeder

```bash
php artisan migrate --seed
```

### 4. Installer Sanctum (authentification API)

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

### 5. Publier les permissions Spatie

```bash
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
php artisan migrate
```

### 6. Configurer CORS

Dans `config/cors.php` :
```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:5173'],
'supports_credentials' => true,
```

### 7. Lancer le serveur

```bash
php artisan serve
# API disponible sur: http://localhost:8000/api
```

---

## 🟢 Installation Frontend (React)

### 1. Installer les dépendances

```bash
cd frontend
npm install
```

### 2. Configurer l'URL de l'API

Créer `frontend/.env` :
```env
VITE_API_URL=http://localhost:8000/api
```

### 3. Lancer le serveur de développement

```bash
npm run dev
# Interface disponible sur: http://localhost:5173
```

### 4. Build production

```bash
npm run build
# Fichiers dans: frontend/dist/
```

---

## 🔐 Comptes par défaut

| Rôle      | Email                  | Mot de passe  |
|-----------|------------------------|---------------|
| Admin     | admin@ofppt.ma         | Admin@2024    |
| Central   | central@ofppt.ma       | Central@2024  |

---

## 📡 Endpoints API principaux

### Authentification
| Méthode | URL                        | Description           |
|---------|----------------------------|-----------------------|
| POST    | /api/login                 | Connexion             |
| POST    | /api/register              | Inscription           |
| POST    | /api/logout                | Déconnexion           |
| GET     | /api/me                    | Profil courant        |
| PUT     | /api/profile               | Modifier profil       |
| PUT     | /api/change-password       | Changer mot de passe  |
| POST    | /api/forgot-password       | Mot de passe oublié   |

### Formation
| Méthode | URL                              | Description              |
|---------|----------------------------------|--------------------------|
| GET     | /api/domaines                    | Liste domaines           |
| GET     | /api/themes                      | Catalogue formations     |
| GET     | /api/themes/by-domaine/{id}      | Thèmes par domaine       |
| GET     | /api/plans                       | Plans de formation       |
| POST    | /api/plans                       | Créer un plan            |
| PUT     | /api/plans/{id}/annuler          | Annuler un plan          |
| PUT     | /api/plans/{id}/affecter-intervenant | Affecter intervenant |
| GET     | /api/actions                     | Actions de formation     |
| PUT     | /api/actions/{id}/demarrer       | Démarrer action          |
| PUT     | /api/actions/{id}/terminer       | Terminer action          |

### Intervenants
| Méthode | URL                                        | Description           |
|---------|--------------------------------------------|-----------------------|
| GET     | /api/intervenants                          | Liste intervenants    |
| POST    | /api/intervenants/{id}/diplomes            | Ajouter diplôme       |
| DELETE  | /api/intervenants/{id}/diplomes/{did}      | Supprimer diplôme     |
| POST    | /api/intervenants/{id}/certifications      | Ajouter certification |
| POST    | /api/intervenants/{id}/competences         | Ajouter compétence    |
| GET     | /api/intervenants/disponibles/{themeId}    | Disponibles           |

### Rapports
| Méthode | URL                              | Description              |
|---------|----------------------------------|--------------------------|
| GET     | /api/dashboard                   | KPIs généraux            |
| GET     | /api/dashboard/stats             | Stats pour graphiques    |
| GET     | /api/reports/formations-par-region| Par région              |
| GET     | /api/reports/formations-par-domaine| Par domaine            |
| GET     | /api/reports/taux-realisation    | Taux de réalisation      |

---

## 🎨 Pages Frontend

| Page                | URL                    | Rôles autorisés           |
|---------------------|------------------------|---------------------------|
| Tableau de bord     | /dashboard             | Tous                      |
| Intervenants        | /intervenants          | admin, central, regional  |
| Détail intervenant  | /intervenants/:id      | admin, central, regional  |
| Domaines            | /domaines              | admin, central            |
| Offre de formation  | /themes                | Tous                      |
| Plans formation     | /plans                 | Tous                      |
| Détail plan         | /plans/:id             | Tous                      |
| Actions formation   | /actions               | Tous                      |
| Entreprises         | /entreprises           | admin, central, regional  |
| Établissements      | /etablissements        | admin, central, regional  |
| Utilisateurs        | /users                 | admin                     |
| Rapports & Stats    | /reports               | admin, central            |
| Mon profil          | /profile               | Tous                      |

---

## 🚀 Déploiement Production

### Backend sur serveur

```bash
# Sur le serveur
git clone <repo>
cd backend
composer install --no-dev --optimize-autoloader
cp .env.example .env
# Configurer .env pour production
php artisan key:generate
php artisan migrate --seed --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Apache/Nginx : pointer le DocumentRoot vers /backend/public
```

### Frontend sur serveur

```bash
cd frontend
npm ci
npm run build
# Copier dist/ vers le serveur web
# Configurer le serveur pour servir index.html pour toutes les routes (SPA)
```

### Configuration Nginx (exemple)

```nginx
# API Laravel
server {
    listen 80;
    server_name api.ofppt.ma;
    root /var/www/ofppt/backend/public;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}

# Frontend React
server {
    listen 80;
    server_name ofppt.ma;
    root /var/www/ofppt/frontend/dist;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 📦 Technologies utilisées

### Backend
- **Laravel 10** — Framework PHP
- **Laravel Sanctum** — Authentification API par tokens
- **Spatie Permission** — Gestion des rôles et permissions
- **MySQL 8** — Base de données relationnelle

### Frontend
- **React 18** — UI Framework
- **Vite** — Bundler ultra-rapide
- **Tailwind CSS** — Styles utilitaires
- **TanStack Query** — Gestion des données asynchrones
- **Zustand** — State management
- **React Hook Form** — Formulaires performants
- **Recharts** — Graphiques et visualisations
- **Axios** — Client HTTP
- **React Router v6** — Navigation SPA
- **Lucide React** — Icônes
- **React Toastify** — Notifications

---

## 📝 Notes importantes

1. **CORS** : Configurer `SANCTUM_STATEFUL_DOMAINS` dans `.env` avec le domaine frontend
2. **Token** : Stocké dans `localStorage` côté frontend, envoyé via header `Authorization: Bearer {token}`
3. **Permissions** : 5 rôles (`admin`, `central`, `regional`, `local`, `entreprise`)
4. **Pagination** : Toutes les listes sont paginées (15 items/page par défaut)
5. **Filtres** : Chaque liste supporte la recherche et les filtres par statut/exercice

---

© 2024 OFPPT — Plateforme Gestion Formation Continue
