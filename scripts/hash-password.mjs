import { randomBytes, randomInt, scrypt } from "node:crypto";

const N = 32768;
const R = 8;
const P = 1;
const KEYLEN = 64;
const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generatePassword() {
  const group = () =>
    Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join(
      "",
    );
  return [group(), group(), group(), group()].join("-");
}

const supplied = process.argv[2];
const password = supplied ?? generatePassword();
const salt = randomBytes(16);

scrypt(
  password,
  salt,
  KEYLEN,
  { N, r: R, p: P, maxmem: 256 * N * R },
  (err, key) => {
    if (err) throw err;
    const hash = [
      "scrypt",
      N,
      R,
      P,
      salt.toString("base64url"),
      key.toString("base64url"),
    ].join(":");
    if (!supplied) {
      console.log(
        "\nGenerated password (give it to the employees, store it nowhere else):\n",
      );
      console.log("  " + password + "\n");
    }
    console.log("Put this in .env.local and in Vercel env vars:\n");
    console.log("AUTH_PASSWORD_HASH=" + hash + "\n");
  },
);
