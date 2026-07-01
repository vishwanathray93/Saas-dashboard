'use strict';

const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';

const SECRET =
  process.env.TOKEN_ENCRYPTION_KEY ||
  'CHANGE_THIS_TO_A_64_CHARACTER_HEX_SECRET';

if (!SECRET || SECRET.length < 32) {
  console.warn(
    '[crypto] TOKEN_ENCRYPTION_KEY is not configured correctly.'
  );
}

function getKey() {
  return crypto
    .createHash('sha256')
    .update(SECRET)
    .digest();
}

/**
 * Encrypt plain text
 */
function encrypt(text) {
  if (!text) return null;

  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(
    ALGORITHM,
    getKey(),
    iv
  );

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const tag = cipher.getAuthTag();

  return JSON.stringify({
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
    value: encrypted,
  });
}

/**
 * Decrypt encrypted payload
 */
function decrypt(payload) {
  if (!payload) return null;

  const data =
    typeof payload === 'string'
      ? JSON.parse(payload)
      : payload;

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(data.iv, 'hex')
  );

  decipher.setAuthTag(
    Buffer.from(data.tag, 'hex')
  );

  let decrypted = decipher.update(
    data.value,
    'hex',
    'utf8'
  );

  decrypted += decipher.final('utf8');

  return decrypted;
}

module.exports = {
  encrypt,
  decrypt,
};