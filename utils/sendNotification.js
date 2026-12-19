// utils/sendNotification.js
const { getMessaging, isReady } = require('../config/firebase');

async function sendPushNotification(tokens, title, body, data = {}) {
  if (!isReady()) return;

  const validTokens = (Array.isArray(tokens) ? tokens : [tokens]).filter(Boolean);
  if (!validTokens.length) return;

  try {
    await getMessaging().sendEachForMulticast({
      tokens: validTokens,
      notification: { title, body },
      data,
    });
  } catch (err) {
    console.error('FCM Push Error:', err.message);
  }
}

module.exports = sendPushNotification;