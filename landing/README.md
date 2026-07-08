# Site vitrine Kolisa Commerce

Site statique pour promouvoir l'application Kolisa Commerce. Hébergement facile sur Vercel, Netlify ou GitHub Pages.

## Hébergement gratuit

### Option 1 : Vercel (recommandé)

1. Créez un compte sur [vercel.com](https://vercel.com)
2. Cliquez sur **Add New Project** → **Import**
3. Choisissez votre dépôt Git ou **Upload** le dossier `landing`
4. Le site sera en ligne en quelques secondes (ex : `kolisa-commerce.vercel.app`)

**Via la ligne de commande :**
```bash
npm i -g vercel
cd landing
vercel
```

### Option 2 : Netlify

1. Créez un compte sur [netlify.com](https://netlify.com)
2. Glissez-déposez le dossier `landing` sur [app.netlify.com/drop](https://app.netlify.com/drop)
3. Votre site est en ligne immédiatement

### Option 3 : GitHub Pages

1. Créez un dépôt GitHub
2. Mettez les fichiers `index.html`, `styles.css`, `script.js` à la racine
3. Allez dans **Settings** → **Pages** → Source : **main** / root
4. Votre site sera à `votrepseudo.github.io/nom-repo`

## Mise à jour du lien APK

Modifiez dans `index.html` l'attribut `href` du bouton de téléchargement avec le nouveau lien de votre dernier build EAS.
