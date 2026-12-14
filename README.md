<p align="center">
  <img src="doc/images/banniere.png" alt="Simplifiedaction : un score simple pour chaque action" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-1a2332?style=for-the-badge&logo=nodedotjs&logoColor=f59e0b" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-1a2332?style=for-the-badge&logo=express&logoColor=f59e0b" alt="Express">
  <img src="https://img.shields.io/badge/PostgreSQL-1a2332?style=for-the-badge&logo=postgresql&logoColor=f59e0b" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/JavaScript-1a2332?style=for-the-badge&logo=javascript&logoColor=f59e0b" alt="JavaScript">
  <img src="https://img.shields.io/badge/Stripe-1a2332?style=for-the-badge&logo=stripe&logoColor=f59e0b" alt="Stripe">
  <img src="https://img.shields.io/badge/Jest-1a2332?style=for-the-badge&logo=jest&logoColor=f59e0b" alt="Jest">
</p>

**Simplifiedaction** est une application web qui résume une action boursière en une note de 0 à 10. Elle s'adresse aux personnes qui débutent en bourse : on cherche une entreprise par son nom ou son ticker, et le score s'affiche.

Projet réalisé pendant mon BTS SIO option SLAM.

<p align="center">
  <img src="doc/images/accueil.png" alt="Page d'accueil avec la recherche d'une action" width="85%">
</p>

## Fonctionnalités

| Gratuit | Avec un compte | Premium |
|---|---|---|
| Recherche et score simplifié | Favoris | Rendement, risque et explication du score |
| Actualités de l'entreprise (Yahoo Finance) | Dashboard avec les dernières notations | Historique étendu (15 notations au lieu de 3) |
| Liste des entreprises du S&P 500 | | Abonnement par Stripe Checkout |

<p align="center">
  <img src="doc/images/recherche.png" alt="Résultat de la recherche AAPL : Apple Inc., score 4.6" width="70%">
</p>

## Comment le score est calculé

La note part de 5, puis elle est ajustée avec les données Finnhub du jour :

```
score = 5 + (variation du jour en % / 10) - (risque × 0,5)
```

Le risque, entre 0,3 et 1, augmente avec l'écart entre le plus haut et le plus bas de la journée. Le calcul se trouve dans [`lib/score.js`](lib/score.js).

> Ce score est pédagogique et ne constitue pas un conseil en investissement.

## Démarrage

Il faut Node.js 18 ou plus récent.

```bash
git clone https://github.com/BibiFinance/Simplified_action.git
cd Simplified_action
npm install
npm start
```

Ouvrir ensuite http://localhost:3000. L'application démarre sans configuration, avec des données simulées et des comptes gardés en mémoire.

### Configuration

Pour activer toutes les fonctions, copier `.env.example` en `.env` et le compléter :

| Variable | Rôle |
|---|---|
| `PORT` | Port du serveur (3000 par défaut) |
| `JWT_SECRET` | Signature des sessions, à changer en production |
| `FINNHUB_API_KEY` | Cours réels ; sans clé, les scores sont simulés |
| `DATABASE_URL` | PostgreSQL ; sans elle, les comptes sont perdus au redémarrage |
| `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_ID` | Abonnement Premium |
| `STRIPE_WEBHOOK_SECRET` | Mise à jour des abonnements par webhook |

**Base de données** : suivre [le guide PostgreSQL](doc/POSTGRESQL_SETUP.md). Les tables utilisées par l'application sont aussi créées au premier usage si elles n'existent pas.

**Stripe** : créer un produit avec un prix récurrent et copier son identifiant (`price_...`) dans `STRIPE_PRICE_ID`. Le webhook est `/api/stripe/webhook`, avec les événements `checkout.session.completed`, `customer.subscription.updated` et `customer.subscription.deleted`. En local, `POST /api/stripe/verify-session` active le Premium au retour du paiement, sans webhook.

### Tests

```bash
npm test
```

Les tests (Jest et supertest) couvrent le calcul du score et les routes de l'API. [Voir le détail](doc/TESTS_AUTOMATISES.md).

## Liste du S&P 500

<p align="center">
  <img src="doc/images/sp500.png" alt="Tableau des entreprises du S&P 500 avec recherche et tri" width="85%">
</p>

## API

Les routes marquées « oui » demandent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Description | Connexion |
|---|---|---|---|
| GET | `/api/search?q=` | Score d'une action (détails si Premium) | facultative |
| GET | `/api/notations/history?ticker=` | Historique des scores | facultative |
| GET | `/api/news?ticker=` | Actualités Yahoo Finance | non |
| GET | `/api/sp500/list` | Entreprises du S&P 500 | non |
| GET | `/api/favorites` | Liste des favoris | oui |
| GET | `/api/favorites/dashboard` | Favoris et dernières notations | oui |
| POST | `/api/favorites` | Ajouter un favori | oui |
| DELETE | `/api/favorites/:ticker` | Retirer un favori | oui |
| POST | `/api/stripe/create-checkout-session` | Démarrer l'abonnement | oui |
| POST | `/api/stripe/verify-session` | Confirmer l'abonnement | oui |
| POST | `/auth/register` | Inscription, renvoie un JWT | non |
| POST | `/auth/login` | Connexion, renvoie un JWT | non |
| GET | `/auth/me` | Profil et statut Premium | oui |

Les mots de passe sont hachés avec Argon2 et les sessions JWT durent 7 jours.

## Structure

```
Simplified_action/
├── public/                # Pages HTML, CSS et JavaScript
├── routes/                # api, auth, favorites, sp500, stripe
├── lib/                   # Score, Finnhub, PostgreSQL, statut Premium
├── data/sp500.json        # Liste des entreprises
├── scripts/               # Mise à jour du S&P 500, vérification BDD
├── tests/                 # Tests automatisés
├── doc/                   # Documentation et captures
├── Simplifiedaction.sql   # Schéma PostgreSQL
├── app.js                 # Application Express
└── server.js              # Point d'entrée
```

## Documentation

- [Installation de PostgreSQL](doc/POSTGRESQL_SETUP.md)
- [Modèle conceptuel de données](doc/MCD_MERISE.md) et [schéma DBML](doc/Simplifiedaction.dbml)
- [Tests automatisés](doc/TESTS_AUTOMATISES.md)
