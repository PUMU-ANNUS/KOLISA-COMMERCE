// https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Inclure "web" pour que les fichiers .web.ts soient résolus (ex: lib/auth.web.ts sans expo-crypto)
config.resolver.platforms = ['ios', 'android', 'web'];

module.exports = config;
