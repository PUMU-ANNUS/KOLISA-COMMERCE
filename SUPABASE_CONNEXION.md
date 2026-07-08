# Connexion en ligne — dépannage

Si vous n’arrivez pas à vous connecter (Se connecter, Créer propriétaire ou Rejoindre), vérifiez les points suivants.

## 1. Message d’erreur affiché

L’app affiche maintenant le message exact renvoyé par Supabase. Notez-le (ex. « Email not confirmed », « Invalid login credentials », « Failed to fetch »).

---

## 2. Utiliser la clé « anon » (héritage)

Le client Supabase peut exiger l’**ancienne clé anon** (JWT) au lieu de la clé « Clé publiable ».

- Supabase → **Project Settings** → **API** (ou **Clés API**).
- Repérez la section **« Legacy API Keys »** / **« Clés API héritage »**.
- Copiez la clé **anon** (longue, type JWT).
- Dans le fichier **`.env`** à la racine du projet, remplacez la ligne de clé par :
  ```env
  EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  ```
  (collez votre clé anon complète à la place de `eyJ...`).
- Redémarrez l’app avec cache vide : `npx expo start -c`.

---

## 3. Désactiver la confirmation d’email (recommandé pour tester)

Si le message parle de **confirmation d’email** ou **« Email not confirmed »** :

- Supabase → **Authentication** → **Providers** → **Email**.
- Désactivez **« Confirm email »** (ou équivalent).
- Enregistrez. Vous pourrez vous connecter juste après avoir créé un compte.

---

## 4. Vérifier l’URL et la clé

Dans **`.env`** vous devez avoir (avec vos vraies valeurs) :

```env
EXPO_PUBLIC_SUPABASE_URL=https://VOTRE_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_ou_publishable
```

- **URL** : sans slash à la fin, en `https://`.
- **Clé** : soit la clé **anon** (Legacy), soit la **Clé publiable**, sans espaces ni guillemets.

---

## 5. Migrations SQL exécutées

Les tables et les règles RLS doivent exister. Dans Supabase → **SQL Editor**, vous devez avoir exécuté :

1. Le contenu de `supabase/migrations/001_kolisa_schema.sql`
2. Le contenu de `supabase/migrations/002_invite_codes_password.sql`

Sans ces migrations, la création de compte ou la lecture du profil peut échouer.

---

## 6. Réseau

- Vérifiez que l’appareil a bien internet (Wi‑Fi ou données).
- Si vous êtes sur un réseau d’entreprise ou une box qui bloque certains domaines, testez en 4G ou un autre réseau.

---

En résumé : noter le message d’erreur, essayer la **clé anon (Legacy)** dans `.env`, désactiver la **confirmation d’email** dans Supabase, vérifier URL/clé et migrations, puis redémarrer avec `npx expo start -c`.
