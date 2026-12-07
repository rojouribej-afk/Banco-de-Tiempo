import * as Crypto from 'expo-crypto';

const SALT = 'BancoDeTiempo_2026_Salt';

export const isHashedPassword = (value) =>
  typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value);

export const hashPassword = async (plainText) => {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${SALT}:${String(plainText || '')}`
  );
};
