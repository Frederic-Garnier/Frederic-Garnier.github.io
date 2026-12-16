# Site d’Optimlean Solution – conseil en transformation et performance industrielle

Site statique zéro dépendance (Node.js sert uniquement à générer `dist/`) : **[https://frederic-garnier.github.io/](https://frederic-garnier.github.io/)** (placeholder le temps que le dépôt et le nom de domaine soient créés).
Objectif : **référencement Google** sur le conseil en transformation d’entreprise, l’excellence opérationnelle, la performance industrielle, le Lean management et le management de transition. Lire `AGENTS.md` avant toute modification.

> Positionnement : conseil B2B pour dirigeants et directions industrielles (et non coaching « devenir son propre patron »).
> Maquette d’origine fournie par le client, conservée telle quelle : `archive/optimlean-solution-site-local.html`.

## Utilisation

```bash
node build.mjs            # génère dist/ + contrôles SEO (titles, descriptions, h1, liens, orphelines)
node build.mjs --local    # aperçu local : liens sans basePath
npx serve dist            # prévisualisation locale (après build --local)
```

Le build affiche aussi les champs de `site.config.json` restant à compléter avant mise en ligne.

## Structure

```
site.config.json          nom, tagline, baseUrl/basePath, e-mail, téléphone, zone, adresse, SIRET, LinkedIn
build.mjs                 génère les pages, sitemap.xml, robots.txt, JSON-LD (Organization, Service, FAQPage, BreadcrumbList)
src/template.html         gabarit commun (head SEO, header, footer)
src/styles.css            CSS unique, inliné dans chaque page
src/pages/*.html          pages : accueil, 4 offres, à propos, FAQ, contact, mentions légales, 404
public/                   copié tel quel dans dist/ (favicon, og-image, robots.txt, .nojekyll)
archive/                  maquette HTML d’origine (ne pas modifier)
.github/workflows/        déploiement GitHub Pages à chaque push sur main
AGENTS.md                 consignes SEO et éditoriales pour tout agent / intervenant
TODO.md                   demandes et informations à compléter par le client
```

Pages et intentions :
- `/` — accueil hub (conseil en transformation et performance industrielle)
- `/conseil-transformation-entreprise/`
- `/excellence-operationnelle-performance-industrielle/`
- `/management-de-transition/`
- `/deploiement-lean-management/`
- `/a-propos/`, `/faq/` (12 questions, JSON-LD FAQPage), `/contact/`
- `/mentions-legales/` (noindex), `404.html`

## Mise en ligne (GitHub Pages)

1. Créer un dépôt GitHub (par exemple `optimlean-solution`) et pousser ce dossier sur la branche `main`.
2. Dans le dépôt : *Settings › Pages › Source : GitHub Actions*.
3. Dans `site.config.json`, remplacer `USERNAME` par le pseudo GitHub et adapter `baseUrl` / `basePath` au nom du dépôt, par exemple :
   ```json
   "baseUrl": "https://mon-pseudo.github.io/optimlean-solution",
   "basePath": "/optimlean-solution"
   ```
   Puis committer sur `main` : le workflow `.github/workflows/deploy.yml` construit et publie `dist/` automatiquement.
4. Compléter les coordonnées dans `site.config.json` (e-mail, téléphone, zone d’intervention, SIRET, adresse complète, LinkedIn). Ne jamais les écrire en dur dans les pages.
5. Une fois le site en ligne : déclarer `https://…/sitemap.xml` dans Google Search Console et Bing Webmaster Tools.

## Ajouter le nom de domaine (quand le client l’aura)

On garde `www.domaine.fr` comme adresse principale (celle qui sera dans `site.config.json`) ; l’adresse sans `www` redirigera vers elle.

1. Dans `site.config.json` : `"basePath": ""` et `"baseUrl": "https://www.domaine.fr"`, puis `node build.mjs` et commit.
2. Sur GitHub : *Settings › Pages › Custom domain* → saisir `www.domaine.fr` → **Save**. Avec un déploiement par GitHub Actions, c’est ce champ qui fait foi (ne pas compter sur un fichier `CNAME` tant que la publication passe par Actions).
3. Chez le registrar (zone DNS du domaine) : supprimer les anciens enregistrements `A` pour `@` et `www` s’ils pointent ailleurs, puis ajouter :
   - `A` · `@` · `185.199.108.153`
   - `A` · `@` · `185.199.109.153`
   - `A` · `@` · `185.199.110.153`
   - `A` · `@` · `185.199.111.153`
   - `CNAME` · `www` · `<pseudo-github>.github.io.`
4. Attendre la propagation DNS (de quelques minutes à 24 h), puis sur GitHub cocher *Enforce HTTPS* (le certificat peut prendre jusqu’à 24 h).
5. Vérifier : `Resolve-DnsName www.domaine.fr -Type CNAME` et `Resolve-DnsName domaine.fr -Type A`.
6. Dans Google Search Console : ajouter la propriété `https://www.domaine.fr/`, valider (TXT chez le registrar ou balise HTML), soumettre `sitemap.xml`. Faire de même dans Bing Webmaster Tools. Garder l’ancienne propriété `https://<pseudo>.github.io/optimlean-solution/` quelques semaines : GitHub redirige automatiquement.

## Ajouter une page ou une question FAQ

Créer un fichier dans `src/pages/` avec un front matter :

```html
---
slug: mon-slug-en-minuscules
title: Titre ≤ 60 caractères avec l’expression clé
crumb: Libellé du fil d’Ariane
description: Description de 110 à 160 caractères qui promet la réponse.
updated: 2026-12-16
service: true            # uniquement pour une page offre (JSON-LD Service)
serviceName: Nom du service
---
<article class="page"> … un seul <h1> … </article>
```

Puis `node build.mjs` : le terminal signale titres/descriptions hors limites, liens cassés et pages orphelines. Ajouter la page au menu/pied de page (`src/template.html`) et surtout un lien entrant depuis le corps d’une autre page.

Pour une question FAQ, ajouter dans le corps de la page :

```html
<details class="faq" id="ancre-en-minuscules"><summary>La question ?</summary><p>La réponse…</p></details>
```

Le JSON-LD `FAQPage` est généré automatiquement à partir de ces blocs. Ne pas dupliquer une question déjà présente ailleurs.

## À compléter avec le client (voir aussi `TODO.md`)

- Pseudo GitHub + nom du dépôt (puis `baseUrl` / `basePath`), ou nom de domaine.
- Adresse e-mail professionnelle, téléphone, zone d’intervention.
- Raison sociale, SIRET, adresse du siège (obligatoires dans les mentions légales ; l’adresse complète active aussi le JSON-LD `ProfessionalService`).
- Lien LinkedIn (optionnel).
- Validation par le client des textes et affirmations (expérience, secteurs, formulation des offres).
