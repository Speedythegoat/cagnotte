# Cagnotte

Listes partagées entre potes avec calcul automatique des comptes (qui doit quoi à qui) et boutons de remboursement Revolut.

## Stack

- **Vite + React + TypeScript** (front)
- **Tailwind v4** (responsive, mobile-first)
- **Supabase** (auth Google + Postgres + RLS)
- **microlink.io** (preview de liens, 50 req/jour gratuit)
- **Revolut.me** (liens de paiement, zéro intégration)

## Setup (5 minutes)

### 1. Compte Supabase

1. Crée un projet sur https://supabase.com (gratuit)
2. Dans **SQL Editor** → New query → colle le contenu de `supabase/schema.sql` → **Run**
3. Dans **Authentication > Providers** :
   - **Email** : déjà activé (pour les magic links)
   - **Google** : active-le, suis le guide pour créer un OAuth client Google et coller le Client ID + Secret. Dans Google Cloud Console, ajoute comme redirect URI : `https://<ton-projet>.supabase.co/auth/v1/callback`
4. Dans **Project Settings > API**, copie :
   - `Project URL`
   - `anon public` key

### 2. Variables d'env

Copie `.env.example` en `.env` et remplis :

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...
```

### 3. Lancer

```
npm install
npm run dev
```

Ouvre http://localhost:5173

## Utilisation

1. Connexion Google (ou magic link mail)
2. **+ Nouvelle liste** → coche "Liste partagée" pour le local commun
3. Sur une liste : **Inviter** un pote par mail (il doit s'être déjà connecté une fois pour avoir un profil)
4. Colle un lien produit → titre + image auto, prix à remplir
5. Pour chaque item : qui a **payé**, **pour qui** (par défaut tout le monde)
6. Bouton **Comptes** → soldes + transferts simplifiés + lien Revolut direct
7. **Réglages** → ton pseudo Revolut (pour les boutons "Rembourser") + notifs par liste

## À venir (phase 2)

- Edge Function Supabase + Resend pour envoyer les mails d'alerte quand un item est ajouté (le toggle existe déjà côté UI)
- PWA (manifest + service worker) pour l'installation sur écran d'accueil mobile
- Vote 👍👎 par item

## Déploiement

```
npm run build
```

Push sur GitHub puis import dans Vercel/Netlify. Ajoute les deux variables `VITE_SUPABASE_*` dans les env du projet. Dans Supabase **Authentication > URL Configuration** → ajoute l'URL de prod aux redirect URLs autorisées.
