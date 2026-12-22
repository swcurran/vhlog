## Definitions

Terms defined in VH Log [[spec:vhlog]] that are not listed here, such as
[[ref: SCID]], [[ref: witness]] and [[ref: watcher]], have the meaning given there.

[[def: DID Controller, DID Controllers]]

~ The entity that controls (creates, updates and deactivates) a `did:vh` DID. It is
the [Log Controller](../../next/#term:log-controller) of the DID's
[[ref: DID Log]].

[[def: DID Log, DID Logs]]

~ The VH Log [log](../../next/#term:log) whose [[ref: state]] objects are the
versions of a DID's [[ref: DIDDoc]].

[[def: DID Log source, DID Log sources]]

~ A place from which a client can source a [[ref: DID Log]]: the log itself, or a
reference to where it is stored. See [Sourcing the DID Log](#sourcing-the-did-log).

[[def: DID resolver, DID resolvers]]

~ Software that implements the DID Resolution `resolve` function
[[spec:DID-RESOLUTION]] for `did:vh` DIDs. It is the [Log
Verifier](../../next/#term:log-verifier) of the [[ref: DID Log]].

[[def: DIDDoc, DIDDocs]]

~ A DID Document as defined in [[spec:DID-CORE]]. In `did:vh`, the
[[ref: state]] object of each version of the [[ref: DID Log]].

[[def: extension, extensions]]

~ A specification that builds on VH Log, as defined in [VH Log
Extensions](../../next/#vh-log-extensions). This document is one.

[[def: SCID, SCIDs]]

~ The self-certifying identifier of a [[ref: DID Log]], as defined in VH Log
[[spec:vhlog]]. The method-specific identifier of a `did:vh` DID.

[[def: state]]

~ The versioned object of a VH Log log. In `did:vh`, the [[ref: DIDDoc]].

[[def: watcher, watchers]]

~ As defined in VH Log [[spec:vhlog]]: a service that retrieves, verifies, archives
and re-serves logs, indexed by [[ref: SCID]]. For `did:vh`, also a primary
[[ref: DID Log source]].

[[def: witness, witnesses]]

~ As defined in VH Log [[spec:vhlog]]: a party that approves each entry of a log
before it is published.

[[def: entry hash, entry hashes]]

~ The hash of a [[ref: log entry]], as defined in VH Log [[spec:vhlog]]. It covers
the `versionId` of the previous entry, chaining the entries together.

[[def: JSON Lines]]

~ The format of a VH Log log file, with one JSON object on each line, as defined in
[Log File Format](../../next/#log-file-format).

[[def: log entry, log entries]]

~ One version of a [[ref: DID Log]]: a line of the log file, as defined in [The VH
Log File](../../next/#the-vh-log-file).

[[def: parameters, parameter]]

~ The `parameters` object of a [[ref: log entry]], as defined in [VH Log
Parameters](../../next/#vh-log-parameters).

[[def: Data Integrity]]

~ [W3C Data Integrity](https://www.w3.org/TR/vc-data-integrity/), the proof format
of VH Log.
