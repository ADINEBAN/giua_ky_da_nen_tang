const crypto = require('crypto');

const HASH_KEYLEN = 64;

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const passwordHash = crypto.scryptSync(password, salt, HASH_KEYLEN).toString('hex');
  return { salt, passwordHash };
};

const verifyPassword = (password, salt, passwordHash) => {
  const hashedBuffer = crypto.scryptSync(password, salt, HASH_KEYLEN);
  const storedBuffer = Buffer.from(passwordHash, 'hex');

  if (hashedBuffer.length !== storedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(hashedBuffer, storedBuffer);
};

module.exports = {
  hashPassword,
  verifyPassword,
};
