## Definitions

[[def: base58btc]]

~ Applies [[spec:draft-msporny-base58-03]] to convert data to a `base58` encoding. Used in VH Log
for encoding hashes, without a [[ref: multibase]] prefix, so a SHA-256 [[ref: multihash]] begins
`Qm`. Also used, with the `z` [[ref: multibase]] prefix, in the [[ref: multikey]] of an Ed25519 key.

[[def: Data Integrity]]

~ [W3C Data Integrity](https://www.w3.org/TR/vc-data-integrity/) is a specification of mechanisms for
ensuring the authenticity and integrity of structured digital documents using cryptography, such as
digital signatures and other digital mathematical proofs.

[[def: did:key]]

~ `did:key`, as described in the [W3C specification](https://w3c-ccg.github.io/did-key-spec/), is a way to
express a public key as a Decentralized Identifier (DID) that contains the key itself. VH Log uses it only
as the format of the `verificationMethod` that identifies the key that signed a proof. See [Proof
Verification Methods](#proof-verification-methods).

[[def: Entry Hash, entry hashes]]

~ A hash generated using a formally defined process over the content of a [[ref: log entry]], excluding its
[[ref: Data Integrity]] proofs. The input includes the `versionId` of the previous entry, so all entries are
chained together. The entry hash is part of the [[ref: versionId]] of the entry.

[[def: extension, extensions]]

~ A specification that builds on VH Log by defining the type of the [[ref: state]] object, the log identifier,
how a log is found, and any additional [[ref: parameters]], constraints or features. An extension cannot
redefine or contradict the [[ref: parameters]] and processing rules of VH Log. See [VH Log
Extensions](#vh-log-extensions).

[[def: heartbeat, heartbeats, heartbeat deadline, heartbeat deadlines]]

~ An optional commitment by a [[ref: Log Controller]] to publish a valid new [[ref: log entry]] at least once in
every period set by the `heartbeat` [[ref: parameter]], measured by the entries' `versionTime` values. The
*heartbeat deadline* of an entry is its `versionTime` plus that period. If no valid new entry with a
`versionTime` before the deadline is published, the log is deactivated. See [Heartbeat](#heartbeat).

[[def: JSON Canonicalization Scheme]]

~ [[spec:rfc8785]] defines a method for canonicalizing a JSON structure such that it is suitable for verifiable
hashing or signing.

[[def: JSON Lines, JSON Line]]

~ A text format with one JSON value on each line, separated by line feed characters, as described at
[jsonlines.org](https://jsonlines.org/). JSON Lines is the format of a VH Log file. As JSON Lines has no formal
standard, this specification states how the format is used for a log file, in [Log File Format](#log-file-format).

[[def: Log, logs]]

~ An append-only [[ref: JSON Lines]] file containing one [[ref: log entry]] per line, recording the full history
of a versioned [[ref: state]] object. A log is identified by the [[ref: SCID]] derived from its first entry.

[[def: Log Controller, Log Controllers]]

~ The entity that controls (creates, updates, and deactivates) a given [[ref: log]]. It holds the private keys
that sign the first [[ref: log entry]], and those of the keys committed to in `nextKeyHashes`.

[[def: Log Entry, Log Entries, Entry, Entries]]

~ A JSON object in a [[ref: log]] that creates one [[ref: version]] of the log. Each entry contains a `versionId`,
`versionTime`, `parameters` and `proof`, and a `state` unless the [[ref: state]] object is unchanged.

[[def: Log Verifier, Log Verifiers]]

~ Software that reads a [[ref: log]], verifying it according to this specification and an [[ref: extension]], and
returns the current or a historical [[ref: state]] object. If the [[ref: extension]] is a DID method, its DID resolver
acts as the Log Verifier. [[ref: Witnesses]] and [[ref: watchers]] also act as Log Verifiers when they verify a log.

[[def: ML-DSA]]

~ The Module-Lattice-Based Digital Signature Algorithm, standardized by NIST in [[spec:fips-204]], designed to
resist attacks by quantum computers. It has three parameter sets, ML-DSA-44, ML-DSA-65 and ML-DSA-87, in
increasing order of security strength and of key and signature size. VH Log uses ML-DSA keys with the
cryptosuites defined in [[spec:di-quantum-resistant]].

[[def: multibase]]

~ A specification for encoding binary data as a string using a prefix that indicates the encoding.

[[def: multihash]]

~ Per the [[spec:multiformats]], multihash is a specification for differentiating instances of hashes. Software creating a
hash prefixes data to the hash indicating the algorithm used and the length of the hash, so that software receiving the hash
knows how to verify it. Only the hash algorithms permitted by the active [[ref: specVersion]] can be used in a [[ref: log]].

[[def: multikey, multikeys]]

~ A public key and its key type encoded as a single [[ref: multibase]] string. The encoding for each key type is
defined in [Proof Verification Methods](#proof-verification-methods).

[[def: parameters, parameter]]

~ A defined set of settings in each [[ref: log entry]] that control how the [[ref: Log Controller]] generated the entry
and how a [[ref: Log Verifier]] processes the [[ref: log]]. A parameter keeps its value until a later entry changes it.
See [VH Log Parameters](#vh-log-parameters).

[[def: Key Pre-Rotation, Pre-Rotation]]

~ A technique for a controller of a cryptographic key to commit to the public key it will rotate to next, without
exposing that public key. It prevents an attacker that gains knowledge of the current private key from rotating to
a new key known only to the attacker. In VH Log, the `nextKeyHashes` [[ref: parameter]] commits to the hashes of the
keys that can sign later entries.

[[def: self-certifying identifier, self-certifying identifiers, SCID, SCIDs]]

~ An identifier derived from the initial content of a [[ref: log]] such that an attacker could not create a different log
with the same identifier. The input for a VH Log SCID is the first [[ref: log entry]] with the placeholder `{SCID}`
wherever the SCID is to be placed, and the public keys that sign the entry as its `versionId`.

[[def: specVersion]]

~ The *specification version parameter* of VH Log: the [[ref: parameter]] that states which version of the specification is
in use, and so which cryptographic algorithms are permitted. An [[ref: extension]] may designate its own parameter in its
place, such as the `method` parameter of `did:vh`. Where this specification refers to `specVersion`, it means the designated
parameter if there is one. See [The Specification Version Parameter](#the-specification-version-parameter).

[[def: state]]

~ The versioned object whose history is recorded in a [[ref: log]], or, in some logs, one of a series of events (see
[Combined Results](#combined-results)). In VH Log, it is an arbitrary JSON object. Its type and schema are defined by the
[[ref: extension]].

[[def: threshold, witness threshold]]

~ The number of [[ref: witnesses]] that have to provide valid [[ref: Data Integrity]] proofs for a [[ref: log entry]] before
it is approved and can be published. See [Witness Threshold Algorithm](#witness-threshold-algorithm).

[[def: used key, used keys]]

~ A key that has signed a proof on a [[ref: log entry]] of the [[ref: log]]. The hash of a used key cannot appear in any
`nextKeyHashes` set afterwards, so a used key can sign further entries only while the `nextKeyHashes` that authorized it
remains in effect. See [Authorized Keys](#authorized-keys).

[[def: version, versions]]

~ The [[ref: log]] as of a given [[ref: log entry]]. Each entry creates a new version, numbered from 1, whether or not it
changes the [[ref: state]] object. The [[ref: state]] object of a version is the one in effect at that entry. The version of
the specification that a log follows is always called the *specification version*; see [[ref: specVersion]].

[[def: versionId]]

~ The identifier of a [[ref: log entry]], consisting of the number of the [[ref: version]] the entry creates (a positive
integer starting at `1`), a literal dash `-`, and the [[ref: entry hash]].

[[def: watcher, watchers]]

~ Entities that retrieve, verify, archive and re-serve [[ref: logs]], indexed by [[ref: SCID]], on behalf of their clients.
Watchers verify that a [[ref: Log Controller]] is consistently following the prescribed update process, including detecting
conflicting copies of a log. Any party can run a watcher, and it need not be listed in the log.

[[def: witness, witnesses, witnessed]]

~ Participants in the process of approving a new [[ref: log entry]] before it is published. A witness receives a log entry
ready for publication, verifies it according to this specification, and approves it according to the governance of the
ecosystem. If the results are positive, the witness returns a [[ref: Data Integrity]] proof attesting to that. Witnesses are
identified by the hashes of their public keys.

[[def: witness proofs file]]

~ The file, separate from the [[ref: log]] file, that contains the proofs from [[ref: witnesses]]. See [The Witness Proofs
File](#the-witness-proofs-file).
