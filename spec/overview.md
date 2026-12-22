## Overview

*This section is non-normative.*

Many digital systems need to track the history of a versioned object — a configuration, an
identity document, a credential, a policy — in a way that allows any party to verify that the
history has not been tampered with. Existing approaches tend to rely on either a trusted central
authority, which is a single point of failure and requires ongoing trust in that authority, or a
distributed ledger, which introduces significant infrastructure complexity and cost.

VH Log takes a different approach: the history is an append-only chain of signed entries in a file. A
[[ref: Log Verifier]] does not need to trust the party serving the file, only the cryptographic proofs
within it.

The following is a summary of how VH Log works:

1. A [[ref: Log Controller]] creates a [[ref: log]] by producing the first [[ref: log entry]], which
   establishes the initial [[ref: state]] object. The [[ref: SCID]] of the log is a hash of this first
   entry and of the public keys that sign it, and is part of the log's identifier.

2. The [[ref: log]] is a [[ref: JSON Lines]] file containing one [[ref: log entry]] per line. Each
   entry is a JSON object with the following properties:
   - `versionId` — the entry's version number and a hash of the entry. The input to the hash includes
     the previous entry's `versionId`, chaining the entries together.
   - `versionTime` — the time of the entry, as asserted by the [[ref: Log Controller]].
   - `parameters` — settings that control how this and later entries are processed, such as the hashes
     of the keys that can sign later entries.
   - `state` — the new [[ref: state]] object. An entry that does not change the [[ref: state]] object can
     leave it out.
   - `proof` — one or more [[ref: Data Integrity]] proofs, each signed by an authorized key.

3. To update the log, the [[ref: Log Controller]] appends a new [[ref: log entry]] and publishes the
   updated file. The entry is signed by a key whose hash an earlier entry committed to. The entry can set
   a new list of key hashes, which retires the keys that have signed so far. If [[ref: witnesses]] are
   being used, a [[ref: threshold]] of them approve the entry before it is published.

4. A [[ref: Log Verifier]] gets the log file and verifies every entry in order: the chain of hashes, the
   keys, the proofs, and any witness proofs. The result is the [[ref: state]] object at the latest
   version, or at a requested version.

5. Because each entry is bound to all prior entries by the hash chain, and the log's identifier is bound
   to the first entry by the [[ref: SCID]], the log can be verified in the same way whether it came from
   the original publisher, a [[ref: watcher]], a cache, or any other source. If a [[ref: Log Verifier]]
   has more than one copy, it can check that they are copies of the same log.

A complete example is given in [Example Log](#example-log).

### VH Log and Its Extensions

VH Log defines the structure of the log, how it is protected, and how it is verified. An
[[ref: extension]] defines what the log is for: the type of the [[ref: state]] object, the identifier that
contains the [[ref: SCID]], and where the log is found. An [[ref: extension]] can add [[ref: parameters]]
and rules, but cannot change or relax those of VH Log, so the same software can verify the core of any VH
Log that uses algorithms it supports. An [[ref: extension]] can also permit additional cryptographic
algorithms, so that it can adopt a new one without waiting for a new version of VH Log. If each entry
records an event rather than the current form of an object, an [[ref: extension]] can define a result that
combines them (see [Combined Results](#combined-results)). The division is defined in [VH Log Extensions](#vh-log-extensions).

The `did:vh` and `did:webvh` DID methods show how the division works. They are not yet defined as
[[ref: extensions]] of VH Log, but could be as follows. The [didvh example
extension](../examples/didvh/) defines `did:vh` this way in full.

| | `did:vh` | `did:webvh` |
| --- | --- | --- |
| [[ref: State]] object | W3C DID Document | W3C DID Document |
| Log identifier | `did:vh:<SCID>` | `did:webvh:<SCID>:<domain and path>` |
| Finding the log | Given to the DID resolver by its client, directly or by reference | From a web location derived from the DID |
| File names | `did.jsonl`, `did-witness.json` | `did.jsonl`, `did-witness.json` |
| Specification version parameter | `method` | `method` |
| Additional [[ref: parameters]] | None | `portable` |
| Checks on the [[ref: state]] object | Its `id` is the DID | Its `id` is the DID, which can change if the DID is portable |
| Read interface | DID Resolution | DID Resolution |
| Other features | Resolving DID URLs | Resolving DID URLs, including `/whois`; parallel `did:web` DIDs |
