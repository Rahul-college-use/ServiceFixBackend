// config/firebase.js
const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');

if (!getApps().length) {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw) {
    const serviceAccount = JSON.parse(raw);
    initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    console.warn('Warning: FIREBASE_SERVICE_ACCOUNT missing in .env (Push notifications disabled)');
  }
}

module.exports = { getMessaging, isReady: () => getApps().length > 0 };