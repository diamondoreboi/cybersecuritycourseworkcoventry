const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";

function getMasterKey() {
  const hex = process.env.MASTER_KEY || "";
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error("MASTER_KEY in .env must be exactly 64 hex characters");
  }
  return Buffer.from(hex, "hex");
}

function generateSessionKey() {
  return crypto.randomBytes(32);
}

function encryptText(plainText, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final()
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${ciphertext.toString("hex")}`;
}

function decryptText(packed, key) {
  if (typeof packed !== "string") {
    throw new Error("Invalid encrypted payload");
  }
  const parts = packed.split(":");
  if (parts.length !== 3) {
    throw new Error("Encrypted payload must be iv:tag:ciphertext");
  }
  const [ivHex, tagHex, ciphertextHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const ciphertext = Buffer.from(ciphertextHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final()
  ]);
  return plain.toString("utf8");
}

function wrapKey(sessionKey) {
  return encryptText(sessionKey.toString("hex"), getMasterKey());
}

function unwrapKey(wrappedKey) {
  const hex = decryptText(wrappedKey, getMasterKey());
  return Buffer.from(hex, "hex");
}

module.exports = {
  getMasterKey,
  generateSessionKey,
  encryptText,
  decryptText,
  wrapKey,
  unwrapKey
};