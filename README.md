# Portfolio 2026 — Nathan Rebourg

Site statique personnel, sans étape de build : les fichiers du dépôt sont servis tels quels.

## Organisation du dépôt

- `index.html` : page d’accueil.
- `404.html` : page d’erreur, servie par GitHub Pages pour toute URL introuvable. Elle détecte son chemin de base en JavaScript (dossier le plus profond de l’URL demandée contenant un `index.html`, vérifié par une requête HEAD) pour fonctionner à la racine d’un domaine comme sous n’importe quel sous-chemin (par exemple `/Portfolio2026/`).
- `pages/` : pages secondaires (projets NRclip, Liaison, YouTube/Anyme Rediffs, portfolio, à propos, confidentialité, etc.).
- `assets/` : feuille de style (`site.css`), script partagé (`site.js`), images, vidéo de démonstration de NRclip et CV en PDF.
- `scripts/` : `build-cv.py`, qui génère le CV en PDF (`CV_Nathan_Rebourg.pdf`).

Le formulaire de contact utilise Formspree ; aucun serveur applicatif n’est nécessaire.

## Déploiement

Le site est publié avec GitHub Pages depuis la racine de la branche `main` :
https://nathanrebourg.github.io/Portfolio2026/

## Aperçu local

Depuis la racine du dépôt :

```sh
python3 -m http.server 8765
```

Puis ouvrir http://localhost:8765/.
