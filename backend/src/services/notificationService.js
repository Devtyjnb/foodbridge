import Notification from '../models/Notification.js';
import User from '../models/User.js';

async function sendEmail(to, message) {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL } = process.env;
  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) return;

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'FoodBridge', email: BREVO_SENDER_EMAIL },
      to: [{ email: to }],
      subject: 'FoodBridge update',
      textContent: message,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`);
}

// A failed notification must never undo a claim or pickup
export async function notify(userId, message, donationId) {
  try {
    await Notification.create({ user: userId, message, donation: donationId });
    const user = await User.findById(userId);
    if (user) sendEmail(user.email, message).catch((error) => console.error(error.message));
  } catch (error) {
    console.error('Notification failed:', error.message);
  }
}