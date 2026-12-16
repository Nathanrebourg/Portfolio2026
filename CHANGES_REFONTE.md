# Refonte 2026 : thème « Signal »

## En bref

Refonte complète du design (index et toutes les pages de `pages/`). Le site reste statique : HTML, CSS et JS vanilla, sans étape de build ni dépendance.

### Direction visuelle
- **Concept** : le site vu comme un réseau de télécommunications. Fond « encre » bleu profond (`#0f1433`), lumière de fibre cyan (`#6ff2dc`) et violet spectral (`#9d8cff`). L’ambre (`#ffb547`) est réservé aux signaux « live » et aux revenus.
- **Typographie** : Syne pour les titres, Hanken Grotesk pour le texte. Les deux sont chargées via Google Fonts avec `display=swap` et des polices de repli système.
- **Section claire** : le parcours utilise un fond clair pour créer du contraste et du rythme dans la page.
- **Favicon** : mis aux nouvelles couleurs. La balise `theme-color` est mise à jour.

### Animations et interactions (`assets/site.js`)
- **Héros** : un réseau vivant sur canvas. Des nœuds sont reliés entre eux et des « paquets » lumineux circulent de nœud en nœud. Sur ordinateur, le pointeur devient un nœud du réseau. Une aurore en dégradé anime le fond.
- **Titre principal** : typographie cinétique, avec des lignes qui montent puis un balayage lumineux qui traverse le texte.
- **Optimisations du canvas** :
  - densité de pixels plafonnée à 1,5 sur mobile et 1,75 sur ordinateur ;
  - nombre de nœuds réduit sur petit écran ;
  - pause quand le héros sort de l’écran ou quand l’onglet est masqué.
- **Compteurs animés** : 40 000+ abonnés et « près de 10 000 € ».
- **Apparitions au défilement** : les titres s’affichent par un balayage horizontal façon signal, les blocs montent en cascade.
- **Barre de progression** de lecture en haut de page.
- **Frise du parcours** : la ligne se remplit au fil du défilement.
- **Cartes projet** : légère inclinaison 3D et lueur qui suit la souris. Les boutons sont magnétiques.
- **Curseur personnalisé** : un anneau discret, actif uniquement avec une souris.
- **Bandeau défilant** (marquee), qui se met en pause au survol.
- **Transitions entre pages** : View Transitions API (`@view-transition`), dans les navigateurs compatibles.
- **Menu mobile** : plein écran, avec focus piégé dans le menu et fermeture par Échap.

### Accessibilité et performance
- **`prefers-reduced-motion`** :
  - animations et transitions coupées ;
  - canvas réduit à une image fixe ;
  - contenus visibles d’emblée ;
  - pas de curseur personnalisé ni de compteur animé.
- **Sans JavaScript**, tout le contenu reste visible : les apparitions ne s’activent qu’avec la classe `.js`.
- **Navigation et lisibilité** :
  - lien d’évitement et focus visible ;
  - HTML sémantique (frise en `ol`, chiffres du héros en `dl`) ;
  - libellés ARIA et textes alternatifs conservés ;
  - lien actif signalé par `aria-current`.
- **Images et vidéo** : chargement différé et dimensions explicites, contre les décalages de mise en page. La vidéo reste en `preload="none"`.

### Contenu
- **Abonnés** : passés à **40 000+** sur l’accueil et sur la page YouTube. « Presque 10 000 abonnés » dans l’histoire de la chaîne est conservé, car il décrit un moment passé (le « déclic »).
- **Revenus** : « + de 5 000 € » devient **« près de 10 000 € générés grâce à mon activité de création de contenu »**, sans période indiquée.
- **Date des repères** : « Repères de mon activité, mis à jour en décembre 2026 » remplace « octobre 2026 ».
- **Formation** : 3e année de BUT R&T, parcours ROM, IUT de Roanne, Université Jean Monnet Saint-Étienne. Ajouté au parcours de l’accueil et à la page À propos, à partir du brief.
- **Page « Ce portfolio »** : la description de l’identité visuelle est mise à jour, et un choix « Un réseau comme signature » est ajouté.
- **Ce qui n’a pas changé** :
  - tous les autres textes, liens et URL de pages ;
  - le formulaire Formspree (même action et mêmes champs ; ajout explicite de `type="text"` sur le champ nom) ;
  - le lien vers le CV, la vidéo NRclip et les balises meta/OG ;
  - les pages de redirection (`sport`, `musique`, `voyages`, `automobile`).

### Vérifications effectuées
- Rendu contrôlé à 1440 px et à 390 px : pas de débordement horizontal.
- Mode mouvement réduit testé.
- Aucune erreur dans la console sur toutes les pages.
- Tous les liens internes et ancres vérifiés.
- `html-validate` : seules des règles de style restent signalées (doctype en minuscules, styles en ligne `--h` déjà présents dans la forme d’onde).

## Deuxième passe : polish

### Nouveautés propres à l'univers réseau et créateur
- **Terminal interactif** (accueil, section « Interroger le réseau ») :
  - commandes `whoami`, `traceroute parcours`, `ping youtube`, `ls projets`, `cat stack`, `contact`, `effacer`, `aide` ;
  - un clic sur les puces ou une saisie au clavier, avec historique via ↑ et ↓ ;
  - les réponses reprennent uniquement des faits déjà présents sur le site ;
  - zone de réponse en `role="log"` et `aria-live`, champ libellé ;
  - sans JavaScript, un message statique s'affiche ; en mouvement réduit, les réponses apparaissent sans effet de frappe.
- **Bloc chaîne YouTube** (accueil) :
  - identité de la chaîne, pastille « REC » avec compteur 40 000+ et bouton vers la chaîne ;
  - mur de trois formats existants, avec un survol façon lecteur : bouton lecture, barre de progression, trames ;
  - même traitement pour les extraits de la page Anyme Rediffs.
- **Bordure « projecteur »** :
  - un liseré lumineux suit le pointeur sur l'ensemble d'un groupe de cartes : compétences, chiffres, formulaire, chaîne, cartes des pages intérieures ;
  - souris uniquement.
- **Paquet de signal sur la frise du parcours** : un point lumineux descend la ligne au fil du défilement et allume chaque étape qu'il atteint.

### Pages intérieures
- **Fond animé** : chaque page reçoit un réseau sur canvas, plus discret (densité 0,5), qui réagit au pointeur et se met en pause hors écran.
- **Accent de couleur par page**, appliqué à l'aurore, au point du titre et au sur-titre :
  - YouTube en rouge et ambre ;
  - NRclip en violet ;
  - Liaison en cyan ;
  - Portfolio en violet et ambre ;
  - 404 en ambre.
- **Titres** : ils apparaissent lettre par lettre. Le titre complet reste lisible par les lecteurs d'écran grâce à `aria-label`.
- **Apparitions et projecteur** : les cartes des pages intérieures (fonctionnalités, étapes, valeurs, extraits, encadré « Ma contribution », « À découvrir aussi ») en bénéficient.
- **Pied de page** : il ajoute un grand appel « Discutons » vers le formulaire et un lien « Revenir en haut ».

### Impasses soignées
- **Nouvelle page `404.html`** « Signal perdu », avec un traceroute qui échoue et deux sorties : accueil et projets. Elle utilise des chemins absolus (`/assets/…`) car l'hébergeur la sert à n'importe quelle profondeur. Elle suppose donc que le site est publié à la racine du domaine, comme l'indique l'URL canonique.
- **Pages de redirection** (`sport`, `musique`, `voyages`, `automobile`) :
  - elles affichent le thème et un indicateur de signal ;
  - la redirection instantanée et le lien sont conservés ;
  - ajout de `noindex` et d'une URL canonique vers la page À propos.

### Corrections issues de la revue
- **Photo « Prendre de la hauteur »** : `paysage-risoul.webp` mesure 203 × 271 px et devenait flou en grand. Sur l'accueil, il est remplacé par `athle.webp`, légende « Sport & progression ». Sur la page À propos, il est affiché plus petit.
- **Lisibilité** :
  - texte secondaire éclairci (`--faint`) pour un meilleur contraste ;
  - espace réduit entre Compétences et le terminal ;
  - colonnes du traceroute alignées sur ordinateur et compactes sur mobile.
- **Images** : toutes ont désormais `width` et `height`, y compris les miniatures YouTube.
- **Mobile** : petit avatar dans la pastille du héros, là où le portrait est masqué.
- **Page Confidentialité** :
  - la mention erronée des miniatures « chargées depuis YouTube » est corrigée (elles sont hébergées avec le site) ;
  - ajout d'un paragraphe : les animations et le terminal fonctionnent entièrement dans le navigateur, rien n'est envoyé.

### Vérifications de cette passe
- **Débordement horizontal** : aucun, à 390 px comme à 1440 px, sur les 8 pages.
- **Console** : aucune erreur JavaScript.
- **Liens internes** : tous valides, y compris ceux de la 404.
- **`html-validate`** : sans erreur. Restent ignorées la règle sur la casse du doctype et celle sur les styles en ligne `--h` de la forme d'onde.
- **Mouvement réduit** : animations neutralisées, pas d'effet lettre par lettre, terminal instantané, canvas fixe.
- **Clavier** : ordre de tabulation logique (lien d'évitement, marque, navigation, contenu), focus visible, menu mobile avec focus piégé et fermeture par Échap.
- **Formspree** : formulaire inchangé (même action, mêmes champs).

## Placeholders [À COMPLÉTER]

Visibles dans la page (encadré ambre en pointillés, classe `.todo`) :

1. `index.html`, section Parcours, carte « BUT Réseaux & Télécommunications » : **[À COMPLÉTER : année d’obtention prévue du BUT]**
2. `index.html`, section Compétences, carte « Réseaux & collaboration » : **[À COMPLÉTER : technologies et protocoles réseau pratiqués en BUT]**

## À noter
- **Page Confidentialité** : la mention sur les miniatures est corrigée lors de la deuxième passe.
- **404** : elle n'est servie que si l'hébergeur prend en charge `404.html`. Le serveur local `python -m http.server` ne le fait pas : ouvrir `/404.html` directement pour la voir.
- **README** : il évoque encore un dossier `dist/` qui n’existe pas dans ce dépôt.

## Correctif : apparitions au défilement

**Bug** : sous Chromium, les titres en `data-reveal="sweep"` restaient masqués. Leur `clip-path: inset(… 100% …)` réduit à zéro leur surface visible : l'IntersectionObserver (seuil 0,12) ne les déclenchait donc jamais.

**Correctif** (`assets/site.js`, `assets/site.css`) : un mécanisme unique `whenVisible()` sert aux apparitions et aux compteurs.

1. **IntersectionObserver au seuil 0**. Pour les titres en balayage, il observe le parent non rogné.
2. **Contrôle par `getBoundingClientRect()`**, insensible à `clip-path`. Il s'exécute :
   - au chargement, sur `load` et `hashchange` ;
   - à chaque défilement (synchrone, limité à une fois toutes les 100 ms, sans `requestAnimationFrame`) et sur `scrollend` ;
   - lors d'une ronde toutes les 400 ms, tant qu'il reste des éléments masqués (elle s'arrête ensuite).

   Les éléments déjà au-dessus de l'écran (saut d'ancre, rechargement en milieu de page) sont révélés immédiatement.
3. **Sans IntersectionObserver ou en mouvement réduit**, tout est affiché d'emblée.
4. **Filet CSS en cas de panne du script** : si `.js` est posé mais que le système n'a pas démarré (pas de classe `reveal-ready`), tout `[data-reveal]` devient visible après 2,5 s. Sans JavaScript, rien n'est jamais masqué.

**Autres éléments audités**
- **Compteurs** : la valeur finale reste affichée tant que le compteur n'est pas visible. L'animation part de 0 seulement au moment où il apparaît, et un minuteur garantit la valeur finale, même si les images d'animation sont suspendues.
- **Animations d'entrée** (héros, titres lettre par lettre) : la classe `anim-settled` les fige dans leur état final après 4,2 s, au cas où le navigateur les ralentirait ou les suspendrait.
- **Frise** : le remplissage et le paquet sont purement décoratifs, et les étapes ne sont jamais masquées.
- **Terminal** : son contenu statique reste visible sans JavaScript.

**Vérifié** sous Chromium headless, à 1440 × 900, avec des onglets ralentis en arrière-plan :
- 0 élément masqué sur les 8 pages après défilement ;
- aucun titre resté rogné ;
- compteurs à 40 000 et 10 000 ;
- aucune lettre ni aucun bloc du héros invisible ;
- en mouvement réduit, tout est visible immédiatement ;
- en simulant une panne de script, le filet CSS rend le titre visible.
