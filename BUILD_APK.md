# Créer l’APK Android (Kolisa Commerce)

Deux options : **build en ligne (EAS)** ou **build local (Gradle)**.

---

## Option 1 : Build en ligne avec EAS (recommandé)

Aucune installation de Java ou Android SDK. Le build se fait sur les serveurs Expo.

### 1. Installer EAS CLI et se connecter

```bash
npm install -g eas-cli
eas login
```

(Créez un compte sur [expo.dev](https://expo.dev) si besoin.)

### 2. Lier le projet (si besoin)

Si vous voyez une erreur du type « Experience with id ... does not exist » :

```bash
eas init
```

Cela met à jour le projet EAS lié dans `app.json`.

### 3. Lancer le build APK

```bash
eas build --platform android --profile preview
```

- Le build se fait dans le cloud.
- À la fin, un **lien de téléchargement** de l’APK s’affiche.
- Téléchargez l’APK et installez-le sur votre téléphone (autoriser l’installation depuis « sources inconnues » si demandé).

Le profil `preview` dans `eas.json` est déjà configuré pour produire un **APK** (et non un AAB).

---

## Option 2 : Build local avec Gradle

Le build se fait sur votre PC. Il faut **Java (JDK 17)** et le dossier **android** (déjà présent si vous avez fait `expo prebuild` ou `expo run:android`).

### 1. Installer le JDK 17

- Téléchargez par exemple [Adoptium Eclipse Temurin 17](https://adoptium.net/) (Windows x64).
- Installez-le, puis définissez la variable d’environnement **JAVA_HOME** vers le dossier d’installation du JDK (ex. `C:\Program Files\Eclipse Adoptium\jdk-17.x.x`).

Sous PowerShell (à adapter selon votre chemin) :

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.13.11-hotspot"
```

### 2. Générer l’APK

À la racine du projet :

```bash
npm run build:apk
```

Ou manuellement :

```bash
cd android
.\gradlew.bat assembleRelease
```

### 3. Récupérer l’APK

Fichier généré :

```
android\app\build\outputs\apk\release\app-release.apk
```

Copiez ce fichier sur votre téléphone et installez-le.

---

## Résumé des commandes

| Méthode   | Commande |
|----------|----------|
| EAS (cloud) | `eas build --platform android --profile preview` |
| Local      | `npm run build:apk` (après avoir défini JAVA_HOME) |
