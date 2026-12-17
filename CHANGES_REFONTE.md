# Passe de finition 2026 : Obsidienne / Albâtre

Passe de polissage sur le thème « Maison », sans changer le contenu : textes, chiffres (40 000+ abonnés, près de 10 000 €), deux mentions `[À COMPLÉTER …]`, formulaire Formspree, CV, vidéo NRclip, liens, balises OG et script de base de la 404 (PR #2) sont conservés à l’identique.

### Image de partage
- `assets/partage-nathan-rebourg.png` est refaite en 1200 × 630 px. Elle est rendue avec Playwright à partir d’un HTML/SVG temporaire (hors dépôt), en Cormorant Garamond et Plus Jakarta Sans, après `document.fonts.ready`. Le rendu est fait en ×2, puis réduit en Lanczos.
- **Composition** :
  - fond obsidienne et filets guillochés champagne ;
  - cadre de 1 px avec équerres ;
  - sceau « nr. » dans une lunette graduée, entourée de « Réseaux — Code — Contenu — Entreprendre » ;
  - « Nathan Rebourg. » en ivoire ;
  - « Des idées. Du code. Du concret. » et le micro-titre « Réseaux & Télécoms · Alternant Orange · YouTube ».

### Ouverture intelligente
- Un court script dans `<head>`, entouré de `try/catch` pour la navigation privée, réserve le monogramme « nr. » à la première page de la session (`sessionStorage`).
- Sur les pages suivantes, la classe `intro-seen` remplace l’ouverture par un simple voile qui se lève en 0,7 s, dans le prolongement du voile de sortie. Les animations du héros et des titres démarrent plus tôt.

### Modes Obsidienne / Albâtre
- **Sélecteur discret** :
  - dans l’en-tête : un cadran mi-plein qui pivote, avec une « couronne » champagne ;
  - dans le menu mobile : une ligne « Mode Albâtre » avec un interrupteur ;
  - `aria-pressed` et `title` sont mis à jour. Le bouton reste masqué sans JavaScript.
- **Aucun flash au chargement** : le même script de `<head>` (sur toutes les pages, 404 et redirections comprises) pose `data-theme="albatre"` sur `<html>` avant le rendu. Le choix est mémorisé dans `localStorage` (avec `try/catch`) et synchronisé entre onglets. La balise `theme-color` suit le mode.
- **Fondu entre les modes** : View Transitions, immédiat en mouvement réduit.
- **Architecture** :
  - les couleurs codées en dur sont devenues des jetons RVB (`--ivory-rgb`, `--obsidian-rgb`, `--gold-rgb`, `--gold2-rgb`) ;
  - Albâtre inverse les matières par jetons ;
  - le téléphone NRclip et les miniatures vidéo gardent leur matière sombre.
- **Palette Albâtre** :
  - fond `#F5F0E6` ;
  - surfaces `#EFE9DC` et `#EAE2D3` ;
  - encre `#141210` ;
  - texte secondaire `#4F473D` (7,1:1 sur `#EAE2D3`) ;
  - texte discret `#5E564C` (5,6:1) ;
  - bronze `#7A5C2E` (4,8:1) et `#6B4F24` (5,9:1).
- **Fond animé** : les ondes passent en bronze et champagne chaud sur l’albâtre, en direct, image fixe comprise en mouvement réduit.

### Micro-interactions
- **Navigation active** : un filet champagne avec un losange glisse sous le lien actif.
  - Accueil : suivi de la section lue (Projets, Entrepreneuriat, Parcours) ; « Discutons » s’allume sur le contact.
  - Pages intérieures : page courante (`aria-current="page"`), et « Projets » sur les études de cas.
- **Progression de lecture** : filet net de 2 px en haut de l’écran, champagne ou bronze selon le mode.
- **Parallaxe douce** : visuels de projet, cadres média, portrait, photos et miniatures. Elle utilise la propriété `translate` (composée par le GPU, indépendante des `transform` de survol), avec une amplitude plafonnée. Elle est coupée en mouvement réduit.
- **Terminal** : trois nouvelles commandes, `aide` et les boutons rapides sont mis à jour, toutes les commandes existantes sont conservées.
  - `theme` (ou `theme albâtre` / `theme obsidienne`) change de mode en direct ;
  - `stats` affiche les repères vérifiés ;
  - `contact` affiche LinkedIn, GitHub et YouTube, puis rejoint le formulaire.

### Pages intérieures
- **Chorégraphie d’ouverture** : après le titre lettre par lettre, retour, sous-titre, description et étiquettes apparaissent en cascade. Même principe pour l’introduction et le portrait (rideau) de la page À propos, la confidentialité et la 404.
- **Écrins média** : équerres champagne sur la vidéo NRclip, les aperçus Liaison et les visuels YouTube et portfolio.
- **Pied de page** : il apparaît au défilement, sans perdre le balayage doré du nom.
- **Corrections** :
  - les micro-titres des études de cas étaient écrasés en texte courant gris par une règle plus spécifique ;
  - les jambages italiques (« g », « p ») étaient rognés par le masque des titres.
- **Confidentialité** : une phrase mentionne la mémorisation locale du mode et de l’ouverture.

### Vérifications (Playwright, Chromium headless)
- Toutes les pages et la 404 (à la racine et sous `/Portfolio2026/`) ont été testées en Obsidienne et en Albâtre, à 1440 px et 390 px :
  - 0 erreur JavaScript ;
  - 0 ressource en échec ;
  - 0 élément `[data-reveal]` resté masqué ;
  - 0 débordement horizontal ;
  - 0 texte sous le seuil WCAG AA (audit des couleurs calculées).
- Seules exceptions, dues à la 404 elle-même : le statut HTTP 404 de la page et les sondes `HEAD` de la PR #2 sont journalisés par Chrome. Le comportement est identique à avant ; la base reste correcte à la racine et sous `/Portfolio2026/`.

---

# Thème luxe 2026 : « Maison »

Nouvelle direction artistique appliquée à toutes les pages (`index.html`, `404.html`, `pages/*.html`), sans changer la structure du site : il reste statique (HTML, CSS et JS vanilla, sans build). Ce thème remplace le thème « Signal » décrit plus bas.

### Direction visuelle
- **Concept** : luxe contemporain, entre une maison parisienne, la haute horlogerie et l’édition d’architecture. Toute trace d’espace, de réseau de nœuds, de néon menthe/cyan et d’esthétique cyber est retirée.
- **Palette** :
  - obsidienne `#0B0A09` et anthracite `#12100E` ;
  - ivoire `#F4EFE6` et albâtre `#EAE2D3` ;
  - champagne `#C8A96E` / `#D8BF8A`, réservé aux filets de 1 px, aux micro-accents et aux reflets.
- **Accent sur fond clair** : sur l’ivoire, l’accent passe en bronze `#7A5C2E`. L’or sur ivoire n’atteint que 1,96:1 ; le bronze atteint 5,4:1.
- **Contrastes vérifiés (WCAG AA)** :
  - ivoire sur obsidienne : 17,3:1 ;
  - texte secondaire sur obsidienne : 7,6:1 ;
  - texte secondaire sur ivoire : 7,0:1 ;
  - bronze sur albâtre : 4,8:1.
- **Rythme** : les sections alternent l’obsidienne et l’ivoire.
  - Accueil :
    - héros, entrepreneuriat, terminal et contact sur fond obsidienne ;
    - projets, parcours (albâtre), compétences et « Au-delà de l’écran » sur fond ivoire.
  - Pages projet : l’en-tête, la démo et les aperçus sont sur fond sombre ; le corps de l’étude de cas est une bande ivoire.
  - Page À propos : les valeurs et les ambitions sont sur fond ivoire.
  - Les visuels de projet restent des « écrins » d’obsidienne posés sur l’ivoire.
- **Typographie** :
  - Cormorant Garamond (300 à 500 et italiques) pour les titres, en grandes tailles, avec des italiques en accent ;
  - Plus Jakarta Sans pour le texte ;
  - micro-titres en petites capitales espacées (≈ 0,2 em), précédés d’un filet ;
  - Google Fonts avec `display=swap`, et des polices de repli Georgia / Times New Roman et système.
- **Formes** : angles droits, filets fins, portrait en arche avec un passe-partout champagne, et une lunette d’horlogerie graduée qui tourne lentement autour du texte « Réseaux — Code — Contenu — Entreprendre ». Les visuels de projet portent un guillochage CSS discret.
- **Favicon** : monogramme « nr. » en italique dans un cercle champagne. La balise `theme-color` vaut `#0B0A09` sur toutes les pages.

### Fond et héros
- **Ondes de lumière guillochées** : le canvas du réseau est remplacé par des dizaines de filets champagne qui ondulent lentement. Leurs interférences dessinent un guillochage soyeux.
  - Un reflet spéculaire suit le pointeur, et les filets s’écartent autour de lui comme sous une lentille. Sans pointeur, le reflet dérive seul.
  - Le même fond, plus léger, est utilisé sur les pages intérieures et la 404.
- **Optimisations** :
  - pause hors écran et quand l’onglet est masqué ;
  - densité de pixels plafonnée à 1,5 (1,25 sur mobile) ;
  - moins de filets et environ 30 images/s sur mobile ;
  - une seule image fixe en mouvement réduit.

### Animations (courbe `cubic-bezier(0.22, 1, 0.36, 1)`)
- **Transitions de page** : un voile d’obsidienne bordé d’un filet champagne se lève à l’arrivée et remonte avant de quitter la page.
  - Ignoré pour les liens externes, les téléchargements, les nouveaux onglets, les ancres de la même page et en mouvement réduit.
  - Le retour arrière depuis le cache est géré.
  - Les View Transitions du thème précédent sont retirées.
- **Titres** :
  - titre du héros : lignes qui montent derrière un masque, puis un reflet satiné qui traverse le texte une seule fois ;
  - titres de section (h2) : mot par mot, derrière un masque ;
  - titres des pages intérieures : lettre par lettre, derrière un masque.
- **Apparitions** :
  - les filets des micro-titres et des en-têtes de section se dessinent ;
  - les photos s’ouvrent comme un rideau ;
  - les blocs montent en cascade, plus lentement qu’avant.
- **Compteurs** conservés : 40 000+ abonnés et près de 10 000 € générés.
- **Cartes projet** : reflet satiné et lumière qui suivent le pointeur. L’inclinaison est réduite (2 à 3°).
- **Boutons** : rectangulaires, en petites capitales, avec un reflet champagne au survol et un effet magnétique adouci.
- **Curseur** : un anneau fin et un point champagne, uniquement avec un pointeur précis.
- **Bandeau défilant** : texte serif qui alterne romain et italique, avec des losanges champagne. Il est plus lent qu’avant.
- **En-tête** : il s’efface quand on descend et réapparaît dès qu’on remonte, ou quand le focus clavier y entre.
- **Barre de progression** : un filet de 1 px.
- **Frise du parcours** : un filet bronze et or se dessine vers le bas. Un losange l’accompagne, et chaque étape s’allume quand il l’atteint.
- **Terminal** : panneau obsidienne et champagne. Les commandes et les faits sont inchangés.
- **Page 404** : le concept « Signal perdu » et le trajet de la requête sont conservés, restylés en lignes fines. La détection de base relative (sondes HEAD, `<base>`, `document.write` de `site.css` et `site.js`, correction des ancres, `noscript`) est intacte.

### Robustesse et accessibilité (inchangées ou renforcées)
- **Apparitions** :
  - sans JS, tout est visible ;
  - un filet CSS de secours rend tout visible après 2,5 s si le script échoue ;
  - les animations d’entrée sont figées après 4,2 s ;
  - en mouvement réduit, tout est affiché d’emblée ;
  - les titres découpés en mots ou en masques restent couverts par ces mêmes garanties.
- **Navigation et focus** : lien d’évitement, focus visible (contour champagne ou bronze selon le fond), menu mobile plein écran (Échap, focus piégé) et `aria-current` sont conservés.

### Contenu
- Aucun texte de présentation, lien, URL, champ de formulaire (Formspree), lien vers le CV, vidéo, image ni balise meta/OG n’a changé. Les mentions `[À COMPLÉTER …]` restent en place.
- **Textes qui décrivaient le thème** : seuls ces passages ont été mis à jour, pour rester exacts.
  - Page « Ce portfolio » :
    - le texte de « Une identité personnelle » décrit maintenant la nouvelle palette ;
    - « Un réseau comme signature » devient « Une onde comme signature » ;
    - le texte alternatif du visuel est mis à jour.
  - Accueil : le texte alternatif du visuel « Ce portfolio » est mis à jour.
  - Confidentialité : « Le réseau animé » devient « Le fond animé ».
- **Séparateurs** : les étoiles « ✦ » du bandeau et de la lunette sont remplacées par des losanges dessinés en CSS et des tirets.
- **Pages de redirection** : elles chargent maintenant les polices du thème.
- **Image de partage** : `partage-nathan-rebourg.png` n’est pas modifiée.

### Deuxième passe de finition
- **Rythme vertical** : une échelle unique remplace les marges ad hoc.
  - `--space-section` va de 88 à 136 px, `--space-block` de 64 à 96 px et `--space-group` de 40 à 56 px.
  - Les grands vides de fin de section sont réduits : fin des projets, fin du bloc « Comprendre les entreprises », pages intérieures.
  - Le décalage entre les cartes projet est réduit pour que les colonnes finissent ensemble.
  - Le terminal n’a plus de hauteur minimale : l’invite suit directement le texte d’accueil.
- **Parcours** : sous le titre (qui reste collant à l’écran), un cadran d’horlogerie décoratif (`aria-hidden`) apparaît. Son aiguille suit la progression du filet dans la frise, ce qui équilibre la colonne de gauche. Il est masqué sous 860 px.
- **Lisibilité** :
  - texte courant à 17 px ;
  - paragraphe du héros plus grand, en graisse 400 et plus clair (11,8:1) ;
  - gris secondaires éclaircis sur fond sombre (9,2:1) et assombris sur ivoire (7,0 à 7,9:1) ;
  - micro-titres agrandis d’environ 6 % ;
  - nom du pied de page relevé à 3,7:1.
- **Ouverture** :
  - le voile d’entrée affiche le monogramme « nr. » dans un sceau champagne, puis se lève (≈ 1,15 s) ;
  - un geste ou une touche le fait disparaître aussitôt ;
  - il est absent en mouvement réduit et masqué pour les lecteurs d’écran ;
  - les animations du héros et des titres démarrent juste après.
- **Mobile et cibles tactiles** : tous les liens et boutons isolés font au moins 44 px.
  - Sont concernés : liens texte, liens de retour, pied de page, puces et champ du terminal, titres de projet, liens « Avec … », menu.
  - Les liens insérés dans une phrase gardent leur taille de texte.
  - Vérification automatisée à 390 px sur toutes les pages.

### Vérifications effectuées (Playwright, Chromium headless)
- Index, toutes les pages de `pages/` et la 404 (à la racine et sous `/Portfolio2026/…`) parcourues à 1440 px et 390 px :
  - aucune erreur JS ;
  - aucune ressource en échec (hors sondes HEAD attendues de la 404) ;
  - aucun débordement horizontal ;
  - aucun élément `[data-reveal]` resté masqué.
- Mouvement réduit, mode sans JS, menu mobile (focus, Échap), terminal et transition de page testés.
- Deuxième passe : même campagne relancée après les ajustements. Ont aussi été vérifiés : l’audit des cibles tactiles, l’ouverture passable et le cadran.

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
