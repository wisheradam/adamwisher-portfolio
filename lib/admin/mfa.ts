import "server-only";
import { createCipheriv,createDecipheriv,createHash,createHmac,randomBytes,timingSafeEqual } from "node:crypto";

const roles = ["SUPER_ADMIN","EDITOR","READ_ONLY"];
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function requiresMfa(role:string) {
  const configured = (process.env.ADMIN_MFA_REQUIRED_ROLES??"").split(",").map(value=>value.trim()).filter(Boolean);
  if (configured.some(value=>!roles.includes(value))) throw new Error("Invalid ADMIN_MFA_REQUIRED_ROLES");
  return configured.includes(role);
}

function key() {
  const value = process.env.ADMIN_MFA_KEY??"";
  if (!/^[a-f0-9]{64}$/i.test(value)) throw new Error("ADMIN_MFA_KEY must be a 32-byte hexadecimal key");
  return Buffer.from(value,"hex");
}

export function seal(value:string,context:string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm",key(),iv);
  cipher.setAAD(Buffer.from(context));
  const ciphertext = Buffer.concat([cipher.update(value,"utf8"),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),ciphertext]).toString("base64url");
}

export function unseal(value:string,context:string) {
  const bytes = Buffer.from(value,"base64url");
  const cipher = createDecipheriv("aes-256-gcm",key(),bytes.subarray(0,12));
  cipher.setAAD(Buffer.from(context));
  cipher.setAuthTag(bytes.subarray(12,28));
  return Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString("utf8");
}

export function newSecret() {
  return randomBytes(20).toString("hex");
}

export function enrollmentKey(secret:string) {
  const bits = Array.from(Buffer.from(secret,"hex"),byte=>byte.toString(2).padStart(8,"0")).join("");
  return (bits.match(/.{5}/g)??[]).map(bits=>alphabet[parseInt(bits,2)]).join("");
}

export function verifyTotp(secret:string,code:string,lastCounter:number) {
  if (!/^\d{6}$/.test(code)) return null;
  const current = Math.floor(Date.now()/30_000);
  for (const counter of [current,current-1,current+1]) {
    if (counter<=lastCounter) continue;
    const step = Buffer.alloc(8);
    step.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac("sha1",Buffer.from(secret,"hex")).update(step).digest();
    const offset = digest[digest.length-1]&15;
    const expected = String((digest.readUInt32BE(offset)&0x7fffffff)%1_000_000).padStart(6,"0");
    if (timingSafeEqual(Buffer.from(expected),Buffer.from(code))) return counter;
  }
  return null;
}

export function recoveryHash(code:string) {
  return createHash("sha256").update(code.trim().toLowerCase()).digest("hex");
}

export function recoveryCodes() {
  return Array.from({length:10},()=>randomBytes(16).toString("hex"));
}
