## VH Log Version Changelog

The following lists the substantive changes in each version of the specification.

- Version 0.1 (Editors Draft)
  - Initial draft. Generalises the log mechanism of the [did:webvh v1.0
    specification](https://identity.foundation/didwebvh/v1.0/) as follows:
    - `state` is an arbitrary JSON object rather than a DID Document.
    - [VH Log Extensions](#vh-log-extensions) defines what is left to a specification that builds on VH Log, and
      the limits on it. DID-specific features, such as the DID-to-HTTPS transformation, portability, DID URL
      resolution, `/whois`, and parallel `did:web` publishing, are left to [[ref: extensions]].
    - The `method` parameter is generalised as the specification version parameter, `specVersion`. An
      [[ref: extension]] can designate its own, and can then permit additional cryptographic algorithms.
    - An [[ref: extension]] can define a [combined result](#combined-results), built from the `state` objects of
      several entries, for logs that record a series of events.
    - The software that reads and verifies a log is the [[ref: Log Verifier]], not a resolver, and the operation is
      [Read and Verify](#read-and-verify). Resolving an identifier, such as a DID, is left to [[ref: extensions]].
  - Incorporates the changes to the log mechanism being made in `did:webvh` v2.0 and `did:vh`:
    - Removes `updateKeys`. The keys that sign the first entry are bound into the [[ref: SCID]], and every later
      entry is signed by keys whose hashes are in `nextKeyHashes`, which is required in the first entry and
      carries forward. Once a key has signed, its hash cannot be listed again. Setting `nextKeyHashes` to `[]`
      stops further updates.
    - Permits more than one proof on an entry, and adds the post-quantum [[ref: ML-DSA]] cryptosuites, with a rule
      that once an entry has a post-quantum proof, every later entry has one.
    - Defines one encoding and one `did:key` `verificationMethod` for each key type.
    - Identifies [[ref: witnesses]] by the hashes of their public keys.
    - Makes `state` optional after the first entry.
    - Adds the `heartbeat` [[ref: parameter]].
    - Defines the result of processing a log in which an entry fails verification or uses an unsupported specification
      version, how to compare copies of a log (each copy is either identical to the verified reference copy in the
      entries they share, or verified in full), the read options for doing so, and the resulting warnings and error
      conditions.
    - Requires every [[ref: Log Verifier]] to accept a log file of up to 20 MiB and a witness proofs file of up to 1 MiB,
      in place of a recommended 5 MiB cap, to allow for post-quantum proofs. [[ref: Log Controllers]] are to keep within
      these sizes, and to serve the files with HTTP compression.
        - States how the [[ref: JSON Lines]] format of the log file is written and read, in [Log File
      Format](#log-file-format), as JSON Lines has no formal standard. The format itself is unchanged.
    - Requires `versionTime` values in whole seconds, makes a deactivating entry the last entry of the log, requires
      [[ref: Log Controllers]] to publish only logs that extend the log they previously published, and requires
      [[ref: witnesses]] to approve at most one entry with the same predecessor.
  - Adds three [example extensions](#example-extensions): `did:vh`, whois-vh and doc-vh.
