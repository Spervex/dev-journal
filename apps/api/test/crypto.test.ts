import { describe, it, expect, beforeAll } from "vitest";
import { encrypt, decrypt } from "../src/lib/crypto";

beforeAll(() => {
  process.env.TOKEN_ENCRYPTION_KEY = "04b40202105e2b872f771948b389711bb8d57404ebc51b3b693f0f53a5a33caa";
});

describe("crypto", () => {
  it("encrypts and decrypts a string", () => {
    const plaintext = "gho_test123abc456def";
    const encrypted = encrypt(plaintext);
    expect(encrypted).not.toBe(plaintext);
    expect(encrypted.split(":")).toHaveLength(3);

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it("produces different ciphertext for the same plaintext (random IV)", () => {
    const plaintext = "same-token";
    const a = encrypt(plaintext);
    const b = encrypt(plaintext);
    expect(a).not.toBe(b);
    expect(decrypt(a)).toBe(plaintext);
    expect(decrypt(b)).toBe(plaintext);
  });

  it("throws on missing key", () => {
    const original = process.env.TOKEN_ENCRYPTION_KEY;
    delete process.env.TOKEN_ENCRYPTION_KEY;
    expect(() => encrypt("test")).toThrow("Missing TOKEN_ENCRYPTION_KEY");
    process.env.TOKEN_ENCRYPTION_KEY = original;
  });
});
