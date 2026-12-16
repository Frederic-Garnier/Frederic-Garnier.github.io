# AGENTS.md – consignes pour tout agent qui travaille sur ce site

## Mission
Site vitrine d’**Optimlean Solution**, cabinet de conseil B2B en transformation d’entreprise, excellence opérationnelle, management de transition et déploiement du Lean management. Public visé : dirigeants, COMEX, directions industrielles et des opérations.
But n°1 : **maximiser le référencement Google** sur les requêtes métier : conseil en transformation d’entreprise, excellence opérationnelle, performance industrielle, Lean management, management de transition, amélioration continue, flux pièce à pièce, pilotage de la performance…

⚠️ **Positionnement à ne pas déformer** : ce n’est pas un site de coaching pour « devenir son propre patron ». C’est du conseil en organisation et performance industrielle pour dirigeants. Ne pas dériver vers ce sujet.

Stratégie SEO : **pas de blog d’articles**. Une page par intention de recherche (accueil hub + 4 pages offres) + une page FAQ riche (FAQPage) + À propos + Contact. C’est le **maillage interne** entre ces pages qui fait monter l’ensemble.
Le contenu d’origine fourni par le client est archivé dans `archive/optimlean-solution-site-local.html` (source de vérité ; **ne jamais la modifier**). Le site est construit à partir de cette maquette, sans inventer de faits.

## Règles SEO (non négociables)
1. **1 page = 1 intention de recherche = 1 `<h1>`**. Le `<h1>` porte l’expression clé et reste proche du `title`. Le build vérifie qu’il y a exactement un `<h1>` par page.
2. `title` ≤ 60 caractères ; `description` 110–160 caractères, qui **répond ou promet la réponse** et contient l’expression clé. Aucun `title` ni `description` identique entre deux pages (le build avertit).
3. **Pas de cannibalisation** : avant d’écrire, vérifier qu’aucune page ne vise déjà la même requête. **Zéro contenu dupliqué** entre pages : résumer en une phrase et faire un lien.
4. Contenu : accueil ~700 mots, pages offres 450–900 mots, FAQ ~900 mots. Paragraphes courts, `<h2>` formulés comme des sous-questions, **réponse directe dès l’introduction**, ton professionnel, clair et concret, orthographe et typographie françaises soignées.
5. **Maillage** : chaque page offre pointe dans le corps du texte vers ≥ 2 autres pages internes (autre offre, FAQ, contact). Chaque page indexable doit recevoir ≥ 1 lien entrant depuis le corps d’une autre page ; le build signale les pages orphelines. Ancres descriptives (jamais « cliquez ici »). Toujours utiliser `{{base}}/slug/` pour les liens internes (`{{base}}/` pour l’accueil, `{{base}}/#expertises` pour une ancre de l’accueil). Le menu et le pied de page ne comptent pas dans le maillage éditorial.
6. Mots-clés métier naturels (transformation d’entreprise, excellence opérationnelle, performance industrielle, Lean management, management de transition, amélioration continue, flux pièce à pièce, One Piece Flow, Quality Management, pilotage de la performance, supply chain, CAPEX, résolution de problèmes…), **jamais de bourrage**. Pas de ciblage géographique inventé : la zone d’intervention n’a pas encore été fournie par le client.
7. **FAQ** : utiliser uniquement ce balisage dans le corps de la page :
   ```html
   <details class="faq" id="ancre-en-minuscules"><summary>Question ?</summary><p>Réponse…</p></details>
   ```
   Le build génère automatiquement le JSON-LD `FAQPage` à partir de ces blocs : **ne jamais écrire de JSON-LD à la main**. Pas de question/réponse dupliquée entre deux pages. Réponses de 40–110 mots, factuelles, avec liens internes naturels si utile. La page `faq` est la FAQ principale ; chaque page offre peut avoir 1–2 questions spécifiques à son sujet.
8. JSON-LD généré par `build.mjs` : `Organization` (devient automatiquement `ProfessionalService` avec `PostalAddress` dès que `address`, `postalCode` et `city` sont renseignés dans `site.config.json`), `WebSite`, `Service` (pages offres), `BreadcrumbList`, `FAQPage`.
9. **Ne rien inventer** : aucun chiffre, pourcentage, durée type, nom de client, référence, certification, diplôme, nombre d’années d’expérience, zone d’intervention, promesse de résultat garanti. S’en tenir à la maquette et aux informations confirmées par le client (`TODO.md`). En cas de doute, demander plutôt que compléter.
10. Chaque modification de fond d’une page : mettre à jour `updated:` dans son front matter (devient `lastmod` dans `sitemap.xml`).
11. Images : WebP, `alt` descriptif, `width`/`height` renseignés, `loading="lazy"` sauf image principale, aucun texte incrusté, ≤ ~60 Ko pour les images de page. Pas d’image hotlinkée. L’image Open Graph `public/assets/og-image.png` reste en 1200×630.
12. Formulations prudentes et mesurables (« objectifs mesurables », « suivre les gains après déploiement »), conformes au discours du client ; pas de garantie de résultat chiffré.

## Typographie française (automatique)
`build.mjs` insère des **espaces insécables** (U+00A0) avant `? ! ; : »` et après `«`, ainsi que devant `%` et `€`, dans les contenus, les `title`, `description` et le gabarit. Écrire normalement avec une espace simple : **ne pas saisir `&nbsp;` à la main**. Utiliser les apostrophes typographiques `’` et les guillemets `« »` avec espaces simples. Les titres utilisent `text-wrap: balance` (CSS).

## Identité visuelle
Palette de la maquette : navy `#0b1c2b`, bleu `#2f6d8d`, cyan `#83c4d2`, or `#c5a36a`, papier `#f4f6f7`, encre `#172633`. Police système uniquement (aucune police web). Marque : carré incliné bleu avec croix cyan/or (`public/assets/favicon.svg` et `.brand-mark` en CSS). Le CSS est centralisé dans `src/styles.css` et inliné dans chaque page.

## Performance et mobile (priorité absolue)
Mobile-first. **Pas de JavaScript, pas de police web, pas de framework** : le CSS est inliné. Cibles tactiles confortables, texte ≥ 17 px, contrastes AA, focus visible. Vérifier tout changement à **360 px** de large (aucun débordement horizontal) et avec Lighthouse mobile (viser 95+ partout).

## Workflow
- Éditer `src/` et `site.config.json` (**jamais `dist/`**, généré et ignoré par Git).
- Lancer `node build.mjs`, **corriger tous les avertissements** (le build contrôle titles, descriptions, `<h1>`, liens internes cassés, orphelines, doublons).
- Aperçu local : `node build.mjs --local` (ignore `basePath`) puis servir `dist/` (ex. `npx serve dist`). Toujours relancer `node build.mjs` ensuite.
- Committer sur `main` : déploiement automatique GitHub Pages via `.github/workflows/deploy.yml`.
- `site.config.json` est la **source unique** des coordonnées (`name`, `tagline`, `description`, `baseUrl`, `basePath`, `email`, `phone`, `zone`, `address`, `postalCode`, `city`, `siret`, `linkedin`) : ne jamais les recopier en dur dans les pages. Un champ vide s’affiche proprement comme « à venir / à préciser » ; ne pas mettre de fausses coordonnées. Utiliser `{{base}}` devant chaque lien ou asset interne et les variables `{{emailLink}}`, `{{phoneLink}}`, `{{contactList}}`, `{{contactInline}}`, etc. fournies par le build.

## Structure des pages
`src/pages/*.html` : front matter YAML simple entre `---` puis HTML. Champs : `slug` (vide pour l’accueil), `title`, `description`, `updated`, `crumb` (libellé du fil d’Ariane), `service: true` + `serviceName` pour une page offre (génère le JSON-LD `Service`), `noindex: true` pour les pages hors index (mentions légales, 404).
Pages actuelles : `accueil` (slug vide), `conseil-transformation-entreprise`, `excellence-operationnelle-performance-industrielle`, `management-de-transition`, `deploiement-lean-management`, `a-propos`, `faq`, `contact`, `mentions-legales` (noindex), `404` (noindex, générée en `dist/404.html`).
Le menu et le pied de page sont dans `src/template.html` (liens statiques) : si une page est ajoutée ou renommée, penser à mettre à jour le gabarit et le maillage.

## TODO.md — canal de communication avec le client
Le client écrit ses demandes directement dans `TODO.md` (racine du dépôt). **Ce fichier ne doit jamais être supprimé**, même vide : c’est son canal de communication.
Quand un point est traité, supprimer **uniquement les lignes concernées** (après vérification avec `node build.mjs`), sans toucher au reste du fichier ni aux demandes en cours. Ne jamais réécrire ni reformuler les demandes du client.
Les demandes **hors code** (nom de domaine, DNS, GitHub Pages, Google Search Console, Bing Webmaster Tools, coordonnées, mentions légales…) restent suivies dans `TODO.md` : elles ne se règlent pas dans le dépôt, ne pas les supprimer avant que le client confirme.

## Domaine et mise en ligne
Le client **n’a pas encore de nom de domaine** ; le site fonctionne en attendant sur GitHub Pages.
- Tant qu’il n’y a pas de domaine : `baseUrl: "https://<pseudo-github>.github.io/<depot>"` et `basePath: "/<depot>"`. Les valeurs actuelles (`USERNAME`, `optimlean-solution`) sont des **placeholders à remplacer** avant mise en ligne (le build les liste en fin de sortie).
- Ne pas créer de fichier `CNAME` tant que le domaine n’est pas acheté.
- Quand le domaine arrivera : `basePath: ""`, `baseUrl: "https://www.domaine.fr"`, renseigner le domaine dans GitHub *Settings › Pages › Custom domain* + DNS (procédure détaillée dans `README.md`), puis Search Console.
- Une fois en ligne : déclarer `sitemap.xml` dans Google Search Console et Bing Webmaster Tools.

## Backlog de questions FAQ à traiter (une réponse chacune)
Questions déjà traitées dans `faq` et les pages offres : voir ces fichiers avant d’ajouter (ne pas dupliquer). Pistes pour la suite :
1. Quelle différence entre Lean management et Six Sigma ?
2. Quels sont les sept gaspillages (Muda) dans le Lean ?
3. Qu’est-ce que le management visuel et à quoi sert-il ?
4. Qu’est-ce que la cartographie des flux (VSM) ?
5. Qu’est-ce que le TRS (taux de rendement synthétique) et comment l’améliorer ?
6. Qu’est-ce que le Kaizen et comment l’organiser en entreprise ?
7. Qu’est-ce que le SMED (réduction des temps de changement de série) ?
8. Qu’est-ce que la Maintenance Productive Totale (TPM) ?
9. Quel est le rôle du manager de proximité dans une démarche Lean ?
10. Comment réussir un plan de redressement industriel ?
11. Quand recourir à un directeur industriel de transition ?
12. Quelles particularités du Lean dans l’agroalimentaire ?
13. Comment évaluer la maturité Lean d’une entreprise ?
14. Comment pérenniser une démarche Lean après la mission du consultant ?

(Vérifier chaque formulation dans Google Suggest / « Autres questions posées » avant rédaction. Chaque nouvelle question doit être reliée à une page offre ou à l’accueil par un lien interne.)
