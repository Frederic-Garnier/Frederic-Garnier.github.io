// Générateur statique sans dépendance : node build.mjs  →  dist/
// Aperçu local (liens sans basePath) : node build.mjs --local
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const LOCAL = process.argv.includes('--local');
const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
const baseUrl = String(cfg.baseUrl || '').replace(/\/+$/, '');
const basePath = LOCAL ? '' : String(cfg.basePath || '').replace(/\/+$/, '');

// Typographie française : espaces insécables (U+00A0) avant ? ! ; : » et % €
// (et après «) pour qu'une ponctuation ne se retrouve jamais seule en début de ligne.
const typo = s => String(s)
  .replace(/\s+([?!;:»])/g, '\u00A0$1')
  .replace(/«\s+/g, '«\u00A0')
  .replace(/(\d)\s+([%€])/g, '$1\u00A0$2');

const tpl = typo(readFileSync('src/template.html', 'utf8'));
const css = readFileSync('src/styles.css', 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s)
  .replace(/<[^>]+>/g, '').replace(/[\u00A0\u202F]/g, ' ')
  .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/\s+/g, ' ').trim();
const sub = (s, o) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in o ? o[k] : `{{${k}}}`));
const warnings = [];
const warn = m => { warnings.push(m); console.warn('⚠️  ' + m); };

function load(dir) {
  return readdirSync(dir).filter(f => f.endsWith('.html')).map(f => {
    const raw = readFileSync(join(dir, f), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!m) throw new Error(`${dir}/${f} : front matter manquant`);
    const p = { file: f, body: typo(m[2]) };
    m[1].split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0) p[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
    for (const k of ['title', 'description', 'alt', 'nav', 'crumb', 'serviceName']) if (p[k]) p[k] = typo(p[k]);
    p.slug ??= '';
    p.noindex = p.noindex === 'true';
    p.service = p.service === 'true';
    return p;
  }).sort((a, b) => a.file.localeCompare(b.file));
}

const pages = load('src/pages');
const bySlug = {};
for (const p of pages) { if (p.slug in bySlug) warn(`slug dupliqué « ${p.slug} »`); bySlug[p.slug] = p; }
const inbound = {};

// Contrôles SEO
for (const p of pages) {
  const id = p.slug || 'accueil';
  if (!p.title) warn(`${id} : title manquant`);
  if (!p.description) warn(`${id} : description manquante`);
  if (!p.noindex) {
    if (p.title && p.title.length > 60) warn(`${id} : title de ${p.title.length} car. (idéal ≤ 60)`);
    if (p.description && (p.description.length < 110 || p.description.length > 160))
      warn(`${id} : meta description de ${p.description.length} car. (visé 110–160)`);
  }
  if (/[\sA-Z]/.test(p.slug)) warn(`${id} : le slug doit être en minuscules, sans espace ni accent`);
  const h1 = (p.body.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) warn(`${id} : ${h1} balise(s) <h1> (il en faut exactement 1)`);
  for (const m of p.body.matchAll(/href="\{\{base\}\}\/([^"#?]*)/g)) {
    const target = m[1].replace(/\/+$/, '');
    if (!target || target.startsWith('assets/')) continue;
    if (!bySlug[target]) warn(`${id} : lien interne cassé « ${target} »`);
    else if (target !== p.slug) inbound[target] = (inbound[target] || 0) + 1;
  }
}
for (const p of pages) {
  if (!p.slug || p.slug === '404' || p.noindex) continue;
  if (!inbound[p.slug]) warn(`${p.slug} : aucune autre page ne pointe vers elle dans le corps (orpheline)`);
}
for (const k of ['title', 'description']) {
  const seen = {};
  for (const p of pages) {
    if (!p[k] || p.noindex) continue;
    if (seen[p[k]]) warn(`${k} identique sur « ${seen[p[k]]} » et « ${p.slug || 'accueil'} »`);
    seen[p[k]] = p.slug || 'accueil';
  }
}

// Coordonnées : jamais en dur dans les pages, tout vient de site.config.json
const phoneHref = cfg.phone ? String(cfg.phone).replace(/\s/g, '') : '';
const phoneIntl = phoneHref ? (phoneHref.startsWith('+') ? phoneHref : '+33' + phoneHref.slice(1)) : '';
const hasAddress = Boolean(cfg.address && cfg.postalCode && cfg.city);
const emailLink = cfg.email ? `<a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>` : '<span class="muted">Adresse e-mail à venir</span>';
const phoneLink = cfg.phone ? `<a href="tel:${phoneHref}">${esc(cfg.phone)}</a>` : '<span class="muted">Numéro à venir</span>';
const zoneText = cfg.zone ? esc(cfg.zone) : '<span class="muted">Zone d’intervention à préciser</span>';
const contactItems = [
  `<li><b>E-mail</b> ${cfg.email ? emailLink : '<span class="muted">À communiquer prochainement</span>'}</li>`,
  `<li><b>Téléphone</b> ${cfg.phone ? phoneLink : '<span class="muted">À communiquer prochainement</span>'}</li>`,
  `<li><b>Zone d’intervention</b> ${cfg.zone ? zoneText : '<span class="muted">À préciser</span>'}</li>`
];
if (cfg.linkedin) contactItems.push(`<li><b>LinkedIn</b> <a href="${esc(cfg.linkedin)}" rel="noopener">Profil Optimlean Solution</a></li>`);
const contactCta = cfg.email
  ? `<a class="btn" href="mailto:${esc(cfg.email)}?subject=${encodeURIComponent('Échange avec Optimlean Solution')}">Écrire à Optimlean Solution</a>`
  : cfg.phone ? `<a class="btn" href="tel:${phoneHref}">Appeler Optimlean Solution</a>` : '';
const contactInline = [cfg.email ? `<a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>` : '', cfg.phone ? `<a href="tel:${phoneHref}">${esc(cfg.phone)}</a>` : ''].filter(Boolean).join(' · ')
  || `<a href="${basePath}/contact/">Nous contacter</a>`;

const vars = {
  base: basePath, name: cfg.name, tagline: cfg.tagline, year: new Date().getFullYear(),
  email: cfg.email, phone: cfg.phone, emailLink, phoneLink, zoneText,
  contactList: `<ul class="contact-list">${contactItems.join('')}</ul>`, contactCta, contactInline,
  siretBlock: cfg.siret ? esc(cfg.siret) : '<span class="muted">à compléter</span>',
  addressBlock: hasAddress ? `${esc(cfg.address)}, ${esc(cfg.postalCode)} ${esc(cfg.city)}` : '<span class="muted">à compléter</span>'
};

// FAQ : les blocs <details class="faq"> servent de source unique au JSON-LD FAQPage.
const faqs = p => [...p.body.matchAll(/<details class="faq"[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
  .map(m => ({ q: strip(m[1]), a: strip(m[2]) }));

const orgNode = () => {
  const o = { '@type': hasAddress ? 'ProfessionalService' : 'Organization', name: cfg.name, url: baseUrl + '/', description: cfg.description || '' };
  if (hasAddress) o.address = { '@type': 'PostalAddress', streetAddress: cfg.address, postalCode: cfg.postalCode, addressLocality: cfg.city, addressCountry: 'FR' };
  if (cfg.email) o.email = cfg.email;
  if (phoneIntl) o.telephone = phoneIntl;
  if (cfg.linkedin) o.sameAs = [cfg.linkedin];
  return o;
};

function jsonld(p, url) {
  const g = [];
  if (p.slug === '') {
    g.push({ ...orgNode(), '@id': baseUrl + '/#organization' });
    g.push({ '@type': 'WebSite', name: cfg.name, url: baseUrl + '/', inLanguage: 'fr-FR', publisher: { '@id': baseUrl + '/#organization' } });
  } else if (!p.noindex) {
    g.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: baseUrl + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb || p.title, item: url }
    ] });
  }
  if (p.service) {
    const name = p.serviceName || p.crumb || p.title;
    g.push({ '@type': 'Service', name, serviceType: name, description: strip(p.description), url, provider: orgNode() });
  }
  const qs = faqs(p);
  if (qs.length) {
    g.push({ '@type': 'FAQPage', mainEntity: qs.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  }
  if (!g.length) return '';
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
}

const canonical = p => `${baseUrl}/${p.slug ? p.slug + '/' : ''}`;

function render(p) {
  const url = canonical(p);
  const out = sub(tpl, {
    css, content: typo(p.body), title: esc(p.title), description: esc(p.description), canonical: url,
    ogimage: `${baseUrl}/assets/og-image.png`, ogtype: 'website',
    robots: p.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large',
    jsonld: jsonld(p, url), year: vars.year
  });
  return sub(out, vars);
}

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
for (const p of pages) {
  if (p.slug === '404') { writeFileSync('dist/404.html', render(p)); continue; }
  const dir = join('dist', p.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), render(p));
}
writeFileSync('dist/robots.txt', sub(readFileSync('public/robots.txt', 'utf8'), { baseUrl }));
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.filter(p => !p.noindex && p.slug !== '404').map(p => {
    const lastmod = p.updated || p.date;
    return `  <url><loc>${canonical(p)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  }).join('\n') + '\n</urlset>\n');

console.log(`✅ ${pages.length} pages → dist/`);
console.log(warnings.length ? `⚠️  ${warnings.length} avertissement(s) SEO à corriger` : '✅ Aucun avertissement SEO');

const todo = [];
if (/USERNAME/.test(baseUrl) || /USERNAME/.test(cfg.basePath || '')) todo.push('site.config.json → baseUrl et basePath (pseudo GitHub + nom du dépôt)');
if (!cfg.email) todo.push('site.config.json → email professionnel');
if (!cfg.phone) todo.push('site.config.json → téléphone');
if (!cfg.zone) todo.push('site.config.json → zone d’intervention');
if (!cfg.siret) todo.push('site.config.json → SIRET');
if (!hasAddress) todo.push('site.config.json → adresse complète (active aussi le JSON-LD ProfessionalService)');
if (!cfg.linkedin) todo.push('site.config.json → LinkedIn (optionnel)');
if (todo.length && !LOCAL) console.log('ℹ️  À compléter avant mise en ligne :\n   - ' + todo.join('\n   - '));
if (LOCAL) console.log('ℹ️  Aperçu local : basePath ignoré (servir dist/ à la racine, ex. npx serve dist)');
