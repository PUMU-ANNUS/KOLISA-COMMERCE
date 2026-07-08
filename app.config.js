/**
 * Charge les variables du fichier .env et les expose dans extra
 * pour que "Connexion en ligne" soit activée.
 */
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const out = {};
  content.split('\n').forEach((line) => {
    const m = line.match(/^EXPO_PUBLIC_(\w+)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  });
  return out;
}

const env = loadEnv();
const appJson = require('./app.json');

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    extra: {
      ...appJson.expo.extra,
      supabaseUrl: env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '',
      supabaseAnonKey: env.SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
    },
  },
};
