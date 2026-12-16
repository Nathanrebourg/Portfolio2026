'use strict';
/* Nathan Rebourg — Portfolio 2026 · interactions « Signal » (vanilla JS, sans dépendance) */
document.documentElement.classList.add('js');

const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const prefersReduced = () => reduceMotionQuery.matches;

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
      const items = [menuButton, ...navigation.querySelectorAll('a')];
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

/* Lien actif dans la navigation */
if (navigation) {
  const here = location.pathname.split('/').pop() || 'index.html';
  navigation.querySelectorAll('a').forEach(link => {
    const target = link.getAttribute('href').split('#')[0].split('/').pop();
    if (target === here && !link.getAttribute('href').includes('#')) link.setAttribute('aria-current', 'page');
  });
}

/* ------------------------------------------------------------------ Formulaire */
const form = document.getElementById('contact-form');
if (form && window.fetch) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    const status = document.getElementById('form-status');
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
      status.textContent = 'Votre message a bien été envoyé. Merci de m’avoir écrit !';
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.name === 'AbortError'
        ? 'Le service n’a pas répondu à temps. Votre message est conservé ici. Réessayez dans un instant.'
        : 'L’envoi n’a pas abouti. Votre message est conservé ici : vérifiez votre connexion et réessayez.';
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
const onScroll = () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  if (progressBar) progressBar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  if (header) header.classList.toggle('is-scrolled', y > 24);
  if (timeline) {
    const rect = timeline.getBoundingClientRect();
    const start = window.innerHeight * 0.7;
    const fill = Math.min(1, Math.max(0, (start - rect.top) / rect.height));
    timeline.parentElement.style.setProperty('--fill', fill.toFixed(3));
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

/* ------------------------------------------------------------------ Titres de page lettre par lettre */
if (!prefersReduced()) {
  document.querySelectorAll('.case-heading h1, .about-intro h1, .legal-page h1, .lost h1').forEach(title => {
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    let index = 0;
    const wrapNode = node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { fragment.appendChild(document.createTextNode(' ')); return; }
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
  ['.project-card, .metric, .timeline-list > li, .skills-list > article, .feature-list > article, .choices-list > article, .story-steps > article, .video-examples > a, .about-values article, .interest-row, .investment-detail, .music-note, .personal-photos figure, .investment-preview, .next-project, .about-bottom, #contact-form, .liaison-screens, .nrclip-demo video, .case-visual', 'up']
];
autoReveal.forEach(([selector, kind]) => {
  document.querySelectorAll(selector).forEach(element => {
    if (element.closest('.hero') || element.hasAttribute('data-reveal')) return;
    element.setAttribute('data-reveal', kind);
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
  const watched = element.getAttribute('data-reveal') === 'sweep' && element.parentElement ? element.parentElement : element;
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
      ['  contact             ', { text: 'm’écrire', cls: 't-muted' }],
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
    contact: () => {
      const target = document.getElementById('contact');
      if (target) setTimeout(() => target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' }), 700);
      return [
        ['Ouverture du canal… ', { text: 'connecté', cls: 't-ok' }],
        [{ text: 'Écrire un message', href: `${base}index.html#contact` }, { text: '  ou  ', cls: 't-muted' }, { text: 'LinkedIn', href: 'https://www.linkedin.com/in/nathan-rebourg-901783333', external: true }]
      ];
    }
  };
  const ALIASES = { help: 'aide', '?': 'aide', 'ls': 'ls projets', 'traceroute': 'traceroute parcours', 'ping': 'ping youtube', 'stack': 'cat stack', 'cat': 'cat stack', 'qui': 'whoami' };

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
      const key = COMMANDS[command] ? command : ALIASES[command];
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
        card.style.transform = `perspective(1100px) rotateX(${((0.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - 0.5) * 7).toFixed(2)}deg)`;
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
      button.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.32).toFixed(1)}px)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });

  /* Curseur discret */
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  let cx = -100, cy = -100, tx = -100, ty = -100, cursorFrame = 0;
  const follow = () => {
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    cursorFrame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(follow) : 0;
  };
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    tx = event.clientX; ty = event.clientY;
    cursor.classList.add('is-visible');
    cursor.classList.toggle('is-hover', Boolean(event.target.closest('a, button, label, select, input, textarea, video')));
    if (!cursorFrame) cursorFrame = requestAnimationFrame(follow);
  }, { passive: true });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
}

/* ------------------------------------------------------------------ Héros : réseau vivant sur canvas */
const initNetwork = canvas => {
  if (!canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const scope = canvas.closest('.hero, .page-main') || hero;
  const density = Number(canvas.dataset.density) || 1;
  const COLORS = { fibre: '111, 242, 220', spectre: '157, 140, 255', porteuse: '255, 181, 71', light: '238, 240, 255' };
  let width = 0, height = 0, dpr = 1;
  let nodes = [], packets = [], linkDistance = 150;
  let running = false, visible = true, rafId = 0, lastTime = 0;
  const pointer = { x: -9999, y: -9999, active: false };
  let gradient = null;

  const rand = (min, max) => min + Math.random() * (max - min);

  const build = () => {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = width < 700;
    const count = Math.round(density * Math.min(small ? 34 : 86, Math.max(22, (width * height) / (small ? 15000 : 17000))));
    linkDistance = small ? 112 : 158;
    nodes = Array.from({ length: count }, (_, i) => ({
      x: rand(0, width),
      y: rand(0, height),
      vx: rand(-0.16, 0.16),
      vy: rand(-0.12, 0.12),
      r: i % 9 === 0 ? rand(2.6, 3.4) : rand(1, 2),
      hub: i % 9 === 0,
      phase: rand(0, Math.PI * 2),
      links: []
    }));
    packets = [];
    gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, `rgba(${COLORS.fibre}, 1)`);
    gradient.addColorStop(1, `rgba(${COLORS.spectre}, 1)`);
  };

  const spawnPacket = () => {
    const from = nodes[Math.floor(Math.random() * nodes.length)];
    if (!from || !from.links.length) return;
    const to = from.links[Math.floor(Math.random() * from.links.length)];
    packets.push({ a: from, b: to, t: 0, speed: rand(0.006, 0.014), hops: Math.floor(rand(3, 8)), warm: Math.random() < 0.22, trail: [] });
  };

  const draw = (time, animate) => {
    const dt = animate ? Math.min(3, (time - lastTime) / 16.67 || 1) : 0;
    lastTime = time;
    ctx.clearRect(0, 0, width, height);

    // Déplacement des nœuds
    for (const node of nodes) {
      if (animate) {
        node.x += node.vx * dt;
        node.y += node.vy * dt;
        if (node.x < -20) node.x = width + 20; else if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20; else if (node.y > height + 20) node.y = -20;
        if (pointer.active) {
          const dx = node.x - pointer.x, dy = node.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14400 && d2 > 1) {
            const push = (1 - Math.sqrt(d2) / 120) * 0.6 * dt;
            node.x += (dx / Math.sqrt(d2)) * push;
            node.y += (dy / Math.sqrt(d2)) * push;
          }
        }
      }
      node.links.length = 0;
    }

    // Liens entre nœuds proches
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1;
    const maxD2 = linkDistance * linkDistance;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxD2) {
          a.links.push(b); b.links.push(a);
          ctx.globalAlpha = (1 - Math.sqrt(d2) / linkDistance) * 0.32;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    // Le pointeur devient un nœud du réseau
    if (pointer.active) {
      const reach = linkDistance * 1.25;
      ctx.strokeStyle = `rgb(${COLORS.spectre})`;
      for (const node of nodes) {
        const dx = node.x - pointer.x, dy = node.y - pointer.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < reach) {
          ctx.globalAlpha = (1 - d / reach) * 0.7;
          ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(node.x, node.y); ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = `rgb(${COLORS.spectre})`;
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Nœuds
    for (const node of nodes) {
      const pulse = animate ? 0.5 + 0.5 * Math.sin(time / 900 + node.phase) : 0.6;
      if (node.hub) {
        ctx.globalAlpha = 0.12 + pulse * 0.12;
        ctx.fillStyle = `rgb(${COLORS.fibre})`;
        ctx.beginPath(); ctx.arc(node.x, node.y, node.r * 3.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = node.hub ? 0.95 : 0.45 + pulse * 0.3;
      ctx.fillStyle = node.hub ? `rgb(${COLORS.fibre})` : `rgb(${COLORS.light})`;
      ctx.beginPath(); ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2); ctx.fill();
    }

    // Paquets qui circulent de nœud en nœud
    if (animate) {
      const target = Math.round((width < 700 ? 7 : 16) * density);
      if (packets.length < target && Math.random() < 0.08 * dt) spawnPacket();
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.t += p.speed * dt;
        if (p.t >= 1) {
          p.hops -= 1;
          const next = p.b.links.filter(n => n !== p.a);
          if (p.hops <= 0 || !next.length) { packets.splice(i, 1); continue; }
          p.a = p.b; p.b = next[Math.floor(Math.random() * next.length)]; p.t = 0;
        }
        const x = p.a.x + (p.b.x - p.a.x) * p.t;
        const y = p.a.y + (p.b.y - p.a.y) * p.t;
        p.trail.push(x, y);
        if (p.trail.length > 16) p.trail.splice(0, 2);
        const color = p.warm ? COLORS.porteuse : COLORS.fibre;
        for (let k = 0; k < p.trail.length; k += 2) {
          ctx.globalAlpha = (k / p.trail.length) * 0.5;
          ctx.fillStyle = `rgb(${color})`;
          ctx.beginPath(); ctx.arc(p.trail[k], p.trail[k + 1], 1.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 0.25;
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const loop = time => {
    if (!running) return;
    draw(time, true);
    rafId = requestAnimationFrame(loop);
  };
  const start = () => {
    if (running || prefersReduced() || !visible || document.hidden) return;
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  };
  const stop = () => { running = false; cancelAnimationFrame(rafId); };
  const staticFrame = () => draw(performance.now(), false);

  build();
  if (prefersReduced()) staticFrame(); else start();

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const rect = hero.getBoundingClientRect();
      // Sur mobile, la barre d'adresse change la hauteur : on ne reconstruit que si l'écart est important
      if (Math.abs(rect.width - width) < 2 && Math.abs(rect.height - height) < 120) return;
      build();
      if (!running) staticFrame();
    }, 180);
  };
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(hero);
  else window.addEventListener('resize', onResize);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  reduceMotionQuery.addEventListener('change', () => {
    if (prefersReduced()) { stop(); staticFrame(); } else start();
  });

  if (finePointer.matches) {
    scope.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height;
    }, { passive: true });
    scope.addEventListener('pointerleave', () => { pointer.active = false; });
  }
};
document.querySelectorAll('.hero-canvas').forEach(initNetwork);
