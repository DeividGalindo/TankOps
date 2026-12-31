// Credenciais cifradas com AES-256-GCM. A chave mestra existe só em variável de ambiente.
// Formato guardado: "v1:" + base64(iv 12 bytes | tag 16 bytes | texto cifrado).

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export interface AccountSecret {
  username: string;
  password: string;
}

/** MASTER_KEY: 32 bytes em base64. Sem ela o processo não sobe. */
export function loadMasterKey(env: NodeJS.ProcessEnv = process.env): Buffer {
  const raw = env.MASTER_KEY?.trim();
  if (!raw) throw new Error('MASTER_KEY não definida (32 bytes em base64)');
  const key = Buffer.from(raw, 'base64');
  if (key.length !== 32) throw new Error('MASTER_KEY precisa ter 32 bytes (base64 de 44 caracteres)');
  return key;
}

export function encryptSecret(secret: AccountSecret, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(secret), 'utf8'), cipher.final()]);
  return 'v1:' + Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
}

export function decryptSecret(blob: string, key: Buffer): AccountSecret {
  if (!blob.startsWith('v1:')) throw new Error('formato de credencial desconhecido');
  const raw = Buffer.from(blob.slice(3), 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12), { authTagLength: 16 });
  decipher.setAuthTag(raw.subarray(12, 28));
  const text = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
  return JSON.parse(text) as AccountSecret;
}
