## Abstract

DID + Verifiable History (`did:vh`) is a DID method that gives a
Decentralized Identifier (DID) a cryptographically verifiable history without
tying it to any location. A `did:vh` DID is simply

```text
did:vh:<SCID>
```

where `<SCID>` is the [[ref: SCID]] of the DID's [[ref: DID Log]].

This document defines `did:vh` as an [[ref: extension]] of the Verifiable History
Log (VH Log) [[spec:vhlog]]. VH Log defines the log: its entries, the
[[ref: SCID]], the entry hash chain, key authorization, post-quantum proofs,
[[ref: witnesses]], [[ref: watchers]], the heartbeat, deactivation and how a log
is verified. This document defines only what makes the log a DID method: the
DID syntax, the [[ref: DIDDoc]] as the versioned object, the DID Resolution
interface through which a client passes the [[ref: DID Log]] to a
[[ref: DID resolver]], DID URLs, and how a client sources the log, since the DID
says nothing about where it is kept.

It is an example, showing how small a DID method can be when it builds on VH Log.
The [standalone `did:vh` specification](https://identity.foundation/didvh/)
defines the same method in full, without reference to VH Log. A `did:vh` DID,
its [[ref: DID Log]] and the result of resolving it are the same under both
documents.

::: note
This example tracks the draft `did:vh` v1.0, which includes the post-quantum
proofs, the `heartbeat` [[ref: parameter]] and the optional `state` of VH Log.
:::
