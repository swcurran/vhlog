// Regenerates the keys, hashes and signatures of the examples in spec/specification.md.
//
//   npm run examples            recalculate the example values and update the spec
//   npm run examples -- --check verify the examples in the spec, changing nothing
//
// The content of the example log (times, parameters, state) is taken from the "Example Log"
// section of the spec. To change the example, edit it there and run this script, which replaces
// every old key, hash and signature, wherever it appears in the spec.
//
// Entry N is signed by example key N, and commits to example key N+1. The private keys come from
// the fixed seeds below, so the output changes only when the content does. THE SEEDS ARE PUBLIC:
// never use these keys for anything else.

import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const SPEC = new URL('./spec/specification.md', import.meta.url);
const SEED_PREFIX = 'VH Log specification example key ';

const fail = (message) => { throw new Error(message); };
const sha256 = (data) => createHash('sha256').update(data).digest();

// JSON Canonicalization Scheme (RFC 8785), which is defined in terms of JavaScript's own
// property order and serialization of primitives.
const jcs = (v) =>
  Array.isArray(v) ? `[${v.map(jcs).join(',')}]`
  : v && typeof v === 'object'
    ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${jcs(v[k])}`).join(',')}}`
    : JSON.stringify(v);

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function base58(bytes) {
  let n = BigInt(`0x${Buffer.from(bytes).toString('hex')}`);
  let out = '';
  for (; n > 0n; n /= 58n) out = ALPHABET[Number(n % 58n)] + out;
  for (const b of bytes) { if (b !== 0) break; out = `1${out}`; }
  return out;
}
function unbase58(text) {
  let n = 0n;
  for (const c of text) n = n * 58n + BigInt(ALPHABET.indexOf(c));
  const hex = n.toString(16);
  return Buffer.from(hex.length % 2 ? `0${hex}` : hex, 'hex');
}

// base58btc(multihash(data, SHA-256))
const hash = (data) => base58(Buffer.concat([Buffer.from([0x12, 0x20]), sha256(data)]));

function exampleKey(name) {
  const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), sha256(SEED_PREFIX + name)]);
  const privateKey = createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
  const raw = createPublicKey(privateKey).export({ format: 'der', type: 'spki' }).subarray(-32);
  return { privateKey, multikey: `z${base58(Buffer.concat([Buffer.from([0xed, 0x01]), raw]))}` };
}

const without = (object, property) => {
  const { [property]: _, ...rest } = object;
  return rest;
};

// eddsa-jcs-2022: the hash of the proof options followed by the hash of the document.
const signingInput = (entry, proof) =>
  Buffer.concat([sha256(jcs(without(proof, 'proofValue'))), sha256(jcs(without(entry, 'proof')))]);

const multikeyOf = (proof) => {
  const [, key, fragment] = /^did:key:(z6Mk\w+)#(\w+)$/.exec(proof.verificationMethod) ?? [];
  return key && key === fragment ? key : fail(`Bad verificationMethod ${proof.verificationMethod}`);
};

// Replaces every occurrence of a string value inside a JSON object.
const replaceIn = (object, from, to) => JSON.parse(JSON.stringify(object).replaceAll(from, to));

const scidOf = (entry) => {
  const keys = entry.proof.map(multikeyOf).sort().join(' ');
  const input = replaceIn(without(entry, 'proof'), entry.parameters.scid, '{SCID}');
  return hash(jcs({ ...input, versionId: keys }));
};

function readExamples(text) {
  const start = text.indexOf('\n### Example Log\n');
  if (start < 0) fail('No "Example Log" section');
  const jsonBlocks = (t) => [...t.matchAll(/^ *```json\n([\s\S]*?)^ *```/gm)].map((m) => m[1]);
  const entries = jsonBlocks(text.slice(start)).map((block) => JSON.parse(block));
  for (const [i, entry] of entries.entries()) {
    if (entry.proof?.length !== 1 || entry.parameters.nextKeyHashes?.length !== 1) {
      fail(`Entry ${i + 1}: this script supports only one proof and one nextKeyHashes value per entry`);
    }
  }
  if (!entries.length) fail('No example log entries');
  // The worked examples of the SCID and entry hash inputs, each on one line.
  const inputs = jsonBlocks(text.slice(0, start)).filter((b) => b.startsWith('{"versionId"')).map((b) => JSON.parse(b));
  if (inputs.length !== 2) fail(`Expected 2 worked examples of hash inputs, found ${inputs.length}`);
  const secondKey = /signed by a second key, such as\s+`(z6Mk\w+)`/.exec(text)?.[1] ?? fail('No second key example');
  return { entries, inputs, secondKey };
}

function regenerate(text) {
  const { entries, secondKey } = readExamples(text);
  const keys = entries.map((_, i) => exampleKey(`${i + 1}`)).concat(exampleKey(`${entries.length + 1}`));
  const second = exampleKey('co-signer');
  if (keys[0].multikey > second.multikey) fail('The second signer has to sort after key 1');

  const changes = new Map([[secondKey, second.multikey]]); // old value -> new value
  let scid;
  let previous;
  for (const [i, old] of entries.entries()) {
    const { multikey, privateKey } = keys[i];
    const next = hash(keys[i + 1].multikey);
    changes.set(multikeyOf(old.proof[0]), multikey);
    changes.set(old.parameters.nextKeyHashes[0], next);

    let entry = { ...old, parameters: { ...old.parameters, nextKeyHashes: [next] } };
    const proof = { ...without(old.proof[0], 'proofValue'), verificationMethod: `did:key:${multikey}#${multikey}` };
    if (i === 0) {
      scid = scidOf({ ...entry, proof: [proof] });
      changes.set(old.parameters.scid, scid);
      previous = scid;
    }
    entry = replaceIn(without(entry, 'proof'), entries[0].parameters.scid, scid);
    entry.versionId = `${i + 1}-${hash(jcs({ ...entry, versionId: previous }))}`;
    changes.set(old.versionId, entry.versionId);
    changes.set(old.proof[0].proofValue, `z${base58(sign(null, signingInput(entry, proof), privateKey))}`);
    previous = entry.versionId;
  }
  // One pass, so that a new value is never itself replaced.
  return text.replace(new RegExp([...changes.keys()].join('|'), 'g'), (old) => changes.get(old));
}

// Verifies the examples as a Log Verifier would, without using the seeds.
function check(text) {
  const { entries, inputs, secondKey } = readExamples(text);
  const { scid } = entries[0].parameters;
  const expect = (ok, message) => ok || fail(`Example check failed: ${message}`);
  let previous = scid;
  let committed;
  expect(scidOf(entries[0]) === scid, 'SCID');
  for (const [i, entry] of entries.entries()) {
    const [proof] = entry.proof;
    const multikey = multikeyOf(proof);
    const body = without(entry, 'proof');
    expect(entry.versionId === `${i + 1}-${hash(jcs({ ...body, versionId: previous }))}`, `entry ${i + 1} versionId`);
    expect(i === 0 || committed.includes(hash(multikey)), `entry ${i + 1} signing key is not committed`);
    const x = unbase58(multikey.slice(1)).subarray(2).toString('base64url');
    const key = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x }, format: 'jwk' });
    expect(verify(null, signingInput(entry, proof), key, unbase58(proof.proofValue.slice(1))), `entry ${i + 1} proof`);
    previous = entry.versionId;
    committed = entry.parameters.nextKeyHashes;
  }

  // The worked examples are the inputs for the first entry of the log.
  const first = without(entries[0], 'proof');
  const key1 = multikeyOf(entries[0].proof[0]);
  expect(isDeepStrictEqual(inputs[0], { ...replaceIn(first, scid, '{SCID}'), versionId: key1 }), 'SCID input');
  expect(isDeepStrictEqual(inputs[1], { ...first, versionId: scid }), 'entry hash input');
  expect(text.includes(`Resulting [[ref: SCID]]: \`${scid}\``), 'resulting SCID');
  expect(text.includes(`Resulting \`versionId\`: \`${entries[0].versionId}\``), 'resulting versionId');
  expect(key1 < secondKey && text.includes(`"${key1} ${secondKey}"`), 'two-key signing key string');
  const [, k, h] = /hash of the \[\[ref: multikey\]\]\s+`(z6Mk\w+)`\s+is\s+`(Qm\w+)`/.exec(text) ?? [];
  expect(k && hash(k) === h, 'nextKeyHashes example');
  return entries.length;
}

const text = readFileSync(SPEC, 'utf8');
if (process.argv.includes('--check')) {
  console.log(`Examples verified: ${check(text)} log entries`);
} else {
  const updated = regenerate(text);
  const count = check(updated); // never write examples that do not verify
  if (updated !== text) writeFileSync(SPEC, updated);
  console.log(`${updated === text ? 'Examples already up to date' : 'Examples updated'}: ${count} log entries verified`);
}
