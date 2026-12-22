## Abstract

The **Verifiable History Log (VH Log)** specification defines a general-purpose,
append-only log that records the history of a versioned object. Each entry in the log
creates a new version, which can change a JSON [[ref: state]] object, how the log is
managed, or both, and includes the cryptographic proofs that authenticate it. The chain of
entries forms a tamper-evident history that any party can verify, wherever they got the
log.

VH Log provides the following features:

- A [[ref: self-certifying identifier]] (SCID) derived from the first entry and included
  in the log's identifier, so that a [[ref: Log Verifier]] can confirm that a log is the
  authentic log for that identifier.
- A chain of entries, in which the identifier of each entry is a hash of its content
  and of the previous entry's identifier.
- Updates signed by keys the log has committed to in advance. The log lists only the
  hashes of the keys that can sign later entries, and setting a new list permanently
  retires the keys that have signed.
- Cryptographic agility, so that a log can move quickly to new algorithms as they are
  needed. Keys, hashes and signatures use formats that identify their algorithms
  ([[ref: multikey]], [[ref: multihash]] and [[ref: Data Integrity]] cryptosuites), and a
  specification version parameter in the log sets which algorithms are permitted. An
  existing log adopts a new version of the specification by adding an entry.
- Support for post-quantum signatures from the first version of the specification, alone
  or alongside Ed25519 signatures. The parameters identify keys only by their hashes,
  so a large post-quantum key is published in full only in the proofs it signs.
- An optional [[ref: witness]] mechanism, in which a threshold of external parties
  approve each entry before it is published.
- An optional [[ref: watcher]] mechanism, in which parties archive and re-serve copies of
  the log, improving resilience and enabling detection of conflicting logs.
- An optional heartbeat, with which a log is deactivated if it is not updated in time.
- A read process that verifies the full log and returns the [[ref: state]] object at the
  latest version, or at a selected earlier version.

VH Log does not define what the [[ref: state]] object is, or where a log is kept. Those are
defined by an [[ref: extension]]: a specification that builds on VH Log for a particular kind
of object. This makes VH Log a reusable building block for any system that needs a verifiable
history of a versioned object.

VH Log generalises the log mechanism of the [did:webvh DID
Method](https://identity.foundation/didwebvh/), in which the [[ref: state]] object is a W3C DID
Document. It incorporates the changes to that mechanism being made in did:webvh v2.0 and in the
[did:vh DID Method](https://identity.foundation/didvh/).
