'use strict';
/* Nathan Rebourg — Portfolio 2026 · interactions du thème « Maison » (vanilla JS, sans dépendance) */
document.documentElement.classList.add('js');

const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const prefersReduced = () => reduceMotionQuery.matches;
const root = document.documentElement;

/* ------------------------------------------------------------------ Modes Obsidienne / Albâtre */
// Le mode est appliqué avant le premier rendu par un court script dans <head> ; ici on gère
// le bouton (en-tête et menu mobile), la mémorisation et la synchronisation entre onglets.
const THEME_KEY = 'nr-theme';
const THEME_NAMES = { obsidienne: 'Obsidienne', albatre: 'Albâtre' };
const currentTheme = () => (root.getAttribute('data-theme') === 'albatre' ? 'albatre' : 'obsidienne');
const themeToggles = [...document.querySelectorAll('[data-theme-toggle]')];
const themeMeta = document.querySelector('meta[name="theme-color"]');
const syncThemeUI = () => {
  const light = currentTheme() === 'albatre';
  themeToggles.forEach(button => {
    button.hidden = false;
    button.setAttribute('aria-pressed', String(light));
    button.title = light ? 'Revenir au mode Obsidienne' : 'Passer au mode Albâtre';
  });
  if (themeMeta) themeMeta.setAttribute('content', light ? '#F5F0E6' : '#0B0A09');
};
const applyTheme = name => {
  if (name === 'albatre') root.setAttribute('data-theme', 'albatre');
  else root.removeAttribute('data-theme');
  syncThemeUI();
  window.dispatchEvent(new CustomEvent('nr:themechange', { detail: { theme: currentTheme() } }));
};
const setTheme = name => {
  const next = name === 'albatre' ? 'albatre' : 'obsidienne';
  try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* navigation privée : le choix vaut pour la page */ }
  if (next === currentTheme()) return next;
  // Fondu enchaîné entre les deux matières (View Transitions), immédiat en mouvement réduit
  if (document.startViewTransition && !prefersReduced() && !document.hidden) {
    root.classList.add('theme-fading');
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.finished.finally(() => root.classList.remove('theme-fading'));
  } else {
    applyTheme(next);
  }
  return next;
};
const toggleTheme = () => setTheme(currentTheme() === 'albatre' ? 'obsidienne' : 'albatre');
themeToggles.forEach(button => button.addEventListener('click', toggleTheme));
window.addEventListener('storage', event => {
  if (event.key === THEME_KEY) applyTheme(event.newValue === 'albatre' ? 'albatre' : 'obsidienne');
});
syncThemeUI();

/* ------------------------------------------------------------------ Menu */
const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
if (menuButton && navigation) {
  menuButton.hidden = false;
  const closeMenu = (restoreFocus = false) => {
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    if (wasOpen && restoreFocus) menuButton.focus();
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const first = navigation.querySelector('a');
      if (first) first.focus();
    }
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu(true);
    // Garder le focus dans le menu ouvert (mobile)
    if (event.key === 'Tab' && navigation.classList.contains('is-open')) {
      const items = [menuButton, ...[...navigation.querySelectorAll('a, button')].filter(item => !item.hidden && item.offsetParent !== null)];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  const mobileQuery = window.matchMedia('(max-width: 860px)');
  const syncMenu = () => {
    menuButton.hidden = !mobileQuery.matches;
    if (!mobileQuery.matches) closeMenu();
  };
  mobileQuery.addEventListener('change', syncMenu);
  syncMenu();
}

/* ------------------------------------------------------------------ Navigation active */
// Page courante (aria-current="page"), rubrique d'appartenance des pages projet, et sur
// l'accueil un « scroll-spy » qui suit la section lue. Un filet champagne glisse sous le lien actif.
if (navigation) {
  const here = location.pathname.split('/').pop() || 'index.html';
  const links = [...navigation.querySelectorAll('a:not(.nav-contact)')];
  const indicator = document.createElement('span');
  indicator.className = 'nav-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  navigation.appendChild(indicator);
  let activeLink = null;
  const placeIndicator = () => {
    if (!activeLink || !activeLink.offsetWidth) { navigation.classList.remove('has-active'); return; }
    indicator.style.setProperty('--x', `${activeLink.offsetLeft + 2}px`);
    indicator.style.setProperty('--w', `${Math.max(0, activeLink.offsetWidth - 4)}px`);
    navigation.classList.add('has-active');
  };
  const setActive = link => {
    if (link === activeLink) return;
    links.forEach(item => item.classList.toggle('is-active', item === link));
    activeLink = link;
    placeIndicator();
  };
  navigation.querySelectorAll('a').forEach(link => {
    const target = link.getAttribute('href').split('#')[0].split('/').pop();
    if (target === here && !link.getAttribute('href').includes('#')) link.setAttribute('aria-current', 'page');
  });
  const pageLink = links.find(link => link.getAttribute('aria-current') === 'page');
  const isProjectPage = /^page-(nrclip|liaison|youtube|portfolio)$/.test([...document.body.classList].find(name => /^page-(?!inner)/.test(name)) || '');
  const contactLink = navigation.querySelector('.nav-contact');
  if (pageLink) setActive(pageLink);
  else if (isProjectPage) setActive(links.find(link => /#projets$/.test(link.getAttribute('href'))) || null);

  // Accueil : section lue = la dernière dont le haut a franchi 40 % de la fenêtre
  const spied = document.body.classList.contains('page-home')
    ? links.map(link => {
        const hash = link.getAttribute('href').split('#')[1];
        const section = hash && document.getElementById(hash);
        return section ? { link, section } : null;
      }).filter(Boolean)
    : [];
  const contactSection = spied.length ? document.getElementById('contact') : null;
  const spy = () => {
    const line = window.innerHeight * 0.4;
    let current = null;
    spied.forEach(entry => {
      const rect = entry.section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) current = entry.link;
    });
    setActive(current);
    if (contactLink && contactSection) {
      const rect = contactSection.getBoundingClientRect();
      contactLink.classList.toggle('is-active', rect.top <= line && rect.bottom > 0);
    }
  };
  if (spied.length) {
    let spyFrame = 0;
    window.addEventListener('scroll', () => {
      if (!spyFrame) spyFrame = requestAnimationFrame(() => { spyFrame = 0; spy(); });
    }, { passive: true });
    spy();
  }
  window.addEventListener('resize', placeIndicator, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);
  window.addEventListener('load', placeIndicator);
}

/* ------------------------------------------------------------------ Racine du site */
// URL absolue de la racine, déduite de l'emplacement réel de site.js. C'est l'équivalent exact
// du préfixe attendu : "" sur index.html, "../" sur pages/*.html, et sur la 404 la <base>
// détectée par son script (PR #2), qui résout « assets/site.js » même sous une URL imbriquée
// (/Portfolio2026/pages/introuvable.html). Repli : <base>, puis dossier /pages/.
const siteRoot = (() => {
  const script = document.querySelector('script[src$="assets/site.js"]');
  try { if (script && script.src) return new URL('../', script.src).href; } catch (error) { /* repli ci-dessous */ }
  if (document.querySelector('base[href]')) return document.baseURI;
  return new URL(/\/pages\/[^/]*$/.test(location.pathname) ? '../' : './', location.href).href;
})();
const siteURL = path => new URL(path, siteRoot).href;
const pathKey = pathname => pathname.replace(/index\.html$/, '');

/* ------------------------------------------------------------------ Notifications (toast) */
// Une seule région polie, présente dès le chargement : les lecteurs d'écran annoncent chaque message.
const toastRegion = document.createElement('div');
toastRegion.className = 'toast-region';
toastRegion.setAttribute('role', 'status');
toastRegion.setAttribute('aria-live', 'polite');
toastRegion.setAttribute('aria-atomic', 'true');
document.body.appendChild(toastRegion);
let toastTimer = 0;
const showToast = (message, { tone = 'info', swatch = '' } = {}) => {
  clearTimeout(toastTimer);
  const toast = document.createElement('p');
  toast.className = `toast toast--${tone}`;
  const mark = document.createElement('span');
  mark.className = swatch ? 'toast-swatch' : 'toast-mark';
  mark.setAttribute('aria-hidden', 'true');
  if (swatch) mark.style.setProperty('--swatch', swatch);
  const text = document.createElement('span');
  text.textContent = message;
  toast.append(mark, text);
  toastRegion.replaceChildren(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('is-in')));
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-in');
    setTimeout(() => toast.remove(), prefersReduced() ? 0 : 480);
  }, tone === 'error' ? 4200 : 2800);
};

/* ------------------------------------------------------------------ Fenêtres modales (partagé) */
// Verrouille le défilement, rend le reste de la page inerte (piège de focus natif) et
// fournit un piège Tab de secours pour les navigateurs sans « inert ».
const lockPage = modal => {
  root.style.setProperty('--scrollbar-gap', `${Math.max(0, window.innerWidth - root.clientWidth)}px`);
  root.classList.add('has-modal');
  [...document.body.children].forEach(child => {
    if (child === modal || child === toastRegion || child.tagName === 'SCRIPT' || child.inert) return;
    child.inert = true;
    child.setAttribute('data-modal-inert', '');
  });
};
const unlockPage = () => {
  root.classList.remove('has-modal');
  document.querySelectorAll('[data-modal-inert]').forEach(child => {
    child.inert = false;
    child.removeAttribute('data-modal-inert');
  });
};
const trapTab = (event, container) => {
  const items = [...container.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])')]
    .filter(item => !item.disabled && !item.hidden && item.getClientRects().length);
  if (!items.length) { event.preventDefault(); return; }
  const first = items[0];
  const last = items[items.length - 1];
  const inside = container.contains(document.activeElement);
  if (event.shiftKey && (document.activeElement === first || !inside)) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !inside)) { event.preventDefault(); first.focus(); }
};
const restoreFocus = (element, fallback) => {
  const usable = element && element !== document.body && document.contains(element) && element.getClientRects().length;
  const target = usable ? element : fallback;
  if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
};
const isEditable = element => Boolean(element && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName)));

/* ------------------------------------------------------------------ Recherche rapide (⌘K / Ctrl K) */
// Palette accessible (combobox + listbox) : navigation, projets et actions, filtrage instantané
// insensible aux accents. Ouverte par ⌘K (Mac) ou Ctrl K, par le bouton discret de l'en-tête
// ou par le menu mobile. Aucune touche simple n'est interceptée : la saisie dans le formulaire
// et le terminal reste intacte.
const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
const normalizeText = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const paletteItems = [
  { group: 'Navigation', label: 'Accueil', hint: 'Page d’accueil', path: 'index.html', glyph: 'nr.', keywords: 'home debut portfolio nathan rebourg' },
  { group: 'Navigation', label: 'Projets', hint: 'Accueil · sélection de réalisations', path: 'index.html#projets', glyph: '§', keywords: 'realisations travaux' },
  { group: 'Navigation', label: 'Entrepreneuriat', hint: 'Accueil · contenu, audience, entreprise', path: 'index.html#entrepreneuriat', glyph: '§', keywords: 'entreprise business youtube audience abonnes investissement' },
  { group: 'Navigation', label: 'Parcours', hint: 'Accueil · formation et alternance', path: 'index.html#parcours', glyph: '§', keywords: 'formation alternance orange but iut roanne etudes' },
  { group: 'Navigation', label: 'Compétences', hint: 'Accueil · ce que je mets en pratique', path: 'index.html#competences', glyph: '§', keywords: 'skills stack technologies developpement automatisation' },
  { group: 'Navigation', label: 'Terminal', hint: 'Accueil · interroger le réseau', path: 'index.html#terminal', glyph: '§', keywords: 'console commandes shell' },
  { group: 'Navigation', label: 'Contact', hint: 'Accueil · et si on en parlait', path: 'index.html#contact', glyph: '§', keywords: 'message ecrire discutons linkedin' },
  { group: 'Navigation', label: 'À propos', hint: 'Faire connaissance', path: 'pages/a-propos.html', glyph: '↗', keywords: 'about moi biographie passions sport automobile musique voyages investissement' },
  { group: 'Navigation', label: 'Confidentialité', hint: 'Données et préférences', path: 'pages/confidentialite.html', glyph: '↗', keywords: 'donnees vie privee rgpd formspree' },
  { group: 'Projets', label: 'NRclip', hint: 'Du live Twitch au clip vertical', path: 'pages/nrclip.html', glyph: '◇', keywords: 'twitch clips video python docker ffmpeg demo' },
  { group: 'Projets', label: 'Liaison', hint: 'Interface personnelle sur macOS', path: 'pages/liaison.html', glyph: '◇', keywords: 'macos agenda finances interface' },
  { group: 'Projets', label: 'Anyme Rediffs', hint: 'Chaîne YouTube · formats courts', path: 'pages/youtube.html', glyph: '◇', keywords: 'youtube chaine shorts clipping streams' },
  { group: 'Projets', label: 'Ce portfolio', hint: 'Site, nuancier et typographie', path: 'pages/portfolio.html', glyph: '◇', keywords: 'site design systeme graphique nuancier typographie couleurs' },
  { group: 'Actions', id: 'cv', label: 'Télécharger le CV', hint: 'PDF', glyph: '↓', keywords: 'cv curriculum pdf telecharger' },
  { group: 'Actions', id: 'theme', label: '', hint: '', glyph: '◐', keywords: 'theme mode clair sombre albatre obsidienne couleurs basculer' },
  { group: 'Actions', id: 'terminal', label: 'Ouvrir le terminal', hint: 'Accueil · saisir une commande', path: 'index.html#terminal', focus: '#terminal-input', glyph: '›_', keywords: 'console commandes shell' },
  { group: 'Actions', id: 'form', label: 'Aller au formulaire de contact', hint: 'Accueil · écrire un message', path: 'index.html#contact', focus: '#contact-name', glyph: '✎', keywords: 'contact message ecrire formulaire' }
];
const themeItem = paletteItems.find(item => item.id === 'theme');
const syncThemeItem = () => {
  const light = currentTheme() === 'albatre';
  themeItem.label = light ? 'Revenir au mode Obsidienne' : 'Passer au mode Albâtre';
  themeItem.hint = light ? 'Obsidienne et filets champagne' : 'Albâtre et encre d’obsidienne';
};
syncThemeItem();

const palette = document.createElement('div');
palette.className = 'cmdk';
palette.hidden = true;
palette.innerHTML = `
  <div class="cmdk-backdrop" data-cmdk-close></div>
  <div class="cmdk-dialog" role="dialog" aria-modal="true" aria-labelledby="cmdk-title" aria-describedby="cmdk-help">
    <div class="cmdk-head">
      <p class="cmdk-kicker">Recherche rapide</p>
      <h2 class="cmdk-title" id="cmdk-title">Où souhaitez-vous aller<span class="nb"> </span>?</h2>
      <button class="cmdk-close" type="button" data-cmdk-close aria-label="Fermer la recherche rapide"><span aria-hidden="true"></span></button>
    </div>
    <div class="cmdk-field">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 21 21"></path></svg>
      <input class="cmdk-input" type="text" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" aria-label="Rechercher une page, un projet ou une action" placeholder="Une page, un projet, une action…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
    </div>
    <div class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Résultats"></div>
    <p class="cmdk-empty" hidden></p>
    <div class="cmdk-foot" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span>
      <span><kbd>↵</kbd> ouvrir</span>
      <span><kbd>Échap</kbd> fermer</span>
    </div>
    <p class="visually-hidden" id="cmdk-help">Flèches haut et bas pour parcourir les résultats, Entrée pour ouvrir, Échap pour fermer.</p>
    <p class="visually-hidden cmdk-count" aria-live="polite"></p>
  </div>`;
document.body.appendChild(palette);
const paletteInput = palette.querySelector('.cmdk-input');
const paletteList = palette.querySelector('.cmdk-list');
const paletteEmpty = palette.querySelector('.cmdk-empty');
const paletteCount = palette.querySelector('.cmdk-count');
let paletteResults = [];
let paletteActive = 0;
let paletteReturn = null;
let paletteHideTimer = 0;
let paletteCountTimer = 0;

const paletteScore = (item, tokens) => {
  if (!tokens.length) return 1;
  const label = normalizeText(item.label);
  const haystack = normalizeText(`${item.label} ${item.hint} ${item.keywords} ${item.group}`);
  let score = 0;
  for (const token of tokens) {
    if (label.startsWith(token)) score += 30;
    else if (label.split(/[\s'’-]+/).some(word => word.startsWith(token))) score += 20;
    else if (label.includes(token)) score += 12;
    else if (haystack.includes(token)) score += 5;
    else return 0;
  }
  return score;
};
// Met en valeur le premier terme trouvé dans le libellé (positions identiques après normalisation)
const highlightLabel = (label, tokens) => {
  const fragment = document.createDocumentFragment();
  const plain = normalizeText(label);
  const token = tokens.find(candidate => plain.includes(candidate));
  if (!token || plain.length !== label.length) { fragment.append(label); return fragment; }
  const start = plain.indexOf(token);
  const mark = document.createElement('mark');
  mark.textContent = label.slice(start, start + token.length);
  fragment.append(label.slice(0, start), mark, label.slice(start + token.length));
  return fragment;
};
const setPaletteActive = (index, scroll = true) => {
  if (!paletteResults.length) { paletteInput.removeAttribute('aria-activedescendant'); return; }
  paletteActive = (index + paletteResults.length) % paletteResults.length;
  paletteResults.forEach((entry, i) => entry.element.setAttribute('aria-selected', String(i === paletteActive)));
  const current = paletteResults[paletteActive].element;
  paletteInput.setAttribute('aria-activedescendant', current.id);
  if (scroll) current.scrollIntoView({ block: 'nearest' });
};
const renderPalette = () => {
  const query = normalizeText(paletteInput.value.trim());
  const tokens = query.split(/\s+/).filter(Boolean);
  const scored = paletteItems
    .map((item, order) => ({ item, order, score: paletteScore(item, tokens) }))
    .filter(entry => entry.score > 0);
  const groups = [];
  scored.forEach(entry => {
    let group = groups.find(candidate => candidate.name === entry.item.group);
    if (!group) { group = { name: entry.item.group, entries: [], best: 0 }; groups.push(group); }
    group.entries.push(entry);
    group.best = Math.max(group.best, entry.score);
  });
  if (tokens.length) {
    groups.forEach(group => group.entries.sort((a, b) => b.score - a.score || a.order - b.order));
    groups.sort((a, b) => b.best - a.best);
  }
  paletteList.replaceChildren();
  paletteResults = [];
  groups.forEach((group, groupIndex) => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('role', 'group');
    wrapper.className = 'cmdk-group';
    const heading = document.createElement('p');
    heading.className = 'cmdk-group-label';
    heading.id = `cmdk-group-${groupIndex}`;
    heading.setAttribute('role', 'presentation');
    heading.textContent = group.name;
    wrapper.setAttribute('aria-labelledby', heading.id);
    wrapper.appendChild(heading);
    group.entries.forEach(({ item }) => {
      const option = document.createElement('div');
      option.className = 'cmdk-item';
      option.id = `cmdk-option-${paletteResults.length}`;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const glyph = document.createElement('span');
      glyph.className = 'cmdk-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = item.glyph;
      const text = document.createElement('span');
      text.className = 'cmdk-text';
      const label = document.createElement('span');
      label.className = 'cmdk-label';
      label.appendChild(highlightLabel(item.label, tokens));
      const hint = document.createElement('span');
      hint.className = 'cmdk-hint';
      hint.textContent = item.hint;
      text.append(label, hint);
      const enter = document.createElement('span');
      enter.className = 'cmdk-enter';
      enter.setAttribute('aria-hidden', 'true');
      enter.textContent = '↵';
      option.append(glyph, text, enter);
      const index = paletteResults.length;
      option.addEventListener('pointermove', () => { if (paletteActive !== index) setPaletteActive(index, false); });
      option.addEventListener('click', () => runPaletteItem(item));
      wrapper.appendChild(option);
      paletteResults.push({ item, element: option });
    });
    paletteList.appendChild(wrapper);
  });
  paletteEmpty.hidden = paletteResults.length > 0;
  paletteList.hidden = !paletteResults.length;
  if (!paletteResults.length) paletteEmpty.textContent = `Aucun résultat pour « ${paletteInput.value.trim().slice(0, 40)} ». Essayez « projets », « CV » ou « contact ».`;
  setPaletteActive(0, false);
  paletteList.scrollTop = 0;
  clearTimeout(paletteCountTimer);
  paletteCountTimer = setTimeout(() => {
    const total = paletteResults.length;
    paletteCount.textContent = total ? `${total} résultat${total > 1 ? 's' : ''}` : 'Aucun résultat';
  }, 350);
};

const openPalette = () => {
  if (!palette.hidden && palette.classList.contains('is-open')) return;
  if (document.querySelector('.lightbox:not([hidden])')) return;
  clearTimeout(paletteHideTimer);
  paletteReturn = document.activeElement;
  const menuToggle = document.querySelector('.menu-toggle');
  if (document.body.classList.contains('menu-open') && menuToggle) {
    menuToggle.click();
    paletteReturn = menuToggle;
  }
  syncThemeItem();
  paletteInput.value = '';
  renderPalette();
  palette.hidden = false;
  lockPage(palette);
  paletteInput.focus({ preventScroll: true });
  requestAnimationFrame(() => palette.classList.add('is-open'));
};
const closePalette = (restore = true) => {
  if (palette.hidden) return;
  palette.classList.remove('is-open');
  unlockPage();
  clearTimeout(paletteHideTimer);
  paletteHideTimer = setTimeout(() => { palette.hidden = true; }, prefersReduced() ? 0 : 260);
  if (restore) restoreFocus(paletteReturn, document.querySelector('.cmdk-trigger') || document.body);
};
const paletteGoTo = (path, focusSelector) => {
  const url = new URL(path, siteRoot);
  const samePage = pathKey(url.pathname) === pathKey(location.pathname);
  const target = samePage && url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
  closePalette(false);
  if (target) {
    // Même page : défilement doux vers la section, puis focus sur le champ ou la section
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
    target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
    const field = focusSelector ? document.querySelector(focusSelector) : null;
    if (field) {
      setTimeout(() => field.focus({ preventScroll: true }), prefersReduced() ? 0 : 650);
    } else {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    return;
  }
  if (samePage && !url.hash) { window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' }); restoreFocus(paletteReturn, document.body); return; }
  if (prefersReduced()) { location.assign(url.href); return; }
  root.classList.add('is-leaving');
  setTimeout(() => location.assign(url.href), 540);
};
const runPaletteItem = item => {
  if (item.id === 'theme') {
    const next = toggleTheme();
    syncThemeItem();
    const keep = paletteInput.value;
    renderPalette();
    paletteInput.value = keep;
    const index = paletteResults.findIndex(entry => entry.item === item);
    if (index >= 0) setPaletteActive(index);
    showToast(`Mode ${THEME_NAMES[next]} activé`);
    return;
  }
  if (item.id === 'cv') {
    closePalette();
    const link = document.createElement('a');
    link.href = siteURL('assets/CV_Nathan_Rebourg.pdf');
    link.setAttribute('download', '');
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Téléchargement du CV lancé');
    return;
  }
  paletteGoTo(item.path, item.focus);
};

palette.addEventListener('click', event => {
  if (event.target.closest('[data-cmdk-close]')) closePalette();
});
palette.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closePalette(); return; }
  if (event.key === 'Tab') { trapTab(event, palette.querySelector('.cmdk-dialog')); return; }
  if (event.target !== paletteInput || event.isComposing) return;
  if (event.key === 'ArrowDown') { event.preventDefault(); setPaletteActive(paletteActive + 1); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); setPaletteActive(paletteActive - 1); }
  else if (event.key === 'Enter') {
    event.preventDefault();
    const entry = paletteResults[paletteActive];
    if (entry) runPaletteItem(entry.item);
  }
});
paletteInput.addEventListener('input', renderPalette);
window.addEventListener('nr:themechange', () => { if (!palette.hidden) { syncThemeItem(); renderPalette(); } });

// Raccourci global : ⌘K sur Mac, Ctrl K ailleurs. Sur Mac, Ctrl K reste « effacer la ligne »
// dans les champs de saisie : on ne l'intercepte qu'en dehors d'un champ.
document.addEventListener('keydown', event => {
  if (event.altKey || event.shiftKey || (event.key || '').toLowerCase() !== 'k') return;
  const wanted = isMac ? (event.metaKey || (event.ctrlKey && !isEditable(event.target))) : event.ctrlKey;
  if (!wanted || (isMac && event.metaKey && event.ctrlKey)) return;
  if (document.querySelector('.lightbox:not([hidden])')) return;
  event.preventDefault();
  if (palette.hidden || !palette.classList.contains('is-open')) openPalette();
  else closePalette();
});

// Déclencheurs : badge discret dans l'en-tête, ligne dédiée dans le menu mobile
const headerInner = document.querySelector('.header-inner');
if (headerInner) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cmdk-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
  trigger.setAttribute('aria-label', 'Recherche rapide');
  trigger.title = `Recherche rapide (${isMac ? '⌘K' : 'Ctrl K'})`;
  trigger.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 21 21"></path></svg><span class="cmdk-trigger-keys" aria-hidden="true">${isMac ? '<kbd>⌘</kbd><kbd>K</kbd>' : '<kbd>Ctrl</kbd><kbd>K</kbd>'}</span>`;
  trigger.addEventListener('click', openPalette);
  headerInner.insertBefore(trigger, headerInner.querySelector(':scope > .theme-toggle'));
}
if (navigation) {
  const menuItem = document.createElement('button');
  menuItem.type = 'button';
  menuItem.className = 'cmdk-menu-item';
  menuItem.setAttribute('aria-haspopup', 'dialog');
  menuItem.innerHTML = '<span>Recherche rapide</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 21 21"></path></svg>';
  menuItem.addEventListener('click', openPalette);
  navigation.insertBefore(menuItem, navigation.querySelector('.theme-toggle--menu'));
}

/* ------------------------------------------------------------------ Formulaire de contact */
// Validation en ligne, en français, sans bulles du navigateur : messages sous les champs
// (aria-invalid + aria-describedby), compteur discret sur le message. Une fois valide, l'envoi
// part vers Formspree (même action, mêmes champs) ; sans fetch, la soumission classique reste.
const form = document.getElementById('contact-form');
if (form) {
  form.noValidate = true;
  const nameField = form.querySelector('#contact-name');
  const emailField = form.querySelector('#contact-email');
  const messageField = form.querySelector('#contact-message');
  const status = document.getElementById('form-status');
  const fields = [nameField, emailField, messageField].filter(Boolean);
  const formatCount = new Intl.NumberFormat('fr-FR');
  const describe = (field, id) => {
    const ids = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (!ids.includes(id)) ids.push(id);
    field.setAttribute('aria-describedby', ids.join(' '));
  };
  const errorElement = field => {
    const id = `${field.id}-error`;
    let element = document.getElementById(id);
    if (!element) {
      element = document.createElement('p');
      element.className = 'field-error';
      element.id = id;
      element.hidden = true;
      if (field === messageField) {
        const meta = document.createElement('div');
        meta.className = 'field-meta';
        field.insertAdjacentElement('afterend', meta);
        meta.appendChild(element);
      } else {
        field.insertAdjacentElement('afterend', element);
      }
      describe(field, id);
    }
    return element;
  };
  fields.forEach(errorElement);

  // Compteur de caractères du message
  let counter = null;
  if (messageField) {
    const max = Number(messageField.getAttribute('maxlength')) || 6000;
    counter = document.createElement('p');
    counter.className = 'char-count';
    counter.id = 'contact-message-count';
    messageField.nextElementSibling.appendChild(counter);
    describe(messageField, counter.id);
    const updateCounter = () => {
      const length = messageField.value.length;
      counter.innerHTML = `<span>${formatCount.format(length)}</span> / ${formatCount.format(max)}<span class="visually-hidden"> caractères</span>`;
      counter.classList.toggle('is-near', length >= max * 0.9);
    };
    messageField.addEventListener('input', updateCounter);
    form.addEventListener('reset', () => setTimeout(updateCounter, 0));
    updateCounter();
  }

  const minMessage = Number(messageField && messageField.getAttribute('minlength')) || 10;
  const check = field => {
    const value = field.value.trim();
    if (field === nameField) {
      if (!value) return 'Indiquez votre nom pour que je sache à qui répondre.';
      if (value.length < 2) return 'Ce nom semble un peu court.';
    }
    if (field === emailField) {
      if (!value) return 'Indiquez votre adresse e-mail pour recevoir ma réponse.';
      if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(value)) return 'Cette adresse e-mail semble incomplète (exemple : vous@exemple.fr).';
    }
    if (field === messageField) {
      if (!value) return 'Écrivez quelques mots sur votre projet ou votre question.';
      if (value.length < minMessage) {
        const missing = minMessage - value.length;
        return `Encore ${missing} caractère${missing > 1 ? 's' : ''} : votre message doit en compter au moins ${minMessage}.`;
      }
    }
    return '';
  };
  const showError = (field, message) => {
    const element = errorElement(field);
    element.textContent = message;
    element.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  };
  const validate = field => showError(field, check(field));
  fields.forEach(field => {
    field.addEventListener('blur', () => {
      if (field.value.trim() || field.dataset.touched) { field.dataset.touched = '1'; validate(field); }
    });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
    });
  });
  form.addEventListener('reset', () => {
    fields.forEach(field => { delete field.dataset.touched; showError(field, ''); });
  });

  form.addEventListener('submit', async event => {
    fields.forEach(field => { field.dataset.touched = '1'; });
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      event.preventDefault();
      invalid[0].focus();
      if (status) { status.classList.add('error'); status.textContent = ''; }
      showToast(invalid.length > 1 ? `${invalid.length} champs demandent votre attention.` : 'Un champ demande votre attention.', { tone: 'error' });
      return;
    }
    if (!window.fetch) return; // soumission classique vers Formspree
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    const original = button.innerHTML;
    const abort = new AbortController();
    const timer = window.setTimeout(() => abort.abort(), 20000);
    button.disabled = true;
    button.textContent = 'Envoi en cours…';
    status.classList.remove('error');
    status.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: abort.signal
      });
      if (!response.ok) throw new Error('Contact request failed');
      form.reset();
      status.textContent = 'Votre message a bien été envoyé. Merci de m’avoir écrit !';
      showToast('Message envoyé. Merci !');
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.name === 'AbortError'
        ? 'Le service n’a pas répondu à temps. Votre message est conservé ici. Réessayez dans un instant.'
        : 'L’envoi n’a pas abouti. Votre message est conservé ici : vérifiez votre connexion et réessayez.';
      showToast('L’envoi n’a pas abouti. Votre message est conservé.', { tone: 'error' });
    } finally {
      window.clearTimeout(timer);
      button.disabled = false;
      button.innerHTML = original;
    }
  });
}

/* ------------------------------------------------------------------ Défilement : progression, en-tête, frise */
const progressBar = document.querySelector('.progress span');
const timeline = document.querySelector('.timeline-list');
let scrollTicking = false;
let lastY = window.scrollY;
const onScroll = () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  if (progressBar) progressBar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  if (header) {
    header.classList.toggle('is-scrolled', y > 24);
    // L'en-tête s'efface en descendant et revient dès que l'on remonte
    const menuOpen = document.body.classList.contains('menu-open');
    if (Math.abs(y - lastY) > 6) {
      header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 420);
      lastY = y;
    }
  }
  if (timeline) {
    const rect = timeline.getBoundingClientRect();
    const start = window.innerHeight * 0.7;
    const fill = Math.min(1, Math.max(0, (start - rect.top) / rect.height));
    // Partagé par le filet, le losange et le cadran de la colonne de gauche
    (timeline.closest('.journey') || timeline.parentElement).style.setProperty('--fill', fill.toFixed(3));
    // Chaque étape s'allume quand le signal l'atteint
    const reached = start - rect.top;
    timeline.querySelectorAll(':scope > li').forEach(item => {
      item.classList.toggle('is-lit', item.offsetTop + 30 <= reached);
    });
  }
  scrollTicking = false;
};
window.addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
onScroll();

/* ------------------------------------------------------------------ Visionneuse éditoriale (lightbox) */
// Photos et aperçus éditoriaux (pas les miniatures YouTube, qui restent des liens externes).
// Chaque image devient un bouton (ou, pour l'aperçu Liaison déjà dans un lien, le lien est
// intercepté : sans JavaScript il ouvre toujours l'image). Légende en Cormorant, compteur,
// précédent / suivant, clavier (← → Échap), glissement tactile, focus piégé puis restitué.
const lightboxImages = [...document.querySelectorAll('.liaison-screens img, .personal-photos img, .interest-row > img')];
if (lightboxImages.length) {
  const expandIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"></path></svg>';
  const gallery = lightboxImages.map(image => {
    const figure = image.closest('figure');
    const caption = figure && figure.querySelector('figcaption');
    const captionText = caption ? caption.textContent.replace(/\s*Cliquez pour agrandir\.?\s*/i, ' ').replace(/\s+/g, ' ').trim() : '';
    const row = image.closest('.interest-row');
    const rowTitle = row && row.querySelector('h3') ? row.querySelector('h3').textContent.trim() : '';
    const entry = {
      image,
      title: image.alt,
      kicker: captionText && captionText.length <= 60 ? captionText : rowTitle,
      note: captionText.length > 60 ? captionText : ''
    };
    const link = image.closest('a');
    let trigger;
    if (link) {
      trigger = link;
      trigger.setAttribute('role', 'button');
      trigger.classList.add('lb-link');
    } else {
      trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'lb-trigger';
      image.replaceWith(trigger);
      trigger.appendChild(image);
    }
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', `Agrandir l’image : ${image.alt}`);
    const badge = document.createElement('span');
    badge.className = 'lb-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = expandIcon;
    trigger.appendChild(badge);
    entry.trigger = trigger;
    return entry;
  });

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Visionneuse d’images');
  box.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-top">
      <p class="lb-counter" aria-hidden="true"><span class="lb-index">1</span><i></i><span class="lb-total">1</span></p>
      <button class="lb-btn lb-close" type="button" aria-label="Fermer la visionneuse"><span aria-hidden="true"></span></button>
    </div>
    <figure class="lb-stage">
      <div class="lb-frame"><img class="lb-image" alt="" decoding="async"></div>
      <figcaption class="lb-caption">
        <span class="lb-kicker"></span>
        <span class="lb-title"></span>
        <span class="lb-note"></span>
      </figcaption>
    </figure>
    <button class="lb-btn lb-nav lb-prev" type="button" aria-label="Image précédente"><span aria-hidden="true">←</span></button>
    <button class="lb-btn lb-nav lb-next" type="button" aria-label="Image suivante"><span aria-hidden="true">→</span></button>
    <p class="visually-hidden lb-live" aria-live="polite"></p>`;
  document.body.appendChild(box);
  const view = box.querySelector('.lb-image');
  const frame = box.querySelector('.lb-frame');
  const kicker = box.querySelector('.lb-kicker');
  const title = box.querySelector('.lb-title');
  const note = box.querySelector('.lb-note');
  const indexLabel = box.querySelector('.lb-index');
  const totalLabel = box.querySelector('.lb-total');
  const live = box.querySelector('.lb-live');
  const prevButton = box.querySelector('.lb-prev');
  const nextButton = box.querySelector('.lb-next');
  const closeButton = box.querySelector('.lb-close');
  const single = gallery.length < 2;
  prevButton.hidden = single;
  nextButton.hidden = single;
  box.querySelector('.lb-counter').hidden = single;
  totalLabel.textContent = gallery.length;
  let current = 0;
  let returnFocus = null;
  let hideTimer = 0;
  let swapTimer = 0;

  const show = (index, direction = 0) => {
    current = (index + gallery.length) % gallery.length;
    const entry = gallery[current];
    const apply = () => {
      const source = entry.image;
      view.src = source.currentSrc || source.src;
      view.alt = source.alt;
      const width = Number(source.getAttribute('width')) || source.naturalWidth || 1200;
      const height = Number(source.getAttribute('height')) || source.naturalHeight || 800;
      view.width = width;
      view.height = height;
      // Une petite image n'est pas agrandie au-delà du double de sa taille réelle
      frame.style.setProperty('--lb-ratio', `${width} / ${height}`);
      frame.style.setProperty('--lb-max', `${width * 2}px`);
      kicker.textContent = entry.kicker;
      kicker.hidden = !entry.kicker;
      title.textContent = entry.title;
      note.textContent = entry.note;
      note.hidden = !entry.note;
      indexLabel.textContent = current + 1;
      live.textContent = single ? entry.title : `Image ${current + 1} sur ${gallery.length} : ${entry.title}`;
      box.style.setProperty('--lb-dir', direction);
      box.classList.remove('is-swapping');
    };
    clearTimeout(swapTimer);
    if (direction && !prefersReduced() && box.classList.contains('is-open')) {
      box.style.setProperty('--lb-dir', direction);
      box.classList.add('is-swapping');
      swapTimer = setTimeout(apply, 220);
    } else {
      apply();
    }
  };
  const open = index => {
    if (!palette.hidden) closePalette(false);
    clearTimeout(hideTimer);
    returnFocus = gallery[index].trigger;
    show(index);
    box.hidden = false;
    lockPage(box);
    closeButton.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-open')));
  };
  const close = () => {
    if (box.hidden) return;
    box.classList.remove('is-open', 'is-swapping');
    unlockPage();
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { box.hidden = true; view.removeAttribute('src'); }, prefersReduced() ? 0 : 420);
    restoreFocus(returnFocus, document.body);
  };
  const step = delta => { if (!single) show(current + delta, delta); };

  gallery.forEach((entry, index) => {
    entry.trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // nouvel onglet : comportement natif
      event.preventDefault();
      open(index);
    });
    if (entry.trigger.tagName === 'A') {
      entry.trigger.addEventListener('keydown', event => {
        if (event.key === ' ' || event.key === 'Spacebar') { event.preventDefault(); open(index); }
      });
    }
  });
  prevButton.addEventListener('click', () => step(-1));
  nextButton.addEventListener('click', () => step(1));
  closeButton.addEventListener('click', close);
  box.addEventListener('click', event => {
    if (!event.target.closest('.lb-image, .lb-btn, .lb-caption')) close();
  });
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    else if (event.key === 'Home' && !single) { event.preventDefault(); show(0, -1); }
    else if (event.key === 'End' && !single) { event.preventDefault(); show(gallery.length - 1, 1); }
    else if (event.key === 'Tab') trapTab(event, box);
  });
  // Glissement horizontal (tactile) pour passer d'une image à l'autre
  let swipeX = null;
  let swipeY = null;
  box.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') { swipeX = event.clientX; swipeY = event.clientY; } });
  box.addEventListener('pointerup', event => {
    if (swipeX === null) return;
    const dx = event.clientX - swipeX;
    const dy = event.clientY - swipeY;
    swipeX = swipeY = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  });
}

/* ------------------------------------------------------------------ Nuancier : copie des codes HEX */
const copyText = async text => {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch (error) { /* repli ci-dessous */ }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
  document.body.appendChild(area);
  area.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch (error) { done = false; }
  area.remove();
  return done;
};
document.querySelectorAll('.swatch[data-hex]').forEach(swatch => {
  let resetTimer = 0;
  swatch.addEventListener('click', async () => {
    const hex = swatch.dataset.hex;
    const done = await copyText(hex);
    const name = swatch.querySelector('.swatch-name');
    if (done) {
      showToast(`${hex} copié`, { swatch: hex });
      swatch.classList.add('is-copied');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => swatch.classList.remove('is-copied'), 1600);
    } else {
      showToast(`Copie impossible : notez ${hex} (${name ? name.textContent : ''})`, { tone: 'error' });
    }
  });
});

/* ------------------------------------------------------------------ Titres de page lettre par lettre */
if (!prefersReduced()) {
  document.querySelectorAll('.case-heading h1, .about-intro h1, .legal-page h1, .lost h1').forEach(title => {
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    let index = 0;
    const wrapNode = node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/([ \t\n\r]+)/).forEach(part => {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) { fragment.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'word';
          [...part].forEach(letter => {
            const char = document.createElement('span');
            char.className = 'char';
            char.textContent = letter;
            char.style.setProperty('--i', index++);
            word.appendChild(char);
          });
          fragment.appendChild(word);
        });
        node.replaceWith(fragment);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        [...node.childNodes].forEach(wrapNode);
      }
    };
    [...title.childNodes].forEach(wrapNode);
    [...title.children].forEach(child => child.setAttribute('aria-hidden', 'true'));
    title.classList.add('is-split');
  });
}

/* ------------------------------------------------------------------ Apparitions au défilement */
const autoReveal = [
  ['main h2:not(.visually-hidden)', 'sweep'],
  ['main .section-note', 'rule'],
  ['.section-head', 'line'],
  ['.personal-photos figure, .interest-row > img, .interest-row > .lb-trigger > img, .liaison-screens, .nrclip-demo video, .case-visual', 'mask'],
  ['.project-card, .swatches > li, .type-card, .metric, .timeline-list > li, .legal-page section, .footer-cta > p, .footer-name, .skills-list > article, .feature-list > article, .choices-list > article, .story-steps > article, .video-examples > a, .about-values article, .interest-row > div, .investment-detail, .music-note, .investment-preview, .next-project, .about-bottom, #contact-form, .channel, .business-story, .contact-links, .lost-trace, .case-aside', 'up']
];
// Titres : chaque mot est placé derrière un masque pour une montée « éditoriale ».
// Les retours à la ligne (<br>) et la lecture par les lecteurs d'écran sont conservés.
const splitWords = heading => {
  let index = 0;
  const walk = node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/([ \t\n\r]+)/).forEach(part => {
        if (!part) return;
        if (/^[ \t\n\r]+$/.test(part)) { fragment.appendChild(document.createTextNode(' ')); return; }
        const mask = document.createElement('span');
        mask.className = 'w';
        const inner = document.createElement('span');
        inner.textContent = part;
        mask.style.setProperty('--wi', index++);
        mask.appendChild(inner);
        fragment.appendChild(mask);
      });
      node.replaceWith(fragment);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
      [...node.childNodes].forEach(walk);
    }
  };
  [...heading.childNodes].forEach(walk);
};
autoReveal.forEach(([selector, kind]) => {
  document.querySelectorAll(selector).forEach(element => {
    if (element.closest('.hero, .terminal') || element.hasAttribute('data-reveal')) return;
    element.setAttribute('data-reveal', kind);
    if (kind === 'sweep') splitWords(element);
  });
});
// Décalage en cascade à l'intérieur d'un même groupe
document.querySelectorAll('[data-reveal="up"]').forEach(element => {
  const siblings = [...element.parentElement.children].filter(child => child.getAttribute('data-reveal') === 'up');
  const index = siblings.indexOf(element);
  if (index > 0) element.style.setProperty('--delay', `${Math.min(index, 4) * 0.09}s`);
});

/* Visibilité robuste, partagée par les apparitions et les compteurs.
   1. IntersectionObserver (seuil 0) sur un élément non rogné : un titre en clip-path: inset(… 100% …)
      a une surface visible nulle et n'atteindrait jamais un seuil ; on observe donc son parent.
   2. Contrôle au défilement via getBoundingClientRect (insensible à clip-path) : couvre aussi
      les éléments déjà au-dessus de l'écran (saut d'ancre, rechargement en milieu de page).
   3. Filet de sécurité : sans IntersectionObserver, en mouvement réduit ou en cas d'erreur,
      tout est affiché ; côté CSS, une animation de secours rend visible tout élément après 6 s. */
const pending = new Map(); // élément -> rappel
const reveal = element => {
  const callback = pending.get(element);
  if (!callback) return;
  pending.delete(element);
  try { callback(element); } catch (error) { element.classList.add('is-in'); }
};
const isReached = element => {
  const rect = element.getBoundingClientRect();
  return rect.top < window.innerHeight * 0.92 && (rect.bottom > 0 || rect.top < 0);
};
const checkPending = () => {
  pending.forEach((_, element) => { if (isReached(element)) reveal(element); });
};
const observedBy = new Map(); // élément observé -> éléments à révéler
const visibilityObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        (observedBy.get(entry.target) || []).forEach(reveal);
        observedBy.delete(entry.target);
        visibilityObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 })
  : null;
const whenVisible = (element, callback) => {
  if (!visibilityObserver || prefersReduced()) { callback(element); return; }
  pending.set(element, callback);
  const kind = element.getAttribute('data-reveal');
  const watched = (kind === 'sweep' || kind === 'mask') && element.parentElement ? element.parentElement : element;
  if (!observedBy.has(watched)) { observedBy.set(watched, []); visibilityObserver.observe(watched); }
  observedBy.get(watched).push(element);
};

document.querySelectorAll('[data-reveal]').forEach(element => {
  whenVisible(element, target => target.classList.add('is-in'));
});

/* ------------------------------------------------------------------ Compteurs animés */
// La valeur finale reste affichée tant que le compteur n'est pas visible : rien ne reste bloqué à 0.
const formatNumber = new Intl.NumberFormat('fr-FR');
const runCounter = element => {
  const target = Number(element.dataset.count);
  if (!Number.isFinite(target) || prefersReduced()) return;
  const duration = 1800;
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    element.textContent = formatNumber.format(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
    else element.textContent = formatNumber.format(target);
  };
  element.textContent = formatNumber.format(0);
  requestAnimationFrame(step);
  // Garantie : même si les images d'animation sont suspendues, la valeur finale s'affiche
  setTimeout(() => { element.textContent = formatNumber.format(target); }, duration + 250);
};
document.querySelectorAll('[data-count]').forEach(element => whenVisible(element, runCounter));

// Premier passage (éléments déjà visibles ou au-dessus de l'écran) puis à chaque défilement
checkPending();
window.addEventListener('load', checkPending);
window.addEventListener('hashchange', () => setTimeout(checkPending, 50));
// Contrôle synchrone (sans requestAnimationFrame, qui peut être ralenti ou suspendu), limité à 1 fois / 100 ms
let lastCheck = 0;
window.addEventListener('scroll', () => {
  if (!pending.size) return;
  const now = Date.now();
  if (now - lastCheck < 100) return;
  lastCheck = now;
  checkPending();
}, { passive: true });
window.addEventListener('scrollend', checkPending, { passive: true });
// Ronde de sécurité tant qu'il reste des éléments masqués (s'arrête d'elle-même ensuite)
const safetyRound = setInterval(() => {
  if (!pending.size) { clearInterval(safetyRound); return; }
  checkPending();
}, 400);
reduceMotionQuery.addEventListener('change', () => { if (prefersReduced()) [...pending.keys()].forEach(reveal); });
// Le système est opérationnel : le filet CSS (réservé aux pannes de script) est désactivé
document.documentElement.classList.add('reveal-ready');
setTimeout(checkPending, 1200);
// Animations d'entrée (héros, titres lettre par lettre) : si elles sont ralenties ou suspendues,
// on les fige dans leur état final après 4,2 s.
setTimeout(() => document.documentElement.classList.add('anim-settled'), 4200);

/* ------------------------------------------------------------------ Bordure « projecteur » qui suit le pointeur */
document.querySelectorAll('.feature-list, .story-steps, .about-values > div, .video-examples, .investment-topics').forEach(group => {
  group.setAttribute('data-spot', '');
  [...group.children].forEach(child => child.classList.add('spot'));
});
document.querySelectorAll('.case-aside, .next-project, .music-note').forEach(card => {
  card.classList.add('spot');
  card.setAttribute('data-spot', '');
});
if (finePointer.matches) {
  document.querySelectorAll('[data-spot]').forEach(group => {
    const targets = [...(group.classList.contains('spot') ? [group] : []), ...group.querySelectorAll('.spot')];
    let frame = 0;
    group.addEventListener('pointermove', event => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        targets.forEach(target => {
          const rect = target.getBoundingClientRect();
          target.style.setProperty('--sx', `${(event.clientX - rect.left).toFixed(0)}px`);
          target.style.setProperty('--sy', `${(event.clientY - rect.top).toFixed(0)}px`);
        });
      });
    });
    group.classList.add('spot-ready');
  });
}

/* ------------------------------------------------------------------ Terminal interactif (faits issus du site uniquement) */
const terminal = document.querySelector('[data-terminal]');
if (terminal) {
  const output = terminal.querySelector('.terminal-output');
  const formElement = terminal.querySelector('.terminal-form');
  const input = terminal.querySelector('#terminal-input');
  const chips = terminal.querySelector('.terminal-chips');
  const base = document.body.classList.contains('page-home') ? '' : '../';
  formElement.hidden = false;
  chips.hidden = false;
  const history = [];
  let historyIndex = 0;
  let queue = Promise.resolve();
  const narrow = () => output.clientWidth < 560;
  const wait = ms => new Promise(resolve => setTimeout(resolve, prefersReduced() ? 0 : ms));

  // Une ligne = liste de segments : texte simple, ou {text, href, cls}
  const COMMANDS = {
    aide: () => [
      [{ text: 'Commandes disponibles :', cls: 't-muted' }],
      ['  whoami              ', { text: 'qui suis-je', cls: 't-muted' }],
      ['  traceroute parcours ', { text: 'les étapes de mon parcours', cls: 't-muted' }],
      ['  ping youtube        ', { text: 'ma chaîne Anyme Rediffs', cls: 't-muted' }],
      ['  ls projets          ', { text: 'mes réalisations', cls: 't-muted' }],
      ['  cat stack           ', { text: 'les outils que j’utilise', cls: 't-muted' }],
      ['  stats               ', { text: 'les repères chiffrés', cls: 't-muted' }],
      ['  theme               ', { text: 'basculer Obsidienne / Albâtre', cls: 't-muted' }],
      ['  contact             ', { text: 'mes canaux et le formulaire', cls: 't-muted' }],
      ['  effacer             ', { text: 'vider l’écran', cls: 't-muted' }]
    ],
    whoami: () => [
      [{ text: 'Nathan Rebourg', cls: 't-accent' }],
      ['Étudiant en 3e année de BUT Réseaux & Télécommunications, parcours ROM, à l’IUT de Roanne (Université Jean Monnet Saint-Étienne).'],
      ['Alternant chez Orange depuis septembre 2025 : pilote d’activité client et entreprise.'],
      ['Créateur de la chaîne YouTube Anyme Rediffs. Curieux de nature, créateur par envie.']
    ],
    'traceroute parcours': () => [
      [{ text: 'traceroute vers « entreprendre », 4 sauts maximum', cls: 't-muted' }],
      ...[
        ['Baccalauréat technologique STI2D, spécialité SIN', 'ok', 't-ok'],
        ['BUT Réseaux & Télécommunications, parcours ROM', 'ok', 't-ok'],
        ['Orange, pilote d’activité client et entreprise', 'ok', 't-ok'],
        ['Développer et diriger ma propre entreprise', 'en cours', 't-warm']
      ].map(([label, status, cls], i) => [` ${i + 1}  ${narrow() ? `${label}  ` : label.padEnd(50, ' ')} `, { text: status, cls }]),
      [{ text: 'Détails : ', cls: 't-muted' }, { text: 'voir le parcours', href: `${base}index.html#parcours` }]
    ],
    'ping youtube': () => [
      [{ text: 'PING youtube.com/@AnymeRediffs', cls: 't-muted' }],
      ['Réponse de Anyme Rediffs : ', { text: '40 000+ abonnés', cls: 't-accent' }],
      ['Réponse de Anyme Rediffs : ', { text: 'près de 10 000 € générés', cls: 't-warm' }],
      ['Clipping de streams, montage et formats courts.'],
      [{ text: 'Ouvrir la chaîne', href: 'https://www.youtube.com/@AnymeRediffs', external: true }]
    ],
    'ls projets': () => [
      [{ text: 'NRclip/        ', href: `${base}pages/nrclip.html` }, { text: 'du live Twitch au clip vertical sous-titré', cls: 't-muted' }],
      [{ text: 'Liaison/       ', href: `${base}pages/liaison.html` }, { text: 'agenda, projets, finances et YouTube réunis', cls: 't-muted' }],
      [{ text: 'AnymeRediffs/  ', href: `${base}pages/youtube.html` }, { text: 'mon activité de création de contenu', cls: 't-muted' }],
      [{ text: 'portfolio/     ', href: `${base}pages/portfolio.html` }, { text: 'ce site', cls: 't-muted' }]
    ],
    'cat stack': () => [
      [{ text: '# Développement', cls: 't-muted' }],
      ['HTML, CSS, JavaScript, Python, Git'],
      [{ text: '# Vidéo et automatisation', cls: 't-muted' }],
      ['Docker, FFmpeg, sous-titrage et formats 9:16'],
      [{ text: '# Réseaux', cls: 't-muted' }],
      ['BUT Réseaux & Télécommunications, alternance chez Orange']
    ],
    stats: () => [
      [{ text: '# Repères vérifiés, mis à jour en décembre 2026', cls: 't-muted' }],
      ['  abonnés YouTube   ', { text: '40 000+', cls: 't-accent' }, { text: '  (Anyme Rediffs)', cls: 't-muted' }],
      ['  générés           ', { text: 'près de 10 000 €', cls: 't-warm' }, { text: '  grâce à la création de contenu', cls: 't-muted' }],
      ['  formation         ', { text: '3e année', cls: 't-accent' }, { text: '  BUT Réseaux & Télécoms', cls: 't-muted' }],
      ['  alternance        ', { text: 'Orange', cls: 't-accent' }, { text: '  depuis septembre 2025', cls: 't-muted' }]
    ],
    theme: () => {
      const next = toggleTheme();
      return [
        ['Changement de matière… ', { text: 'ok', cls: 't-ok' }],
        ['Mode actif : ', { text: THEME_NAMES[next], cls: 't-accent' }, { text: next === 'albatre' ? '  (albâtre et encre d’obsidienne)' : '  (obsidienne et filets champagne)', cls: 't-muted' }],
        [{ text: 'Votre choix est mémorisé. Retapez « theme » pour revenir.', cls: 't-muted' }]
      ];
    },
    contact: () => {
      const target = document.getElementById('contact');
      if (target) setTimeout(() => target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' }), 1400);
      return [
        ['Ouverture du canal… ', { text: 'connecté', cls: 't-ok' }],
        ['  LinkedIn  ', { text: 'linkedin.com/in/nathan-rebourg-901783333', href: 'https://www.linkedin.com/in/nathan-rebourg-901783333', external: true }],
        ['  GitHub    ', { text: 'github.com/Nathanrebourg', href: 'https://github.com/Nathanrebourg', external: true }],
        ['  YouTube   ', { text: 'youtube.com/@AnymeRediffs', href: 'https://www.youtube.com/@AnymeRediffs', external: true }],
        [{ text: 'Direction le formulaire… ', cls: 't-muted' }, { text: 'Écrire un message', href: `${base}index.html#contact` }]
      ];
    }
  };
  const ALIASES = { help: 'aide', '?': 'aide', 'ls': 'ls projets', 'traceroute': 'traceroute parcours', 'ping': 'ping youtube', 'stack': 'cat stack', 'cat': 'cat stack', 'qui': 'whoami', 'stat': 'stats', 'chiffres': 'stats', 'thème': 'theme', 'mode': 'theme', 'albâtre': 'theme', 'albatre': 'theme', 'obsidienne': 'theme' };

  const renderLine = segments => {
    const line = document.createElement('p');
    segments.forEach(segment => {
      if (typeof segment === 'string') { line.appendChild(document.createTextNode(segment)); return; }
      const element = document.createElement(segment.href ? 'a' : 'span');
      element.textContent = segment.text;
      if (segment.cls) element.className = segment.cls;
      if (segment.href) {
        element.href = segment.href;
        if (segment.external) { element.target = '_blank'; element.rel = 'noopener noreferrer'; }
      }
      line.appendChild(element);
    });
    return line;
  };
  const scrollDown = () => { output.scrollTop = output.scrollHeight; };
  const print = async lines => {
    for (const segments of lines) {
      output.appendChild(renderLine(segments));
      scrollDown();
      await wait(70);
    }
    while (output.children.length > 60) output.firstElementChild.remove();
  };
  const run = raw => {
    const command = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    queue = queue.then(async () => {
      if (!command) return;
      output.appendChild(renderLine([{ text: 'nathan@rebourg:~$ ', cls: 't-prompt' }, raw.trim()]));
      scrollDown();
      await wait(140);
      if (command === 'effacer' || command === 'clear') { output.replaceChildren(); return; }
      if (command.startsWith('sudo')) {
        await print([[{ text: 'Permission refusée.', cls: 't-warm' }, ' Mais la commande « contact » est ouverte à tous.']]);
        return;
      }
      const themeArg = command.match(/^(?:theme|thème|mode) (albâtre|albatre|clair|obsidienne|sombre)$/);
      if (themeArg) {
        const wanted = /^(albâtre|albatre|clair)$/.test(themeArg[1]) ? 'albatre' : 'obsidienne';
        if (wanted === currentTheme()) { await print([['Mode déjà actif : ', { text: THEME_NAMES[wanted], cls: 't-accent' }]]); return; }
      }
      const key = themeArg ? 'theme' : (COMMANDS[command] ? command : ALIASES[command]);
      if (key) await print(COMMANDS[key]());
      else await print([[{ text: `Commande introuvable : ${raw.trim().slice(0, 40)}.`, cls: 't-warm' }, ' Tapez « aide » pour la liste.']]);
    });
    return queue;
  };
  formElement.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value;
    if (value.trim()) { history.push(value); historyIndex = history.length; }
    input.value = '';
    run(value);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || '';
    }
  });
  chips.addEventListener('click', event => {
    const button = event.target.closest('button[data-cmd]');
    if (!button) return;
    run(button.dataset.cmd);
  });
  terminal.querySelector('.terminal-screen').addEventListener('click', event => {
    if (!event.target.closest('a') && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });
}

/* ------------------------------------------------------------------ Inclinaison et lueur des cartes */
if (finePointer.matches && !prefersReduced()) {
  document.querySelectorAll('.art-link').forEach(card => {
    let frame = 0;
    card.addEventListener('pointermove', event => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1400px) rotateX(${((0.5 - y) * 2.4).toFixed(2)}deg) rotateY(${((x - 0.5) * 3).toFixed(2)}deg)`;
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      card.style.transform = '';
    });
  });

  document.querySelectorAll('.skills-list article').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  /* Boutons magnétiques */
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      button.style.transform = `translate(${(dx * 0.14).toFixed(1)}px, ${(dy * 0.22).toFixed(1)}px)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });

  /* Curseur discret */
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(cursor, dot);
  let cx = -100, cy = -100, tx = -100, ty = -100, cursorFrame = 0;
  const follow = () => {
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    cursorFrame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(follow) : 0;
  };
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    tx = event.clientX; ty = event.clientY;
    dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    cursor.classList.add('is-visible');
    dot.classList.add('is-visible');
    cursor.classList.toggle('is-hover', Boolean(event.target.closest('a, button, label, select, input, textarea, video')));
    if (!cursorFrame) cursorFrame = requestAnimationFrame(follow);
  }, { passive: true });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => { cursor.classList.remove('is-visible'); dot.classList.remove('is-visible'); });
}


/* ------------------------------------------------------------------ Ouverture : passer le monogramme */
// Un geste ou une touche pendant l'ouverture (≈ 1,15 s) la fait disparaître aussitôt.
if (performance.now() < 1100 && !prefersReduced() && !root.classList.contains('intro-seen')) {
  const skipIntro = () => {
    if (performance.now() < 1150) document.documentElement.classList.add('intro-skip');
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(type => window.removeEventListener(type, skipIntro));
  };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(type => window.addEventListener(type, skipIntro, { passive: true }));
}

/* ------------------------------------------------------------------ Parallaxe douce des écrins */
// Les visuels de projet et les cadres média glissent de quelques pixels selon leur position
// dans la fenêtre. Propriété CSS « translate » (composée sur le GPU, indépendante des
// « transform » de survol et d'apparition). Amplitude plafonnée, rien en mouvement réduit.
const parallaxTargets = [
  ['.project-card .art-link', 0.05],
  ['.case-visual', 0.045],
  ['.nrclip-demo .media-frame', 0.035],
  ['.liaison-screens a img', -0.05, true],
  ['.portrait-frame img', -0.06, true],
  ['.personal-photos figure:nth-child(1)', 0.03],
  ['.personal-photos figure:nth-child(2)', 0.07],
  ['.interest-row > img, .interest-row > .lb-trigger > img', 0.045],
  ['.channel-wall li:nth-child(odd)', 0.035],
  ['.channel-wall li:nth-child(even)', -0.025]
];
const parallaxItems = [];
parallaxTargets.forEach(([selector, speed, inner]) => {
  document.querySelectorAll(selector).forEach(element => {
    element.setAttribute(inner ? 'data-parallax-inner' : 'data-parallax', '');
    parallaxItems.push({ element, speed, inner: Boolean(inner), offset: 0 });
  });
});
if (parallaxItems.length) {
  let parallaxFrame = 0;
  const maxShift = () => (window.innerWidth < 861 ? 14 : 28);
  const updateParallax = () => {
    parallaxFrame = 0;
    if (prefersReduced()) return;
    const viewport = window.innerHeight;
    const limit = maxShift();
    const factor = window.innerWidth < 861 ? 0.55 : 1;
    parallaxItems.forEach(item => {
      const rect = item.element.getBoundingClientRect();
      // Position « au repos » : on retire le décalage déjà appliqué pour éviter toute rétroaction
      const top = rect.top - item.offset;
      if (top > viewport * 1.4 || top + rect.height < -viewport * 0.4) return;
      const distance = top + rect.height / 2 - viewport / 2;
      const cap = item.inner ? Math.min(limit, 12) : limit;
      const offset = Math.max(-cap, Math.min(cap, -distance * item.speed * factor));
      if (Math.abs(offset - item.offset) < 0.1) return;
      item.offset = offset;
      item.element.style.translate = `0 ${offset.toFixed(1)}px`;
    });
  };
  const requestParallax = () => { if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax); };
  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax, { passive: true });
  reduceMotionQuery.addEventListener('change', () => {
    if (prefersReduced()) parallaxItems.forEach(item => { item.offset = 0; item.element.style.translate = ''; });
    else requestParallax();
  });
  requestParallax();
}

/* ------------------------------------------------------------------ Transitions entre pages */
// Un voile d'obsidienne bordé d'un filet champagne remonte avant de quitter la page ;
// la page suivante le lève à son tour (CSS). Ignoré en mouvement réduit, pour les liens
// externes, les téléchargements, les nouveaux onglets et les ancres de la même page.
const samePath = path => path.replace(/index\.html$/, '');
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  let url;
  try { url = new URL(link.href, location.href); } catch (error) { return; }
  if (url.origin !== location.origin || !/(\.html?|\/)$/.test(url.pathname)) return;
  if (samePath(url.pathname) === samePath(location.pathname) && url.search === location.search) return;
  if (prefersReduced()) return;
  event.preventDefault();
  document.documentElement.classList.add('is-leaving');
  setTimeout(() => { location.href = url.href; }, 560);
});
// Retour arrière depuis le cache : la page doit réapparaître sans voile
window.addEventListener('pageshow', event => {
  if (event.persisted) document.documentElement.classList.remove('is-leaving');
});

/* ------------------------------------------------------------------ Héros : ondes de lumière guillochées */
// Des dizaines de filets champagne ondulent lentement ; leurs interférences dessinent un
// guillochage soyeux. Un reflet spéculaire suit le pointeur (ou dérive seul) et les filets
// s'écartent doucement autour de lui. Pause hors écran / onglet masqué, densité de pixels
// plafonnée, version allégée sur mobile, image fixe en mouvement réduit.
const initSilk = canvas => {
  if (!canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  const scope = canvas.closest('.hero, .page-main') || host;
  const density = Number(canvas.dataset.density) || 1;
  let width = 0, height = 0, dpr = 1, small = false;
  let lines = 0, step = 10;
  let running = false, visible = true, rafId = 0, lastFrame = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };
  // Teintes des filets : champagne sur obsidienne, bronze et champagne chaud sur albâtre
  const palettes = {
    obsidienne: { core: [236, 216, 170], coreA: 0.30, coreBoost: 0.32, mid: 'rgba(216, 191, 138, .17)', edge: 'rgba(200, 169, 110, .055)' },
    albatre: { core: [150, 112, 54], coreA: 0.34, coreBoost: 0.26, mid: 'rgba(160, 124, 68, .2)', edge: 'rgba(122, 92, 46, .075)' }
  };
  let palette = palettes[currentTheme()];

  const build = () => {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    small = width < 700;
    dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lines = Math.round((small ? 24 : 44) * (0.6 + density * 0.4));
    step = small ? 14 : 9;
    pointer.x = pointer.tx = width * 0.72;
    pointer.y = pointer.ty = height * 0.38;
  };

  const draw = time => {
    ctx.clearRect(0, 0, width, height);
    const t = time * 0.001;
    // Le reflet dérive seul (courbe de Lissajous) quand le pointeur est absent
    if (!pointer.active) {
      pointer.tx = width * (0.62 + 0.22 * Math.sin(t * 0.13));
      pointer.ty = height * (0.4 + 0.18 * Math.sin(t * 0.21 + 1.3));
    }
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    pointer.strength += ((pointer.active ? 1 : 0.35) - pointer.strength) * 0.04;

    const radius = Math.max(width, height) * (small ? 0.55 : 0.42);
    const light = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
    light.addColorStop(0, `rgba(${palette.core.join(', ')}, ${palette.coreA + palette.coreBoost * pointer.strength})`);
    light.addColorStop(0.35, palette.mid);
    light.addColorStop(1, palette.edge);
    ctx.strokeStyle = light;
    ctx.lineWidth = small ? 0.6 : 0.7;

    const a1 = height * 0.07, a2 = height * 0.035;
    const f1 = (Math.PI * 2) / (width * 0.95), f2 = (Math.PI * 2) / (width * 0.38);
    const sigma = small ? 80 : 120;
    const sigma2 = 2 * sigma * sigma;
    const push = (small ? 14 : 26) * pointer.strength;
    const span = height * 1.2;
    for (let i = 0; i < lines; i++) {
      const base = -height * 0.1 + (i + 0.5) * (span / lines);
      ctx.beginPath();
      for (let x = -step; x <= width + step; x += step) {
        let y = base
          + a1 * Math.sin(x * f1 + i * 0.21 + t * 0.16)
          + a2 * Math.sin(x * f2 - i * 0.13 - t * 0.11);
        const dx = x - pointer.x, dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        // Écart continu (effet de lentille) : pas de cassure quand un filet passe sous le pointeur
        if (d2 < sigma2 * 4) y += push * 1.6 * (dy / sigma) * Math.exp(-d2 / sigma2);
        if (x === -step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  const loop = time => {
    if (!running) return;
    // Mobile : environ 30 images/s suffisent à ce mouvement lent
    if (!small || time - lastFrame > 30) { draw(time); lastFrame = time; }
    rafId = requestAnimationFrame(loop);
  };
  const start = () => {
    if (running || prefersReduced() || !visible || document.hidden) return;
    running = true;
    rafId = requestAnimationFrame(loop);
  };
  const stop = () => { running = false; cancelAnimationFrame(rafId); };
  const staticFrame = () => { pointer.strength = 0.35; draw(8000); };

  build();
  if (prefersReduced()) staticFrame(); else start();

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const rect = host.getBoundingClientRect();
      // Sur mobile, la barre d'adresse change la hauteur : on ne reconstruit que si l'écart est important
      if (Math.abs(rect.width - width) < 2 && Math.abs(rect.height - height) < 120) return;
      build();
      if (!running) staticFrame();
    }, 180);
  };
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(host);
  else window.addEventListener('resize', onResize);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(host);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  reduceMotionQuery.addEventListener('change', () => {
    if (prefersReduced()) { stop(); staticFrame(); } else start();
  });
  window.addEventListener('nr:themechange', () => {
    palette = palettes[currentTheme()];
    if (!running) staticFrame();
  });

  if (finePointer.matches) {
    scope.addEventListener('pointermove', event => {
      const rect = host.getBoundingClientRect();
      pointer.tx = event.clientX - rect.left;
      pointer.ty = event.clientY - rect.top;
      pointer.active = pointer.ty >= 0 && pointer.ty <= rect.height;
    }, { passive: true });
    scope.addEventListener('pointerleave', () => { pointer.active = false; });
  }
};
document.querySelectorAll('.hero-canvas').forEach(initSilk);
