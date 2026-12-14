# Simplifiedaction

Application web pour consulter un **score simplifié** des actions (recherche par nom ou ticker). Projet réalisé pendant mon BTS SIO option SLAM.

**Stack** : Node.js, Express, PostgreSQL, JavaScript, API Finnhub, Stripe, Jest.

## Démarrage

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Lancer le serveur** (sert le frontend + API)
   ```bash
   npm start
   ```
   Puis ouvrir http://localhost:3000

3. **Optionnel** : copier `.env.example` en `.env` et adapter `PORT`, `JWT_SECRET`, `FINNHUB_API_KEY`, `DATABASE_URL` (PostgreSQL pour persister les comptes ; sinon stockage en mémoire).

4. **Tests automatisés** : `npm test` (Jest + supertest). Voir **[doc/TESTS_AUTOMATISES.md](doc/TESTS_AUTOMATISES.md)** pour la description complète.

## Structure du projet

```
Simplifiedaction/
├── public/           # Frontend
│   ├── index.html    # Accueil + recherche + actualités RSS
│   ├── login.html, register.html, compte.html (auth)
│   ├── contact.html, liste-sp500.html
│   ├── css/          # style.css, pages.css
│   └── js/main.js, auth.js (token JWT, header connecté/invité)
├── lib/
│   ├── db.js         # PostgreSQL (users) ; table créée automatiquement si besoin
│   ├── finnhub.js    # Client API Finnhub (search, quote, profile)
│   └── score.js      # computeScore(quote, profile) — note 0–10
├── routes/
│   ├── api.js        # GET /api/search (Finnhub + cache), GET /api/news (RSS)
│   └── auth.js       # POST /auth/register, /auth/login, GET /auth/me (Argon2 + JWT, BDD ou mémoire)
├── app.js            # Application Express (exportée pour les tests)
├── server.js         # Point d'entrée (démarre l'app)
├── tests/            # Tests automatisés (Jest + supertest)
├── Simplifiedaction.sql  # Schéma PostgreSQL
├── .env.example      # PORT, JWT_SECRET, FINNHUB_API_KEY, DATABASE_URL
└── doc/              # Installation PostgreSQL, modèle de données, tests
```

## API

| Méthode | Route | Description |
|---------|--------|-------------|
| GET | `/api/search?q=...` | Recherche → score simplifié pour tous ; **rendement, risque, explication** si JWT Premium. Historise en BDD si PostgreSQL. |
| GET | `/api/notations/history?ticker=...` | Historique des scores (3 entrées Basic, 15 Premium avec JWT). |
| GET | `/api/news?ticker=...` | Actualités RSS Yahoo Finance pour le ticker (ex. AAPL) |
| GET | `/api/favorites/dashboard` | Dashboard favoris + dernières notations (auth) |
| POST | `/auth/register` | Inscription (email, password) → JWT |
| POST | `/auth/login` | Connexion (email, password) → JWT |
| GET | `/auth/me` | Profil (header `Authorization: Bearer <token>`) |

Mots de passe hashés avec **Argon2**. Session = **JWT** (7 jours). Comptes : **PostgreSQL** si `DATABASE_URL` est défini, sinon **mémoire**.

## Base de données

- Définir `DATABASE_URL=postgresql://user:password@localhost:5432/simplifiedaction` dans `.env`.
- **Créer la base et le schéma** : voir **[doc/POSTGRESQL_SETUP.md](doc/POSTGRESQL_SETUP.md)** pour installer PostgreSQL, créer la base et exécuter `Simplifiedaction.sql` (toutes les tables du projet).
- Les tables utilisées par l'application sont aussi créées automatiquement au premier usage si elles n'existent pas.
- Sans `DATABASE_URL`, les comptes sont gardés en mémoire et perdus au redémarrage.

## Stripe

- **Page abonnements** : `public/abonnements.html` — bouton « S'abonner » (connecté) → redirection Stripe Checkout.
- **Backend** : `POST /api/stripe/create-checkout-session` (auth), `POST /api/stripe/webhook` (body brut).
- **.env** : `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_ID` (obligatoire), `STRIPE_WEBHOOK_SECRET` (pour mettre à jour la BDD).
- **Stripe Dashboard** : créer un **Produit** + **Prix** récurrent (ex. 9,99 €/mois), copier l’id du prix (`price_xxx`) dans `STRIPE_PRICE_ID`. Pour le webhook : URL `https://ton-domaine.com/api/stripe/webhook`, événements `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
- **Compte** : `GET /auth/me` retourne `isPremium: true/false`. La table `stripe_subscriptions` est créée automatiquement si BDD configurée. Au retour de Stripe Checkout, `POST /api/stripe/verify-session` active le Premium sans attendre le webhook (utile en local).

## Dashboard & Premium

- **Dashboard** : `public/favoris.html` — `GET /api/favorites/dashboard` (stats, tableau, dernières notations).
- **Premium** : analyses détaillées (rendement, risque, explication) et historique étendu ; envoyer `Authorization: Bearer <token>` sur `/api/search` et `/api/notations/history`.

## Documentation

- [Installation de PostgreSQL](doc/POSTGRESQL_SETUP.md)
- [Modèle conceptuel de données](doc/MCD_MERISE.md) et [schéma DBML](doc/Simplifiedaction.dbml)
- [Tests automatisés](doc/TESTS_AUTOMATISES.md)
