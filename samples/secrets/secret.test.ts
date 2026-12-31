import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { describe, it } from 'node:test';
import { decryptSecret, encryptSecret, loadMasterKey } from './secret.ts';

describe('credenciais cifradas', () => {
  const key = randomBytes(32);
  const secret = { username: 'usuario-exemplo', password: 'valor-de-teste' };

  it('cifra e decifra sem deixar o valor legível no texto guardado', () => {
    const blob = encryptSecret(secret, key);
    assert.ok(blob.startsWith('v1:'));
    assert.ok(!Buffer.from(blob.slice(3), 'base64').toString('latin1').includes('usuario-exemplo'));
    assert.deepEqual(decryptSecret(blob, key), secret);
  });

  it('usa um IV novo a cada cifragem', () => {
    assert.notEqual(encryptSecret(secret, key), encryptSecret(secret, key));
  });

  it('recusa chave errada e texto adulterado', () => {
    const blob = encryptSecret(secret, key);
    assert.throws(() => decryptSecret(blob, randomBytes(32)));
    const raw = Buffer.from(blob.slice(3), 'base64');
    raw[raw.length - 1] ^= 1;
    assert.throws(() => decryptSecret('v1:' + raw.toString('base64'), key));
  });

  it('exige chave mestra de 32 bytes', () => {
    assert.throws(() => loadMasterKey({}), /não definida/);
    assert.throws(() => loadMasterKey({ MASTER_KEY: Buffer.alloc(16).toString('base64') }), /32 bytes/);
    assert.deepEqual(loadMasterKey({ MASTER_KEY: key.toString('base64') }), key);
  });
});
