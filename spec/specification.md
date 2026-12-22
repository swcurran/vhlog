## VH Log Specification

### Conformance

As well as sections marked as non-normative, all examples and notes in this
specification are non-normative. Everything else in this specification is
normative.

The key words **MAY**, **MUST**, **MUST NOT**, **NOT REQUIRED**,
**RECOMMENDED**, **REQUIRED**, **SHOULD**, and **SHOULD NOT** in this
specification are to be interpreted as described in BCP 14 [[spec:RFC2119]]
[[spec:RFC8174]] when, and only when, they appear in all capitals, as shown
here.

### VH Log Extensions

VH Log is a base specification. It defines how a [[ref: log]] is built and
verified, but not what the log records or where it is kept. An
[[ref: extension]] is a specification that builds on VH Log for a particular
kind of [[ref: state]] object, such as a W3C DID Document. A [[ref: log]] is
always created and read according to VH Log together with one
[[ref: extension]].

#### What an Extension Defines

An [[ref: extension]] **MUST** define:

1. **The [[ref: state]] object** — its type and schema, and any checks on it
   beyond those of VH Log, such as a property that has to contain the log
   identifier.
2. **The log identifier** — its format, which **MUST** include the
   [[ref: SCID]] of the [[ref: log]].
3. **Obtaining the log** — how a [[ref: Log Verifier]] gets the log file and the
   [[ref: witness proofs file]]: for example, from a location derived from the
   log identifier, from a location given by the client, or directly from the
   client.
4. **The specification version parameter** — whether it uses
   [[ref: specVersion]] or a parameter of its own, as defined in [The
   Specification Version Parameter](#the-specification-version-parameter).
5. **The read interface** — how a client gives the [read
   options](#read-options), and how the [read result](#read-result) and the
   [error conditions](#error-conditions) are represented.
6. **The result for a deactivated log** — whether a [[ref: Log Verifier]]
   returns the last [[ref: state]] object of a deactivated [[ref: log]] when no
   earlier version is requested.

An [[ref: extension]] **MAY** define:

- names for the log file and the [[ref: witness proofs file]] other than the
  defaults;
- additional [[ref: parameters]], as defined in [Extension-defined
  Parameters](#extension-defined-parameters);
- other resources associated with a [[ref: log]] (*log resources*), and how
  they are referenced;
- additional read options, result items and warning codes;
- a result that combines the [[ref: state]] objects of several entries, as defined
  in [Combined Results](#combined-results);
- larger size limits, as defined in [The VH Log File](#the-vh-log-file);
- additional cryptosuites and hash algorithms, as defined in [Extension-defined
  Algorithms](#extension-defined-algorithms);
- its own terms for those of VH Log, such as "DID Controller" for
  [[ref: Log Controller]]. It **MUST** then state which VH Log term each one
  corresponds to;
- tighter rules than those of VH Log, such as requiring [[ref: witnesses]] or
  a `heartbeat`, requiring `state` in every entry, or limiting the permitted
  cryptosuites.

#### Limits on Extensions

An [[ref: extension]] **MUST NOT** redefine or contradict the
[[ref: parameters]] and processing rules defined in this specification. It can
add to the rules and tighten them, but it cannot relax them. As a result, every
[[ref: log]] that is valid under an [[ref: extension]] also passes the
verification defined in this specification, once the additional
[[ref: parameters]] and any [designated specification version
parameter](#the-specification-version-parameter) are taken into account. If the
[[ref: extension]] permits additional algorithms, only a [[ref: Log Verifier]]
that supports them can complete that verification.

The following table summarizes the division between VH Log and its
[[ref: extensions]].

| Feature | VH Log | Extension |
| ------- | ------ | --------- |
| Log entry structure, entry hash chain and [[ref: SCID]] | Defines | — |
| Versioned object (`state`) | A JSON object; when it can be omitted | Type, schema and checks |
| What a read returns | The [[ref: state]] object of the selected version | Can define a combined result |
| Log identifier | Has to include the [[ref: SCID]] | Format |
| Keys authorized to sign entries | Defines | Can limit key types, or add those of added cryptosuites |
| Cryptosuites and hash algorithms | Defines, for each VH Log specification version | Can permit fewer, or add others under its own specification version parameter |
| [[ref: Parameters]] | Core parameters | Additional parameters |
| Specification version parameter | `specVersion` | Can designate its own |
| [[ref: Witnesses]] and the witness proofs file | Defines | Can require use; file name |
| [[ref: Watchers]] and their HTTP API | Defines | Can require use |
| Heartbeat and deactivation | Defines | Can require a heartbeat; result returned |
| Verification and comparing copies of a log | Defines | Checks on `state` |
| Where the log is kept and how it is found | Rules for HTTP publishing and retrieval | Locations and file names |
| Size limits | Sizes every [[ref: Log Verifier]] accepts | Can raise them |
| Read options, results and errors | Meaning | Representation |
| Terms | Defines, such as [[ref: Log Controller]], [[ref: Log Verifier]] and "read" | Can use its own, such as "DID Controller", "DID resolver" and "resolve" |

#### Example Extensions

*This section is non-normative.*

The following example [[ref: extensions]] are published with this specification. They are
examples, not normative specifications, and show different ways of defining what an
[[ref: extension]] defines:

| | [didvh](../examples/didvh/) | [whois-vh](../examples/whois-vh/) | [doc-vh](../examples/doc-vh/) |
| --- | --- | --- | --- |
| [[ref: State]] object | DID Document | Verifiable Presentation about a DID | Record of one version of a document |
| Log identifier | `did:vh:<SCID>` | `whois-vh:<SCID>` | `doc-vh:<SCID>` |
| Obtaining the log | Given by the client, directly or by reference | Named by a service in a DID Document | Named in the document, or given by the client |
| Specification version parameter | `method` | `specVersion` | `specVersion` |
| What a read returns | The DID Document of the selected version | The presentation of the selected version | A combined result: the register of all versions |
| Deactivated log | Nothing returned | Nothing returned | The register is returned |
| Read interface | DID Resolution | A read of a DID, and the `/whois` DID URL path | A read of the log identifier |
| Own terms | "DID Controller", "DID resolver", "resolve" | None | "publisher" |

#### Combined Results

By default, the result of reading a log is the [[ref: state]] object of one
version, usually the latest. This suits a log that records the history of an
object. A log can also record a series of events, where each entry's
[[ref: state]] object is an event and the result of interest is built from all of
them. For such logs, an [[ref: extension]] **MAY** define a *combined result*, as
follows:

- The [[ref: extension]] **MUST** define the form of the combined result, and how it
  is built from the `state`, `versionId` and `versionTime` of the valid entries, in
  order, from the first entry to that of the selected version. It **MUST NOT**
  depend on anything else, so that every [[ref: Log Verifier]] builds the same
  result from the same entries.
- An entry that has no `state` contributes nothing to the combined result. An entry
  that has a `state` always contributes, even if its `state` is the same as that of
  an earlier entry.
- Wherever this specification says that a [[ref: Log Verifier]] returns the
  [[ref: state]] object of a version, the [[ref: Log Verifier]] returns the combined
  result for that version instead. Everything else in this specification applies
  without change.

::: example

**A signature register.** An imaginary [[ref: extension]] records the hashes of the
signatures made with a document-signing key. The first entry names the key, later
entries list the signatures made with it, and a final event retires the key. The
keys that sign the log entries are separate from the key being recorded. The entries
of one such log, with hashes and keys shortened, have the following `state` objects:

| Version | `versionTime` | `state` |
| ------- | ------------- | ------- |
| 1 | `2026-12-01T09:00:00Z` | `{"event": "keyAdded", "key": "z6MkDoc..."}` |
| 2 | `2026-12-08T09:00:00Z` | `{"event": "signed", "signatures": ["QmAaa...", "QmBbb..."]}` |
| 3 | `2026-12-15T09:00:00Z` | None: the entry changes only [[ref: parameters]] |
| 4 | `2026-12-22T09:00:00Z` | `{"event": "signed", "signatures": ["QmCcc..."]}` |
| 5 | `2026-12-29T09:00:00Z` | `{"event": "keyRetired"}` |

The [[ref: state]] object of version 5 says only that the key is retired. The
combined result that the [[ref: extension]] defines for version 5 is the whole
register:

```json
{
  "key": "z6MkDoc...",
  "retired": "2026-12-29T09:00:00Z",
  "signatures": [
    {"hash": "QmAaa...", "recorded": "2026-12-08T09:00:00Z"},
    {"hash": "QmBbb...", "recorded": "2026-12-08T09:00:00Z"},
    {"hash": "QmCcc...", "recorded": "2026-12-22T09:00:00Z"}
  ]
}
```

A party that receives a signed document hashes its signature and looks for the hash
in the register. If the document-signing key is later stolen, the thief can sign more
documents, but cannot add those signatures to the register, so they can be told apart
from the genuine ones. Contrast this with the policy in [Example Log](#example-log),
where the latest [[ref: state]] object is all that a reader needs.

:::

::: note
A [[ref: Log Verifier]] verifies every entry of a log each time it processes the log
in full, and each entry carries its own proofs. A log of events therefore works best
when events are occasional, or when several are recorded in one entry, as in the
example.
:::

### The VH Log File

The [[ref: log]] contains a list of [[ref: log entries]], one for each
[[ref: version]] of the log. A new [[ref: log entry]] is added each time there
is a change to the [[ref: state]] object, to the [[ref: parameters]] that
control the generation and verification of the log, or to both.

Each entry is a JSON object consisting of the following properties.

`{ "versionId": "", "versionTime": "", "parameters": {}, "state": {}, "proof": [] }`

1. The value of `versionId` **MUST** be a string consisting of the version
   number (starting at `1` and incrementing by one per version), a literal
   dash `-`, and the [[ref: entry hash]], a hash calculated across the
   [[ref: log entry]] content. The input to the hash is chosen so as to link
   each entry to its predecessor in a ledger-like chain, as specified in
   [Entry Hash Generation and
   Verification](#entry-hash-generation-and-verification).
2. The value of `versionTime` **MUST** be a timestamp in UTC of the entry in
   [[spec:ISO8601]] format, as asserted by the [[ref: Log Controller]]. The
   timestamp **MUST** be the time the entry will be retrieved by a
   [[ref: witness]] or [[ref: Log Verifier]], or before. The timestamp **MUST**
   be expressed in whole seconds, with no fractional seconds (for example,
   `2026-12-01T09:00:00Z`). Because each entry's `versionTime` is later than the
   previous entry's, consecutive entries are at least one second apart.
3. The JSON object `parameters` contains the configuration set by the
   [[ref: Log Controller]] to be used in the processing of current and future
   [[ref: log entries]]. Permitted `parameters` are defined in [VH Log
   Parameters](#vh-log-parameters).
4. The JSON object `state` contains the [[ref: state]] object for this version
   of the log. Its type and schema are defined by the [[ref: extension]].
   `state` is required in the first [[ref: log entry]] and optional in later
   entries. When a later entry does not include `state`, the currently active
   [[ref: state]] object remains in effect for that version. The *currently
   active [[ref: state]] object* is the `state` of the most recent entry that
   includes one. To leave the
   [[ref: state]] object unchanged, the property **MUST** be absent or
   repeat the active [[ref: state]] object. An empty object (`{}`) does not
   mean "unchanged": it is a new, empty [[ref: state]] object, if the
   [[ref: extension]] permits one. A `state` that is not a JSON object, such
   as `null`, **MUST** cause the entry to fail verification.
   - If the [[ref: extension]] defines a [combined result](#combined-results), a
     repeated [[ref: state]] object counts again, so an entry that adds nothing to
     the result has to leave out `state`.
5. The JSON array `proof` contains one or more [[ref: Data Integrity]] proofs
   created for the entry, each signed by a key authorized to sign the entry,
   as defined in [Authorized Keys](#authorized-keys). The value of `proof`
   **MUST** be an array, even when the entry has only one proof.
   [Data Integrity](https://www.w3.org/TR/vc-data-integrity/#proofs) permits
   either a single proof object or a set of proofs; requiring the array form
   means every entry is processed the same way. A proof created by a
   [[ref: Data Integrity]] library that returns a single object is placed in
   an array of one.

::: issue Minimum time between entries

Requiring whole-second `versionTime` values limits a log to at most one entry
per second. Some [[ref: extensions]] may need entries more often than that, and
others may want a longer minimum interval. Should the minimum interval between
entries, and therefore the `versionTime` precision, be defined by the
[[ref: extension]], with one second as the default?

:::

The log file is a [[ref: JSON Lines]] file, with one [[ref: log entry]] on each
line. Each entry is added to it as defined in [Log File Format](#log-file-format).


The default name of the log file is `vh-log.jsonl`, and its media type
**SHOULD** be `text/jsonl`. The default name of the [[ref: witness proofs file]]
is `vh-log-witness.json`. The location of a log file is used only to find the
log. It plays no part in verifying control of the log, which depends only on the
[[ref: SCID]], the hash chain and the proofs. An [[ref: extension]]
**SHOULD** document any assumptions it makes about log location that could
affect the uniqueness or verifiability of a log.

Whenever the files are transferred over HTTP, they **MUST** be published and
retrieved as described in [HTTPS Binding](#https-binding).

**Size limits.** A log file can grow large, especially when it has post-quantum
proofs. So that a log that one [[ref: Log Verifier]] accepts is not refused by
another because of its size:

- A [[ref: Log Verifier]] **MUST** accept a log file of up to 20 MiB, and a
  [[ref: witness proofs file]] of up to 1 MiB, however it gets them. It **MAY**
  accept larger files. Sizes are those of the files as published, before any
  compression for transfer is applied.
- A [[ref: Log Verifier]] that refuses a file because it is larger than it
  accepts **MUST** fail the read with the `featureNotSupported` error.
- A [[ref: Log Controller]] **SHOULD NOT** publish a log file larger than 20 MiB,
  or a [[ref: witness proofs file]] larger than 1 MiB.
- An [[ref: extension]] **MAY** raise these limits, for both
  [[ref: Log Verifiers]] and [[ref: Log Controllers]], but **MUST NOT** lower the
  sizes that a [[ref: Log Verifier]] has to accept.

::: note
**Keeping a log small.** An entry with an [[ref: ML-DSA]] proof is typically 5 to
8 KB without `state`, so a log has room for some thousands of entries. A
[[ref: Log Controller]] can keep its log well within the limits by leaving out
`state` when the [[ref: state]] object has not changed, and, for a log with a
`heartbeat`, by choosing a
period that suits how long the log is expected to be used. The
[[ref: witness proofs file]] stays small if older proofs are removed, as
described in [The Witness Proofs File](#the-witness-proofs-file).
An ML-DSA witness proof is about 5 to 7 KB, so 1 MiB holds roughly 145 to 200 of
them. The last proof of each former [[ref: witness]] has to be kept, because it
covers the entries from when that witness was active, so a log that replaces its
witnesses often can approach the limit even when older proofs are removed.
:::

::: example

**Examples of log entries that fail verification.** Illustrative and
non-exhaustive; the normative verification criteria are defined in [Processing
the Log](#processing-the-log).

1. **Duplicate witness IDs.** `{"threshold": 1, "witnesses": [{"id": "QmX"},
   {"id": "QmX"}]}` — the same witness key hash appears more than once; each
   witness has to be unique.

2. **Signing key not authorized.** The active `nextKeyHashes` for entry N is
   `["H1","H2"]`, and entry N is signed by key K3, whose hash is not `H1` or
   `H2`. Entry N fails verification, even if K3 signed, or was committed in, an
   earlier entry.

3. **Wrong cryptosuite on a log entry proof.**
   `{"type":"DataIntegrityProof","cryptosuite":"ecdsa-jcs-2019","proofPurpose":"assertionMethod"}`
   — fails verification even if the signature is valid, because the active [[ref: specVersion]],
   `vh-log:1.0`, does not permit that cryptosuite. A proof that uses `eddsa-jcs-2022` with an
   ML-DSA key, or `mldsa44-jcs-2024` with an Ed25519 key, also fails.

4. **Post-quantum proof dropped.** Entry N has two proofs, one using
   `eddsa-jcs-2022` and one using `mldsa65-jcs-2024`. Entry N+1 has only an
   `eddsa-jcs-2022` proof, signed by an authorized key. Entry N+1 fails
   verification: once an entry has a post-quantum proof, every later entry has
   to have one.

5. **Malformed `specVersion` value.** The first entry has
   `parameters.specVersion` `"vh-log:1.0-rc1"`, `"vh-log:01.0"` or
   `"vhlog:1.0"`. (A well-formed value for a specification version the
   [[ref: Log Verifier]] does not support, such as `"vh-log:99.0"`, is not a
   verification failure: the result is the `featureNotSupported` error, and
   never a silent downgrade.)

6. **Fractional seconds.** An entry has the `versionTime`
   `"2026-12-01T09:00:00.123Z"`.

7. **Entry after `nextKeyHashes: []`.** Entry N sets `nextKeyHashes` to `[]`.
   Entry N+1 fails verification whatever key signs it.

8. **Used key committed again.** Entry N is signed by key K1, and entry N, or
   any later entry, sets `nextKeyHashes` to a list that includes the hash of
   K1. The entry that sets that list fails verification. Signing entries N+1,
   N+2, and so on with K1 is valid for as long as the list that authorized it
   remains active, which is until an entry sets `nextKeyHashes` again.

9. **`nextKeyHashes` omitted from the first entry.** The first entry has to set
   `nextKeyHashes`. A later entry can omit it.

10. **Extra proof on the first entry.** The [[ref: SCID]] is generated with the
    signing key string `K1`, and the first entry has two valid proofs, one
    signed by K1 and one by K2. [[ref: SCID]] verification fails, because the
    signing key string built from the proofs is `K1 K2`. Removing a proof
    fails in the same way.

11. **Wrong form of `verificationMethod`.** A proof signed by an Ed25519 key
    has the `verificationMethod` `z6Mk...` (a bare [[ref: multikey]]) or
    `did:key:z6Mk...#vm`. For an Ed25519 key, the value has to be
    `did:key:z6Mk...#z6Mk...`. The `#vm` fragment is used for ML-DSA keys, as
    in `did:key:ukC...#vm`.

12. **`state` omitted from the first entry.** A later entry can omit `state`.

13. **Longer `heartbeat`.** An earlier entry sets `heartbeat` to `P30D`, and
        entry N sets it to `P90D`. Once set, `heartbeat` cannot be made longer.

14. **Blank line.** The log file has an empty line between two entries. The
    empty line is not a JSON object, so the entry that should be on that line
    fails verification.

:::

#### Log File Format

The log file uses the [[ref: JSON Lines]] format. JSON Lines is not defined by a
formal standard: it is described at [jsonlines.org](https://jsonlines.org/). So
that every [[ref: Log Controller]] and [[ref: Log Verifier]] writes and reads it
the same way, this section states how the format is used for a log file. These
rules are consistent with the JSON Lines description. They do not define a
different format.

::: note
JSON Lines is not the same as JSON Text Sequences [[spec:rfc7464]], which
separates JSON texts with a record separator character. A log file is not a JSON
Text Sequence.
:::

A [[ref: Log Controller]] **MUST** write the log file as follows:

1. The file is encoded in UTF-8, without a byte order mark.
2. Each [[ref: log entry]] is a JSON object [[spec:rfc8259]] written on a single
   line, with no whitespace between its tokens. Whitespace within string values
   is part of the values, and is kept.
3. Each line, including the last, ends with a single line feed character (`\n`,
   U+000A). A new entry is added by appending its line to the end of the file.

A [[ref: Log Controller]] **SHOULD** write each entry in the canonical form
defined by the [[ref: JSON Canonicalization Scheme]] [[spec:rfc8785]], the form
already used to calculate the [[ref: SCID]] and the [[ref: entry hash]]. Copies of
a log written in this way are then identical, byte for byte, which makes
[comparing copies of a log](#comparing-copies-of-a-log) faster.

A [[ref: Log Verifier]] **MUST** read the log file as follows:

1. Split the file into lines at each line feed character. If the file ends with a
   line feed, the empty text after it is not a line. A last line that does not
   end with a line feed is still read.
2. Line `k` is the `k`th [[ref: log entry]]. Each line **MUST** be a JSON object
   [[spec:rfc8259]] in UTF-8, with no duplicate member names. A line that is not,
   including an empty line or one that starts with a byte order mark, causes the
   entry on that line to fail verification. A carriage return before the line feed
   is permitted, as it is whitespace in JSON.


### Log Operations

#### Create

Creating a [[ref: log]] is done by carrying out the following steps.

1. **Determine the log identifier**
   The log identifier format is defined by the [[ref: extension]]. Wherever the
   [[ref: SCID]] is to appear in the identifier, the placeholder string
   `{SCID}` **MUST** be used until the [[ref: SCID]] is calculated (see step
   5).

2. **Generate the authorization key pair(s)**
   [Authorized keys](#authorized-keys) are authorized to control (create,
   update, deactivate) the log.

   1. For each key pair that will sign the first [[ref: log entry]], generate a
      [[ref: multikey]] based on the key pair's public key. These keys are not
      listed in the [[ref: parameters]]. Instead, they are bound into the
      [[ref: SCID]] through the `versionId` used to generate it (see step 4).
   2. Generate the key pair(s) that can sign the next [[ref: log entry]], and
      calculate their hashes for the `nextKeyHashes` property in
      [[ref: parameters]], as defined in [Next Key Hash Generation and
      Verification](#next-key-hash-generation-and-verification).

3. **Create the initial [[ref: state]] object**
   The initial [[ref: state]] object is as defined by the [[ref: extension]].
   Wherever the [[ref: SCID]] is to appear in the [[ref: state]] object, the
   placeholder string `{SCID}` **MUST** be used.

4. **Generate a preliminary log entry** JSON object containing the same
   properties that will be in the published [[ref: log entry]], but with some
   values preset, pending calculation of the [[ref: SCID]] and
   [[ref: entry hash]], and without the `proof`.

   1. The value of `versionId` **MUST** be the *signing key string* of the keys
      from step 2.1, as defined in [Generate SCID](#generate-scid).
   2. The value of `versionTime` **MUST** be a valid UTC [[spec:ISO8601]]
      date/time string in whole seconds, and the represented time **MUST** be
      before or equal to the current time.
   3. The value of the `parameters` property **MUST** be a JSON object as
      defined in [VH Log Parameters](#vh-log-parameters), including all values
      required in the first entry. Where the [[ref: SCID]] is referenced in the
      parameters, the placeholder string `{SCID}` **MUST** be used.
   4. The `state` property **MUST** be included, and its value **MUST** be the
      initial [[ref: state]] object from step 3.

5. **Update the preliminary log entry to the initial log entry**

   1. **Calculate the [[ref: SCID]]** from the preliminary JSON object, as
      defined in [SCID Generation and
      Verification](#scid-generation-and-verification).
   2. **Replace the placeholder `{SCID}`.** Treating the preliminary JSON
      object as a string, replace every occurrence of the placeholder `{SCID}`
      with the calculated [[ref: SCID]]. Then set the value of `versionId` to
      the [[ref: SCID]], the predecessor `versionId` of the first entry.
      - NOTE: As a consequence, the literal string `{SCID}` cannot appear as a
        value anywhere in the first [[ref: log entry]]. If that string is
        needed in the [[ref: state]] object, it can be introduced in a later
        entry.
   3. **Calculate the [[ref: entry hash]]** from the updated JSON object, as
      defined in [Entry Hash Generation and
      Verification](#entry-hash-generation-and-verification).
   4. **Replace the `versionId` value** with the literal string `1` (for version
      number 1), a literal `-`, and the [[ref: entry hash]].
   5. **Generate the [[ref: Data Integrity]] proofs.** A proof on the updated
      JSON object **MUST** be generated by each of the keys from step 2.1, and
      by no other key, with the `proofPurpose` set to `assertionMethod`.
   6. **Add the proofs** to the JSON object as the value of the `proof`
      property. The result is the initial [[ref: log entry]].

6. **Generate the first [[ref: JSON Line]]**
   The [[ref: log entry]] **MUST** be written as a line of the log file, as
   defined in [Log File Format](#log-file-format). The result is stored as the
   initial contents of the log file.

   If the [[ref: Log Controller]] has opted to use [[ref: witnesses]], the
   required proofs **MUST** be collected into the
   [[ref: witness proofs file]], and that file published, before the log file
   is published. See [Witnesses](#witnesses).

7. **Publish the log**
   The [[ref: Log Controller]] makes the log file available as defined by the
   [[ref: extension]]. In this specification, to *publish* a log file or entry
   means to make it available to any other party in any way the
   [[ref: extension]] allows, such as at a web location or by sending it
   directly.

   If there are [[ref: watchers]] configured, the [[ref: Log Controller]]
   notifies them that a new log is available, as described in [Watcher HTTP API
   Operations](#watcher-http-api-operations).

#### Read and Verify

Given a [[ref: log]], and optionally a target version, a [[ref: Log Verifier]]
verifies the log and returns a [[ref: state]] object. The following steps
**MUST** be executed:

1. **The request.** Validate the log identifier as defined by the
   [[ref: extension]], and the options as defined in [Read
   Options](#read-options).
2. **Getting the log.** Get the log file as defined by the
   [[ref: extension]]. If it is not found, the result is the `notFound` error.
   The [[ref: witness proofs file]] is needed only if the active
   [[ref: parameters]] of any entry require [[ref: witnesses]].
3. **Processing the log.** Process the log as defined in [Processing the
   Log](#processing-the-log).
4. **Other copies.** If `checkWatchers`, `extraWatchers` or a `minCopies`
   greater than `1` was given, or the [[ref: Log Verifier]] has more than one
   copy of the log or has retained a `versionId` from an earlier read of it,
   process the copies as defined in [Comparing Copies of a
   Log](#comparing-copies-of-a-log).
5. **Heartbeat.** If a `heartbeat` is active at the last valid entry of the copy
   being read (the reference copy, if copies were compared), and the current
   time is later than that entry's [[ref: heartbeat deadline]] plus the
   tolerance, the heartbeat was missed and the log is deactivated, as defined in
   [Heartbeat](#heartbeat).
6. **Result.** Return the result as defined in [Results of Processing the
   Log](#results-of-processing-the-log) and [Read Result](#read-result), or an
   [error](#error-conditions).

A [[ref: Log Verifier]] **MAY** get the log from a [[ref: watcher]] in addition
to, or in place of, the source defined by the [[ref: extension]]. The log is
verified in the same way wherever it comes from.

##### Processing the Log

The [[ref: Log Verifier]] **MUST** carry out the following steps on each of the
[[ref: log entries]] in the order they appear, applying the [[ref: parameters]]
from the current and previous entries. Every step **MUST** be performed for
**every** entry; in particular, [[ref: Data Integrity]] proof verification (step
2) and [[ref: entry hash]] verification (step 4) **MUST NOT** be skipped for
intermediate entries on the grounds that the [[ref: Log Verifier]] only needs
the latest [[ref: state]] object.

The [[ref: log entries]] are read from the log file as defined in [Log File
Format](#log-file-format).

An entry that does not meet a requirement of these steps, or of the sections
they reference, *fails verification*. The [[ref: Log Verifier]] **MUST** stop
processing at the first entry that fails verification, and **MUST** then produce
the result as defined in [Results of Processing the
Log](#results-of-processing-the-log).

::: note
A [[ref: Log Verifier]] that caches previously verified state could process only
new entries, starting after the last verified entry, rather than reprocessing
the full log, provided the cached state was itself produced by full verification
and the cache has not been modified since.
:::

For each entry:

1. Update the currently active [[ref: parameters]] with those from the entry
   (if any). The `parameters` **MUST** adhere to [VH Log
   Parameters](#vh-log-parameters) and to the [[ref: extension]]. Continue
   processing using the now active set of [[ref: parameters]].
   - All [[ref: parameters]] in the first [[ref: log entry]] take effect
     immediately. A change in a later entry may take effect only for the next
     entry, as set out in the **Activation** rule in [General Rules for
     Parameters](#general-rules-for-parameters).
2. Every [[ref: Data Integrity]] proof in the entry **MUST** be valid, have a
   `proofPurpose` of `assertionMethod`, and be signed by an authorized key, as
   defined in [Authorized Keys](#authorized-keys). If no key is authorized for the entry,
   as after an entry that set `nextKeyHashes` to `[]`, the entry fails
   verification.
3. When processing the first [[ref: log entry]], verify the [[ref: SCID]] as
   defined in [Verify SCID](#verify-scid), and confirm that it is the
   [[ref: SCID]] in the identifier of the log being read. This also verifies
   that the keys that signed the entry's proofs are the keys bound into the
   [[ref: SCID]].
4. Verify the `versionId` for the entry.
   1. The version number **MUST** be `1` for the first entry and **MUST** equal
      the previous entry's version number + 1 for each subsequent entry.
   2. Exactly one dash `-` **MUST** follow the version number.
   3. The [[ref: entry hash]] **MUST** follow the dash, **MUST** be a valid
      [[ref: multihash]] in an algorithm permitted by the active
      [[ref: specVersion]], and **MUST** be verified as defined in [Verify Entry
      Hash](#verify-entry-hash).
5. The `versionTime` **MUST** be a valid UTC [[spec:ISO8601]] string with
   explicit `Z` (or `+00:00`). A value without a zone designator, or expressing
   a non-UTC zone, fails verification.
   - The `versionTime` **MUST** be in whole seconds.
   - The `versionTime` of every entry after the first **MUST** be strictly
     greater than the immediately preceding entry's. Equal timestamps fail
     verification.
   - The `versionTime` **MUST NOT** be more than a small, implementation-defined
     tolerance in the future relative to the [[ref: Log Verifier]]'s current
     time. [[ref: Log Verifiers]] **SHOULD** use a tolerance of no more than 5
     minutes.
6. Get the [[ref: state]] object for the version from the entry's `state`
   property. If the entry has no `state` property, the currently active
   [[ref: state]] object remains the [[ref: state]] object for the version. The
   first entry **MUST** include `state`. A `state` that is present **MUST** be a
   JSON object, and **MUST** pass the checks defined by the [[ref: extension]].
7. Verify the key commitments. The first entry **MUST** include a
   `nextKeyHashes` [[ref: parameter]]. If the entry sets `nextKeyHashes`, the
   new list **MUST NOT** contain the hash of a [[ref: used key]], including a
   key that signed the entry.
8. Confirm that the entry meets the rule in [Post-Quantum
   Proofs](#post-quantum-proofs).
9. If a previous entry set `deactivated` to `true`, the entry **MUST** be
   treated as failing verification, as defined in [Deactivate](#deactivate).
10. If a `heartbeat` [[ref: parameter]] is active for the previous entry, the
    [[ref: Log Verifier]] **MUST** also check the entry's `versionTime`
    against the [[ref: heartbeat deadline]] of the previous entry, as defined
    in [Heartbeat](#heartbeat). The heartbeat was missed only if the late entry
    passes every other check, including the checks on its proofs and
    [[ref: witness]] proofs and that its `versionTime` is not in the future.
    The [[ref: Log Verifier]] **MUST** then stop processing the log at the
    previous entry: the entry and all later entries are ignored, and the log
    is deactivated as defined in [Heartbeat](#heartbeat). A late entry that
    fails any other check is handled as any other invalid entry, and does not
    cause a missed heartbeat.
11. Once the entry is verified, collect the following information about the
    version:
    1. The [[ref: state]] object, from the entry or, if the entry has no
       `state`, the currently active [[ref: state]] object.
    2. The `versionId` and `versionTime` of the entry.
    3. The active `nextKeyHashes` after the entry.
    4. The [[ref: used keys]]: the keys that signed the proofs of every entry
       processed so far.
    5. Whether an entry processed so far had a post-quantum proof.
    6. All other active [[ref: parameters]].

If the [[ref: parameters]] require any of the [[ref: log entries]] to be
[[ref: witnessed]], the [[ref: Log Verifier]] **MUST** then verify the
[[ref: witness]] proofs, as defined in [Verifying Witness
Proofs](#verifying-witness-proofs).

##### Results of Processing the Log

The *valid entries* are the entries before the first entry that failed
verification, or all of the entries if none failed.

If processing stopped at an [unsupported](#the-specification-version-parameter)
entry — one whose specification version parameter names a version the
[[ref: Log Verifier]] does not support — the entries before it are the valid
entries, and the rules below apply with `featureNotSupported` in place of
`invalidLog`. In step 3, the [[ref: Log Verifier]] **MUST** return the
`featureNotSupported` error rather than the [[ref: state]] object of the last
valid entry, because the unsupported entries may change the [[ref: state]]
object or its keys.

The [[ref: Log Verifier]] **MUST** produce the result as follows:

1. If the first entry failed verification, the log is invalid: return the
   `invalidLog` error.
2. If a target version was requested, as defined in [Selecting a
   Version](#selecting-a-version):
   - if it is one of the valid entries, return its [[ref: state]] object, even
     if later entries failed verification;
   - if it is an entry that failed verification, or comes after one, return the
     `invalidLog` error;
   - if no entry matches, return the `notFound` error.
3. Otherwise, return the [[ref: state]] object of the last valid entry. If any
   entry failed verification, include the `invalid-entries` warning defined in
   [Read Result](#read-result).

If the [[ref: extension]] defines a [combined result](#combined-results), it is
returned in place of the [[ref: state]] object in these steps.

If the log is deactivated, the result is as defined in [Deactivate](#deactivate)
and, for a missed heartbeat, [Heartbeat](#heartbeat).

[[ref: Log Verifiers]] **SHOULD NOT** cache a log that fails verification. This
ensures that the [[ref: Log Controller]] has the opportunity to recover a log
that may have been erroneously or maliciously invalidated.

##### Comparing Copies of a Log

A client can ask the [[ref: Log Verifier]] to check a log against other copies,
to detect a copy that is out of date, has been tampered with, or has been
forked. It does so with the `checkWatchers`, `extraWatchers` and `minCopies`
[read options](#read-options), which apply as follows:

1. The [[ref: Log Verifier]] gets a copy of the log as defined by the
   [[ref: extension]], and processes it as defined in [Processing the
   Log](#processing-the-log).
2. If `checkWatchers` is greater than `0`, the [[ref: Log Verifier]] reads the
   `watchers` [[ref: parameter]] active at the last valid entry of that copy. If
   `checkWatchers` is `all`, or is not less than the number of listed
   [[ref: watchers]], the [[ref: Log Verifier]] **MUST** retrieve a copy from
   every listed [[ref: watcher]]. Otherwise, it **MUST** retrieve a copy from
   that many listed [[ref: watchers]], and **SHOULD** choose them at random, so
   that which [[ref: watchers]] are checked cannot be predicted.
3. The [[ref: Log Verifier]] **MUST** retrieve a copy from each [[ref: watcher]]
   in `extraWatchers`.
4. Copies are retrieved from a [[ref: watcher]] using the [Watcher HTTP API
   Operations](#watcher-http-api-operations) and the [[ref: SCID]] of the log:
   the log file from `<WATCHER URL>/log?scid=<SCID>` and, if
   [[ref: witnesses]] are active, the [[ref: witness proofs file]] from
   `<WATCHER URL>/witness?scid=<SCID>`. All retrievals **MUST** follow
   [Retrieving over HTTPS](#retrieving-over-https).
5. All copies are compared as described below, and each is reported in `copies`
   in the [Read Result](#read-result).
6. If fewer than `minCopies` copies have a `status` of `current` or `behind`,
   the [[ref: Log Verifier]] **MUST** fail the read with the
   `insufficientCopies` error. The copy from step 1 counts towards `minCopies`.

A copy that cannot be retrieved, because the [[ref: watcher]] is unreachable,
does not hold the log, or returns an error, does not by itself fail the read. It
is reported with `status` `unavailable` and a `copy-unavailable` warning, and
does not count towards `minCopies`.

`extraWatchers` causes the [[ref: Log Verifier]] to retrieve from URLs supplied
by its client. A [[ref: Log Verifier]] offered as a service to other parties
**MAY** refuse, or limit the number of, `extraWatchers` URLs. A URL that is not
retrieved for this reason **MUST** be reported with `status` `unavailable` and a
`copy-unavailable` warning stating that it was refused.

These options apply even when a target version is selected, because a forked log
causes the read to fail for every version, as described below.

A [[ref: Log Verifier]] **MAY** retain the latest `versionId` it has verified
for each log it reads — the `versionId` of the last valid entry of the reference
copy — and use it when it next reads the log. A [[ref: Log Verifier]] that does
so **MUST** compare it with the reference copy as defined in step 3 below.
Retention is optional: a [[ref: Log Verifier]] that retains no state conforms to
this specification, but detects a fork, truncation or rollback only among the
copies it has in a single read. A retained `versionId` records which logs the
[[ref: Log Verifier]] has read; see [Surveillance](#surveillance).

A [[ref: Log Verifier]] that has more than one copy of a log, or that has
retained a `versionId` from a previous read of the log, need not verify every
copy in full. A copy whose entries are the same as those of the reference copy
has, in effect, already been verified. Instead, it **MUST**:

1. Use the copy it got in step 2 of [Read and Verify](#read-and-verify) as the
   reference copy, once it has been fully verified.
2. Compare each remaining copy to the reference copy. The *common entries* are
   the first `k` entries of each, where `k` is the number of entries in the
   shorter of the two. Compare the common entries of the copy with those of the
   reference copy, line by line and byte for byte.
   - **If they are identical, and the copy has the same number of entries or
     fewer:** the copy is the same log, possibly out of date, and needs no
     further verification.
   - **If they are identical, and the copy has more entries:** the copy extends
     the reference copy. Verify only the copy's additional entries, starting
     from the information collected at the reference copy's last entry,
     including its [[ref: state]] object for any additional entry that has no
     `state`. If they pass verification, the copy becomes the reference copy. If
     they fail, discard the copy. A late entry that is otherwise valid passes:
     the heartbeat was missed, and the log is deactivated as defined in
     [Heartbeat](#heartbeat). A late entry that fails any other check fails
     verification.
   - **If they are not identical:** verify the copy in full. If it fails
     verification, discard it. If it passes, compare the `versionId` of each of
     its common entries with that of the reference copy. If they are all equal,
     the copy is the same log, written differently, for example with different
     proofs. It then needs no further verification, and if it has more entries,
     it becomes the reference copy. If any differs, the log has been forked, and
     the [[ref: Log Verifier]] **MUST** fail the read as described below.
3. If the [[ref: Log Verifier]] has retained a `versionId` from a previous read
   of the log, compare it with the reference copy's `versionId` for the same
   version number. The retained `versionId` was verified when it was first
   observed, so it needs no further verification.
   - **If the reference copy has fewer entries than the retained version
     number:** there is no entry to compare. Every copy is older than the log
     previously observed, so the log has been truncated or rolled back, or
     diverges at an entry the [[ref: Log Verifier]] cannot compare. The copy may
     simply be out of date, so the [[ref: Log Verifier]] **MUST NOT** fail the
     read for this reason, and **MUST** include the `retained-version-not-found`
     warning defined in [Read Result](#read-result).
   - **If they match:** the reference copy is the log previously observed, or an
     extension of it.
   - **If they do not match:** the log has been forked, and the
     [[ref: Log Verifier]] **MUST** fail the read as described below. In place
     of the first differing entry, the report **MUST** include the retained
     `versionId` and the reference copy's `versionId` for the same version
     number.

A copy already found to match the reference copy still matches when a longer
copy replaces it, because the longer copy extends the earlier reference copy;
earlier comparisons need not be repeated. When every copy and any retained
`versionId` have been compared, the [[ref: Log Verifier]] uses the reference
copy to produce the result.

If two or more copies of a log pass verification but diverge, the log has been
forked by a party holding authorized keys, and no copy can be relied on. The
[[ref: Log Verifier]] **MUST** fail the read with the `logForked` error,
including for a requested version that precedes the point of divergence, and
**MUST** report the fork. The report **MUST** identify each diverging copy (for
example, by the location it was retrieved from) and **MUST** include the version
number of the first [[ref: log entry]] at which the copies differ and each
copy's `versionId` for that entry. The [[ref: Log Verifier]] does not choose
between the copies; see [Forked Logs](#forked-logs).

These checks rely on three properties of the log. A copy is never trusted on the
strength of a single entry: unless its common entries are identical to those of
the reference copy, which has been verified in full, the copy is verified in
full itself. Each [[ref: entry hash]] covers the previous entry's `versionId`,
so in two copies that both pass verification, equal `versionId` values at entry
`k` mean the copies commit to the same history up to and including entry `k`,
apart from the proofs, which are not part of the [[ref: entry hash]]. And
because a `versionId` begins with its version number, entry `k` is always on
line `k` of the log, so the copies are compared line by line, without searching
for an entry. Comparing bytes is much faster than verifying signatures, so a
[[ref: Log Verifier]] can compare many copies at little cost.

::: note
[[ref: Watchers]] listed in the log are chosen by the [[ref: Log Controller]].
Checking them detects a source that is out of date or has been altered, but may
not detect a [[ref: Log Controller]] that deliberately gives different parties
different logs, since such a [[ref: Log Controller]] could list
[[ref: watchers]] it controls. `extraWatchers` lets a client use
[[ref: watchers]] it chooses itself, such as its own or those run by its
ecosystem, which is a stronger check.
:::

##### Read Options

A request to read a log **MAY** include the following read options. How a client
gives them to the [[ref: Log Verifier]] (for example, as query parameters in an
identifier URL, or as options passed to a read function), including the name of
each, is defined by the [[ref: extension]]. A [[ref: Log Verifier]] given an
option it does not support **MUST** fail the read with the `featureNotSupported`
error rather than ignore the option. An option with a value that is not permitted
**MUST** cause the `invalidOptions` error.

- `versionId`, `versionTime`, `versionNumber` — Select a target version, as
  defined in [Selecting a Version](#selecting-a-version). At most one of these
  **MAY** be given.
- `checkWatchers` — A non-negative integer, or the string `all`. The number of
  the log's listed [[ref: watchers]] from which the [[ref: Log Verifier]]
  retrieves a copy of the log. Defaults to `0`.
- `extraWatchers` — A list of [[ref: watcher]] URLs, which need not be listed in
  the log, from each of which the [[ref: Log Verifier]] retrieves a copy of the
  log. Defaults to an empty list.
- `minCopies` — A positive integer. The minimum number of copies of the log that
  have to match for the read to succeed. Defaults to `1`.
- `includeLog` — A boolean. If `true`, the verified log and witness proofs are
  returned in the [Read Result](#read-result). Defaults to `false`.

The `checkWatchers`, `extraWatchers` and `minCopies` options are applied as
defined in [Comparing Copies of a Log](#comparing-copies-of-a-log).

##### Selecting a Version

A request to read a log **MAY** specify a target version using one of the
`versionId`, `versionTime` or `versionNumber` [read options](#read-options). A
[[ref: Log Verifier]] **MUST** support selecting by `versionId` and by
`versionTime`, and **SHOULD** support selecting by `versionNumber`. A request
that specifies more than one **MUST** cause the `invalidOptions` error.

- **By `versionId`:** the [[ref: log entry]] whose `versionId` is exactly equal
  to the given value.
- **By `versionTime`:** the [[ref: log entry]] that was active at the given
  [[spec:ISO8601]] time — the entry with the latest `versionTime` that is not
  later than the given time.
- **By `versionNumber`:** the [[ref: log entry]] whose version number — the
  integer that precedes the `-` in its `versionId` — equals the given positive
  integer.

If no [[ref: log entry]] matches, the result is the `notFound` error.

::: note
Selecting by version number is less safe than selecting by `versionId`. A
`versionId` includes the [[ref: entry hash]], so it identifies the content of
exactly one [[ref: log entry]]. A version number identifies an entry only within
the copy of the log being read: if two diverging copies of a log exist, the same
version number can select different [[ref: state]] objects in each. Where a
reference has to identify exactly one version — for example, to record which
[[ref: state]] object was relied on — `versionId` is the safer choice.
:::

##### Read Result

A successful read returns the [[ref: state]] object of the selected version,
unless it is withheld because the log is deactivated, and the following
information. How it is represented is defined by the [[ref: extension]].

About the log:

- `versionId` — The `versionId` of the selected [[ref: log entry]].
- `versionTime` — The `versionTime` of the selected [[ref: log entry]].
- `created` — The `versionTime` of the first [[ref: log entry]].
- `updated` — The `versionTime` of the last valid [[ref: log entry]], whether or
  not that entry changed the [[ref: state]] object.
- `scid` — The [[ref: SCID]] of the log.
- `deactivated` — `true` if the log has been deactivated, as defined in
  [Deactivate](#deactivate) and [Heartbeat](#heartbeat), even when an earlier
  version was selected; otherwise `false`.
- `ttl` — The active `ttl` [[ref: parameter]], in seconds.
- `heartbeat` — The `heartbeat` [[ref: parameter]], if one is set.
- `heartbeatDeadline` — The [[ref: heartbeat deadline]] of the last valid
  [[ref: log entry]], as an [[spec:ISO8601]] timestamp, if the log has a
  heartbeat. If the heartbeat was missed, it is the time the log was
  deactivated. A client that caches the result can use it as the time after
  which the result is no longer current, without computing the deadline
  itself.
- `witness` — The active `witness` [[ref: parameter]] object, if
  [[ref: witnesses]] are active.
- `watchers` — The active list of [[ref: watcher]] URLs.

"Active" here means as set at the last valid [[ref: log entry]]. If the log
missed a heartbeat, that is the last on-time entry.

About the read:

- `copies` — If the [[ref: Log Verifier]] retrieved, or attempted to retrieve,
  more than one copy of the log, a list with one item for each copy. A
  [[ref: Log Verifier]] given `checkWatchers`, `extraWatchers` or a `minCopies`
  greater than `1` **MUST** include `copies`. Each item has:
  - `source` — Where the copy came from, such as the location of the log file or
    the URL of the [[ref: watcher]] that served it.
  - `versionId` — The `versionId` of the copy's last [[ref: log entry]]. Absent
    if `status` is `unavailable`.
  - `status` — One of:
    - `current` — The copy's last [[ref: log entry]] is the last entry of the
      reference copy.
    - `behind` — The copy matches the reference copy but has fewer entries.
    - `invalid` — The copy failed verification and was discarded.
    - `unavailable` — The copy could not be retrieved, or the
      [[ref: Log Verifier]] declined to retrieve it.
- `warnings` — A list of conditions found during the read that did not prevent
  it. A [[ref: Log Verifier]] **SHOULD** include an item for each of the
  following conditions, with a `code` from the list below and a human-readable
  `message`, identifying the copy it concerns by its `source`, where there is
  one:
  - `copy-behind` — A copy has `status` `behind`. The message includes how many
    entries the copy is behind the reference copy.
  - `copy-invalid` — A copy has `status` `invalid`. The message includes the
    version number of the first [[ref: log entry]] that failed verification.
  - `copy-unavailable` — A copy has `status` `unavailable`. The message says
    why, such as the [[ref: watcher]] being unreachable, not holding the log, or
    the [[ref: Log Verifier]] refusing the URL.
  - `invalid-entries` — Some [[ref: log entries]] at the end of the reference
    copy failed verification, so the result is from the last valid entry.
  - `retained-version-not-found` — The reference copy has fewer entries than a
    `versionId` retained from a previous read of the log.
- `log` and `witnessProofs` — If `includeLog` was `true`, the log file the
  [[ref: Log Verifier]] used, and, if the log requires [[ref: witnesses]], the
  [[ref: witness proofs file]] it used. The log file returned is the reference
  copy, ending at its last valid entry. It **MUST NOT** be shortened to a
  requested target version, and **MUST NOT** include entries that failed
  verification. The [[ref: Log Verifier]] **MAY** omit witness proofs that
  failed verification or whose `versionId` is not in the returned log. When the
  read fails, neither is returned.

##### Error Conditions

When the read fails, the [[ref: Log Verifier]] **MUST** report one of the
following error conditions. An [[ref: extension]] **MAY** use different names for
them, and **MUST** then define which of its errors corresponds to each condition.
For example, a DID method would use an error defined by DID Resolution in place
of `invalidLog`.

- `invalidLog` — The log identifier is malformed, or the log, or the requested
  version of it, fails verification.
- `invalidOptions` — A read option is malformed or not permitted.
- `notFound` — The log was not found, or the requested version does not exist.
- `featureNotSupported` — The [[ref: Log Verifier]] does not support a read
  option that was given, or the specification version used by the log, or the
  log file or [[ref: witness proofs file]] is larger than it accepts.
- `logForked` — Two copies of the log both pass verification but diverge. The
  error **MUST** include the fork report defined in [Comparing Copies of a
  Log](#comparing-copies-of-a-log).
- `insufficientCopies` — Fewer than `minCopies` copies of the log were retrieved
  and matched.

An `invalidLog` or `featureNotSupported` error, and the `message` of an
`invalid-entries` warning, **SHOULD** identify the entry at which processing
stopped (by version number, and `versionId` if it can be parsed) and the
requirement it did not meet. Errors **SHOULD NOT** include internal stack traces,
file paths, or library versions.

#### Update

To update a log, a new, verifiable [[ref: log entry]] is generated,
[[ref: witnessed]] (if necessary), appended to the existing log file, and
published:

1. Make the desired changes to the [[ref: state]] object, if any.
2. Define the [[ref: parameters]] JSON object to include any properties that
   affect the evolution of the log. Any [[ref: parameters]] defined override the
   previously active values, and any not included leave the existing values in
   effect. If no changes to [[ref: parameters]] are needed, the object is empty
   (`{}`).
   - A `nextKeyHashes` [[ref: parameter]] sets a new list of the key(s) that can
     sign later entries. If it is omitted, the active list remains in effect. An
     entry that has no proof using a post-quantum cryptosuite **SHOULD** set a
     new `nextKeyHashes`, as defined in [VH Log
     Parameters](#vh-log-parameters).
3. Generate a preliminary [[ref: log entry]] JSON object:
   1. The value of `versionId` **MUST** be the value of `versionId` from the
      *previous* [[ref: log entry]].
   2. The `versionTime` **MUST** be a UTC [[spec:ISO8601]] timestamp in whole
      seconds, **MUST** be later than the previous entry's `versionTime`, and
      **MUST** be the time the entry will be retrieved by a [[ref: witness]] or
      [[ref: Log Verifier]], or before.
   3. The [[ref: parameters]] as a JSON object.
   4. If the [[ref: state]] object has changed, the `state` property set to the
      new object. If it has not changed, `state` **MAY** be left out.
4. Calculate the new `versionId`, incrementing the version number and using the
   process in [Entry Hash Generation and
   Verification](#entry-hash-generation-and-verification), and replace the value
   of the `versionId` property with it.
5. Generate one or more [[ref: Data Integrity]] proofs on the entry, each using a
   different key authorized for the entry, as defined in [Authorized
   Keys](#authorized-keys), with the `proofPurpose` set to `assertionMethod`. If
   an earlier entry has a post-quantum proof, at least one of the proofs **MUST**
   be post-quantum.
6. Add the proofs as the value of the `proof` property.
7. Write the entry as a line of the log file, as defined in [Log File
   Format](#log-file-format).
8. If [[ref: witnesses]] are active, collect the [[ref: threshold]] of proofs,
   and update and publish the [[ref: witness proofs file]] **BEFORE** publishing
   the updated log file. See [Witnesses](#witnesses).
9. Append the new [[ref: log entry]] to the existing log file.
10. Publish the updated log file as defined by the [[ref: extension]]. If there
    are [[ref: watchers]] configured, notify them, as described in [Watcher HTTP
    API Operations](#watcher-http-api-operations).

If the log has a `heartbeat`, the [[ref: Log Controller]] **MUST** publish a valid
new [[ref: log entry]] with a `versionTime` before the
[[ref: heartbeat deadline]] of the last entry, or the log is deactivated, as
defined in [Heartbeat](#heartbeat).

A [[ref: Log Controller]] **MUST** only publish a log that extends the log it
most recently published: every published [[ref: log entry]] is retained, and the
new entry's predecessor is the last published entry. A [[ref: Log Controller]]
**MUST NOT** publish, or give to any party, two different [[ref: log entries]]
with the same predecessor.

#### Deactivate

Deactivating a log permanently closes it. The [[ref: Log Controller]] signals
that the log will not be updated again, and no further [[ref: log entries]] are
valid.

To deactivate a log, the [[ref: Log Controller]] **MUST** publish a
[[ref: log entry]] whose [[ref: parameters]] include `"deactivated": true`. The
entry can leave out `state`. That entry is the last [[ref: log entry]] in the
log. Once it has been published:

- A [[ref: Log Verifier]] **MUST** treat any [[ref: log entry]] after the
  deactivating entry as failing verification.
- A [[ref: Log Verifier]] **MUST** report the log as deactivated, by setting
  `deactivated` to `true` in the [Read Result](#read-result). This applies when
  reading any version of the log, including versions before the deactivating
  entry.
- Whether a [[ref: Log Verifier]] returns the [[ref: state]] object of the
  deactivating entry is defined by the [[ref: extension]]. The [[ref: state]]
  object of an earlier version is returned when that version is requested.

Because no entry can follow the deactivating entry, there is no need to also
remove the authorized keys when deactivating.

A [[ref: Log Controller]] can instead stop further updates without deactivating
the log, by setting `nextKeyHashes` to `[]`. The log is not reported as
deactivated, and the final [[ref: state]] object continues to be returned, but no
further entry can be signed, as defined in [Authorized Keys](#authorized-keys).

A log with a `heartbeat` [[ref: parameter]] is also deactivated if the
[[ref: Log Controller]] does not publish a valid new [[ref: log entry]] with a
`versionTime` before the [[ref: heartbeat deadline]], as defined in
[Heartbeat](#heartbeat).

Removing a published log file does not deactivate the log, because others may
hold copies of it. A [[ref: Log Controller]] that wants to retire a log **SHOULD**
deactivate it explicitly and publish the final log. [[ref: Watchers]] holding a
log whose published file has been removed **SHOULD** continue to keep its last
known valid copy.

### VH Log Parameters

All [[ref: log entries]] contain the JSON object `parameters`. This object
defines the [[ref: parameters]] used by the [[ref: Log Controller]] when
publishing the current and subsequent [[ref: log entries]].
[[ref: Log Verifiers]] **MUST** use the same [[ref: parameters]] to process the
log.

The `parameters` object **MUST** only include properties defined in the active
VH Log specification version, or defined by the [[ref: extension]].

#### General Rules for Parameters

- **Default Values**: When the specification version parameter sets the
  specification version to be used for a log, any parameter introduced by that
  specification version but not explicitly set in the same [[ref: log entry]]
  **MUST** assume the default value defined in this section.

- **Accumulation**: Parameters accumulate across entries. An entry that omits a
  parameter keeps the previously active value.

- **Activation**: All parameters in the first [[ref: log entry]] take effect
  immediately. For a parameter changed in a later entry, the parameter's
  definition, and the section it references, states whether the change applies to
  the entry that makes it or only from the next entry. For example, the keys
  committed in `nextKeyHashes` can sign only the entries after the one that sets
  it.

- **Allowed Values**: Each parameter is constrained by the data type, structure,
  and allowed values specified in this section. A value that does not conform
  **MUST** cause the [[ref: log entry]] to fail verification.

- **Deactivation**: Parameters that support deactivation (such as `witness` or
  `nextKeyHashes`) are set to defined values, described below, to indicate they
  are no longer active. The `heartbeat` [[ref: parameter]] cannot be turned off
  once set.

- The JSON `null` value **MUST NOT** be used to indicate default or deactivated
  values, as it removes the typing information required for proper
  interpretation.

#### The Specification Version Parameter

Every [[ref: log]] has a *specification version parameter*, which states the
version of the specification used to process it. The specification version
determines the cryptographic algorithms permitted for the entry that sets it and
for subsequent [[ref: log entries]]. The specification version parameter defined
by VH Log is [[ref: specVersion]]. The following rules apply to it:

- It **MUST** appear in the first [[ref: log entry]].
- Its value **MUST** be `vh-log:` followed by a major and minor version number,
  each a non-negative integer with no leading zeros, separated by `.` (for
  example, `vh-log:1.0`). An entry with a value not of this form **MUST** fail
  verification.
- A [[ref: Log Verifier]] **MUST NOT** process an entry whose value is of this
  form but is not an acceptable value for a version of the specification the
  [[ref: Log Verifier]] supports, or any later entry. Such an entry is
  *unsupported*, and the result is as defined in [Results of Processing the
  Log](#results-of-processing-the-log). Unknown values **MUST NOT** be silently
  downgraded, defaulted, or ignored.
- If it is not present in later entries, the previous value continues to be
  active.
- It **MAY** appear in later entries to upgrade the specification version. A
  change to a *lower* specification version than the one currently active
  **MUST** cause the entry to fail verification.

An [[ref: extension]]'s specification version typically covers its own rules as
well as those of the log, so an [[ref: extension]] **MAY** designate a parameter
of its own as the specification version parameter in place of
[[ref: specVersion]]. For example, `did:vh` and `did:webvh` use `method`, with
values such as `did:vh:1.0`. When an [[ref: extension]] does so:

- Every reference to [[ref: specVersion]] in this specification, and every rule
  for it, applies to the designated parameter, with the prefix `vh-log:` in its
  values replaced by one defined by the [[ref: extension]].
- `specVersion` **MUST NOT** appear in the log. A [[ref: log entry]] that
  includes it **MUST** fail verification.
- The [[ref: extension]] **MUST** define the acceptable values of the designated
  parameter. For each value, it **MUST** state the VH Log specification version
  implied and the cryptographic algorithms permitted. Any that the implied VH Log
  specification version does not permit **MUST** be defined as set out in
  [Extension-defined Algorithms](#extension-defined-algorithms).
- Moving to a later value **MUST NOT** imply a lower VH Log specification
  version.

#### Extension-defined Parameters

An [[ref: extension]] **MAY** define additional [[ref: parameters]]. Their names
**MUST NOT** be those of [[ref: parameters]] defined by VH Log. For each, the
[[ref: extension]] **MUST** define the allowed values, the default, and when a
change takes effect. The [General Rules for
Parameters](#general-rules-for-parameters) apply to them.

A [[ref: Log Verifier]] that implements the [[ref: extension]] used by a log
**MUST** treat a [[ref: log entry]] as failing verification if its `parameters`
include a property that neither VH Log nor the [[ref: extension]] defines.

A tool that verifies logs according to VH Log without implementing the
[[ref: extension]] **MUST** ignore [[ref: parameters]] it does not recognize. Its
result covers only the rules in this specification, not those of the
[[ref: extension]], and it **SHOULD** say so, listing the [[ref: parameters]] it
ignored.

#### Extension-defined Algorithms

An [[ref: extension]] **MAY** permit cryptosuites and hash algorithms that the VH
Log specification version it implies does not, for example to adopt a new
algorithm before a new version of VH Log is published. An [[ref: extension]] that
does so:

- **MUST** designate its own [specification version
  parameter](#the-specification-version-parameter), and permit the additional
  algorithms only under specific values of it. The values of `specVersion` always
  mean exactly the algorithms listed in this specification.
- **MUST** use only [[ref: Data Integrity]] cryptosuites, and hash algorithms that
  have a [[ref: multihash]] code.
- **MUST** define, for each additional cryptosuite, what this specification defines
  for its own: the key type, the single [[ref: multikey]] encoding of a key and the
  form of its `verificationMethod`, as in [Proof Verification
  Methods](#proof-verification-methods), and whether the cryptosuite is
  post-quantum, for use in the [Post-Quantum Proofs](#post-quantum-proofs) rule.
- **MUST NOT** permit an algorithm that the implied VH Log specification version, or
  an earlier one, removed because of a weakness.
- **SHOULD** propose the algorithm for addition to VH Log.

All the other rules of this specification apply to the additional algorithms. A
[[ref: Log Verifier]] that does not support an algorithm permitted by a value of the
designated parameter does not support that value, and **MUST** treat an entry that
uses the value as *unsupported*, as defined in [The Specification Version
Parameter](#the-specification-version-parameter).

#### Parameter Definitions

::: example
An example of the `parameters` property in the first [[ref: log entry]]:

```json
{
  "specVersion": "vh-log:1.0",
  "scid": "{SCID}",
  "nextKeyHashes": [
    "QmcLjyRLSnBiZ4cRG5Uqn44tE4YMvN3mdNx8FtV2cn2ETo"
  ]
}
```

:::

The following lists the [[ref: parameters]], their data types, and enumerated
values.

- `specVersion`: The specification version parameter, as defined in [The
  Specification Version Parameter](#the-specification-version-parameter).
  - Acceptable values:
    - `vh-log:1.0`
      - Permitted hash algorithms: `SHA-256` [[spec:rfc6234]] (multihash code
        `0x12`) **only**. Any other algorithm **MUST** cause the entry to fail
        verification.
      - Permitted [[ref: Data Integrity]] cryptosuites for **both** log entry
        proofs **and** witness proofs: exactly those in the following table.
        [[ref: Log Verifiers]] **MUST** support each cryptosuite in the table
        that is not marked as pending. [[ref: Log Verifiers]] **MUST** verify
        the proof's `cryptosuite` property; an absent, mismatched, or
        non-conformant `cryptosuite` **MUST** cause the proof to fail
        verification.

        | Cryptosuite | Key type | Post-quantum |
        | ----------- | -------- | ------------ |
        | `eddsa-jcs-2022` [[spec:di-eddsa-v1.0]] | Ed25519 | No |
        | `mldsa44-jcs-2024` [[spec:di-quantum-resistant]] | [[ref: ML-DSA]]-44 | Yes |
        | `mldsa65-jcs-2024` [[spec:di-quantum-resistant]] | [[ref: ML-DSA]]-65 | Yes |
        | `mldsa87-jcs-2024` (pending) | [[ref: ML-DSA]]-87 | Yes |

        - A proof's `cryptosuite` **MUST** be the one listed in the table for the
          type of its signing key. Keys are encoded, and identified in proofs, as
          defined in [Proof Verification Methods](#proof-verification-methods).
        - **Pending:** `mldsa87-jcs-2024`, for use with [[ref: ML-DSA]]-87 keys,
          is proposed for addition to [[spec:di-quantum-resistant]] in [pull
          request #69](https://github.com/w3c/vc-di-quantum-resistant/pull/69),
          but has not yet been added. Until it is, and this note is removed,
          [[ref: Log Controllers]] and [[ref: witnesses]] **MUST NOT** use it,
          and a proof that uses it **MUST** fail verification.
        - The "Post-quantum" column identifies the *post-quantum cryptosuites*,
          used in the [Post-Quantum Proofs](#post-quantum-proofs) rule and in the
          `nextKeyHashes` [[ref: parameter]] below. A cryptosuite added to this
          table in a later version of this specification will be identified as
          post-quantum or not in the same way.
        - Which permitted key types a [[ref: Log Controller]] uses is up to the
          [[ref: Log Controller]]. An entry can be signed with keys of one type
          or of several, and the types can change from one entry to the next,
          subject to the [Post-Quantum Proofs](#post-quantum-proofs) rule. See
          [Post Quantum Attacks](#post-quantum-attacks) for how the choice
          affects security.
- `scid`: The [[ref: SCID]] value for the log.
  - **MUST** appear in the first [[ref: log entry]].
  - **MUST NOT** appear in later [[ref: log entries]].
- `nextKeyHashes`: A JSON array of strings that are hashes of
  [[ref: multikey]] formatted public keys. They are the hashes of the keys
  authorized to sign later [[ref: log entries]]: every proof on an entry **MUST**
  be signed by a key whose hash is in the active `nextKeyHashes` before that
  entry, as defined in [Authorized Keys](#authorized-keys).
  - **MUST** appear in the first [[ref: log entry]].
  - If not set in a later [[ref: log entry]], the most recent prior value remains
    in effect, and a key whose hash is in it can sign any number of entries. A
    value set in an entry takes effect for the entries after it.
  - A value set in an entry **MUST NOT** contain the hash of a
    [[ref: used key]], including a key that signs that entry. A
    [[ref: Log Controller]] that wants to keep using a key therefore omits
    `nextKeyHashes`; any new list contains only hashes of keys that have not
    signed an entry.
  - An entry that has no proof using a post-quantum cryptosuite **SHOULD** set a
    new `nextKeyHashes`, so that the key revealed in its proof cannot sign a later
    entry. A quantum computer is expected to be able to calculate the private key
    of such a key, such as an Ed25519 key, from its public key. A post-quantum key
    is not exposed to that attack. See [Post Quantum
    Attacks](#post-quantum-attacks).
  - The process for generating the hashes and additional details for their use are
    defined in [Next Key Hash Generation and
    Verification](#next-key-hash-generation-and-verification).
  - **MAY** include extra values that are never used to sign an entry, such as
    hashes of other keys, or of random values. Each has to be a hash in a
    permitted algorithm.
  - **MAY** be an empty array (`[]`) to stop further updates without deactivating
    the log, as no key is then authorized to sign a later entry. Any
    [[ref: log entry]] after one whose `nextKeyHashes` is `[]` **MUST** fail
    verification.
- `witness`: A JSON object declaring the set of [[ref: witnesses]] and the number
  of witness proofs required to update the log, as defined in
  [Witnesses](#witnesses).
  - Defaults to `{}` if not set in the first [[ref: log entry]].
  - If not set in other entries, retained from the most recent prior value.
  - If updated from `{}`, the change is immediately active, and the
    [[ref: log entry]] that makes it **MUST** be [[ref: witnessed]].
  - **MAY** be set to `{}` to indicate that witnesses are not (or no longer) being
    used. If witnesses are active when `witness` is set to `{}`, that
    [[ref: log entry]] **MUST** be [[ref: witnessed]].
- `watchers`: A JSON array containing a list of URLs ([[spec:rfc9110]])
  identifying [[ref: watchers]] for the log, as defined in
  [Watchers](#watchers).
  - Defaults to `[]` if not set in the first [[ref: log entry]].
  - If not set in other entries, retained from the most recent prior value.
  - **MAY** be set to `[]` to indicate that watchers are not (or no longer) being
    listed.
- `deactivated`: A JSON boolean indicating whether the log has been deactivated,
  as defined in [Deactivate](#deactivate).
  - Defaults to `false` if not set in the first [[ref: log entry]].
  - If set to `true`, the log is deactivated, and the entry that sets it **MUST**
    be the last [[ref: log entry]] in the log.
- `ttl`: An unsigned integer indicating how long, in seconds, the
  [[ref: Log Controller]] expects a [[ref: Log Verifier]] or client to cache a
  verified log before refreshing, with a range of 0 to 2<sup>31</sup> - 1
  (2,147,483,647). It is guidance, analogous to the `TTL` parameter in DNS
  [[spec:rfc2181]].
  - Defaults to `3600` (1 hour) if not set in the first [[ref: log entry]].
  - If not set in other entries, retained from the most recent prior value.
  - If set to `0`, the [[ref: Log Controller]] expects the log not to be cached.
  - A [[ref: Log Verifier]] **MUST NOT** serve a cached result after the
    [[ref: heartbeat deadline]], whatever the `ttl`, as defined in
    [Heartbeat](#heartbeat).
- `heartbeat`: A string containing an [[spec:ISO8601]]
  [duration](https://www.rfc-editor.org/rfc/rfc3339#appendix-A), such as `P30D`
  (30 days), `PT12H` (12 hours), `P1M` (1 month), or `P1Y` (1 year), that sets
  the longest time allowed between [[ref: log entries]], as defined in
  [Heartbeat](#heartbeat).
  - Optional. If it is not set, the log has no heartbeat, and there is no limit
    on the time between [[ref: log entries]].
  - The value **MUST** match the `duration` rule of the grammar in [RFC 3339
    Appendix A](https://www.rfc-editor.org/rfc/rfc3339#appendix-A), and **MUST**
    be greater than zero. That grammar allows whole numbers of years (`Y`),
    months (`M`), and days (`D`), then, after a `T`, hours (`H`), minutes (`M`),
    and seconds (`S`), or a number of weeks on its own (`PnW`). Within the date
    part and within the time part, no component can be skipped between the first
    and last used. For example, `P1Y2D` and `PT1H5S` are not allowed, and are
    written `P1Y0M2D` and `PT1H0M5S`. Fractions, such as `PT0.5S`, are not
    allowed.
  - **MAY** be set in any [[ref: log entry]]. It takes effect from the
    `versionTime` of the entry that sets it.
  - Once set, it cannot be removed or made longer. If not set in later
    [[ref: log entries]], its value is retained. A later [[ref: log entry]]
    **MAY** set a value whose deadline, computed from that entry's
    `versionTime`, is no later than the deadline computed from the same
    `versionTime` with the active value. A [[ref: log entry]] that sets a value
    with a later deadline **MUST** fail verification. The new value applies
    from the entry that sets it.

### Heartbeat

The `heartbeat` [[ref: parameter]] lets a [[ref: Log Controller]] commit to
publishing a valid new [[ref: log entry]] at least once in every heartbeat period,
measured by the entries' `versionTime` values. If no such entry is published in
time, the log is deactivated. A heartbeat limits how long a log stays usable after
its [[ref: Log Controller]] stops maintaining it, for example after losing its
keys. It also limits how long an old copy of the log can be passed off as the
current one. Using a heartbeat is optional. Once set, it cannot be turned off
or made longer, but it can be made shorter.

A [[ref: Log Controller]] that sets a `heartbeat` **MUST** publish a valid new
[[ref: log entry]] with a `versionTime` before each heartbeat deadline. An entry
that leaves out `state` and changes no [[ref: parameters]] is enough. If
[[ref: witnesses]] are active, the [[ref: Log Controller]] has to allow time to
collect the witness proofs before the deadline.

**Heartbeat deadline.** The heartbeat deadline of a [[ref: log entry]] that has a
`heartbeat` active (set in that entry or an earlier one) is the entry's
`versionTime` plus the `heartbeat` duration. The duration is added in UTC, largest
component first: years and months are added to the calendar date, then weeks and
days, then hours, minutes and seconds. If adding years or months gives a day that
does not exist in the resulting month, the last day of that month is used. For
example, the deadline of an entry with a `versionTime` of `2027-01-31T09:00:00Z`
and a `heartbeat` of `P1M` is `2027-02-28T09:00:00Z`.

**Missed heartbeat.** A heartbeat is missed when either:

1. the `versionTime` of an otherwise valid [[ref: log entry]] is at or after the
   heartbeat deadline of the previous entry, or
2. the [[ref: Log Verifier]]'s current time is later than the heartbeat deadline
   of the last valid [[ref: log entry]] of the copy it reads from (the reference
   copy, if copies were compared) plus the tolerance.

In the first case, both times come from the [[ref: Log Controller]], so no
allowance is made for clock differences. In the second case, a time from the
[[ref: Log Controller]] is compared with the [[ref: Log Verifier]]'s own clock, so
a tolerance allows for small differences between the two clocks. An entry that
fails any other check is an invalid entry, not a missed heartbeat, as defined in
[Processing the Log](#processing-the-log). The tolerance is the one used to check that a `versionTime` is not in the future, as defined in
[Processing the Log](#processing-the-log): it is implementation-defined and
**SHOULD** be no more than 5 minutes.

When a heartbeat is missed, the log is deactivated as of the heartbeat deadline of
the last entry published on time (the *last on-time entry*). The tolerance does
not move the deadline. [[ref: Log Verifiers]] **MUST** process a log with a missed
heartbeat as follows:

- Processing of the log **MUST** stop after the last on-time entry. Later
  [[ref: log entries]] are not processed, and their [[ref: state]] objects **MUST
  NOT** be returned. If the late entry is otherwise valid, it and the entries
  after it do not fail verification, and no `invalid-entries` warning is given
  for them. An unsigned or future-dated late entry fails verification and gives
  the warning, as for any invalid entry.
- A request that names no target version, or names a `versionTime` at or after the
  deadline, **MUST** return the result defined by the [[ref: extension]] for a
  deactivated log, with the last on-time entry in place of the deactivating entry
  (see [Deactivate](#deactivate)).
- A request for the `versionId` or `versionNumber` of an entry after the last
  on-time entry **MUST** return no [[ref: state]] object, with `deactivated` set
  to `true`. This is not an error.
- A request for the last on-time entry or an earlier one, using the `versionId`,
  `versionNumber`, or a `versionTime` before the deadline, returns that version's
  [[ref: state]] object, with `deactivated` set to `true`, as for any deactivated
  log.

A miss found from a late entry (the first case) is permanent. It is determined
from the signed `versionTime` values in the log, so publishing more
[[ref: log entries]] cannot reactivate the log.

A miss found from the [[ref: Log Verifier]]'s clock (the second case) depends on
the copy of the log the [[ref: Log Verifier]] reads from, and on when it does so.
A [[ref: Log Verifier]] **MUST** evaluate such a miss again each time it reads
the log, and **MUST NOT** record it as permanent, as described in Out-of-date
copies below.

**Out-of-date copies.** A [[ref: Log Verifier]] checks the heartbeat against the
copy of the log it reads from. If that copy is out of date, and the current time
is past the heartbeat deadline of its last entry, the log is treated as
deactivated, even if the [[ref: Log Controller]] has published newer entries
elsewhere. A client that gets this result can look for a current copy, for
example with the `checkWatchers` or `extraWatchers` [read
options](#read-options). If a copy that extends the old one has entries published
on time, it becomes the reference copy and the log is not deactivated.

**Caching.** A [[ref: Log Verifier]] **MUST NOT** serve a cached read result for
a log with a `heartbeat` after the heartbeat deadline of the last
[[ref: log entry]] in that result, whatever the `ttl`. The tolerance does not
apply: expiring a cached result early only costs processing the log again, and
that read applies the tolerance. After
that time, the [[ref: Log Verifier]] **MUST** process a copy of the log again.

**Interaction with other parameters.**

- A `heartbeat` can be used with `nextKeyHashes` set to `[]`. Because no further
  entry can then be published, the log becomes deactivated at the heartbeat
  deadline of that entry. A [[ref: Log Controller]] can use this to have a log
  expire at a known time.
- A log deactivated with `deactivated: true` needs no further
  [[ref: log entries]], and the heartbeat has no further effect.

::: note
The heartbeat is checked against the `versionTime` values that the
[[ref: Log Controller]] puts in the [[ref: log entries]]. A heartbeat shows that
the holder of an authorized key signed an entry with that time. It does not show
when the entry was published. See [Residual Risks](#residual-risks) for what this
means.
:::

### Cryptographic Processes

The [Log Operations](#log-operations) use the following cryptographic processes
when generating and verifying [[ref: log entries]].

#### Cryptographic Agility

VH Log is designed to support cryptographic agility — the ability to adapt to
evolving cryptographic algorithms and suites over time without breaking
compatibility or requiring global coordination — through the following mechanisms:

- **Self-describing cryptographic formats:** Hashes use the [[ref: multihash]]
  format, keys use the [[ref: multikey]] format, and signatures use
  [[ref: Data Integrity]] proofs, allowing [[ref: Log Verifiers]] to determine
  the algorithm from the data itself.

- **Specification version parameter:** The [[ref: specVersion]] parameter
  specifies the version of the specification in use. It is required in the first
  [[ref: log entry]], and a later entry can set it again to adopt a newer
  specification version.

- **Algorithm policies for each specification version:** Each version of this
  specification defines the permitted cryptographic algorithms and suites. This
  constrains what [[ref: Log Controllers]] can use and limits what
  [[ref: Log Verifiers]] have to support.

- **Moving between algorithms within a specification version:** Where a
  specification version permits more than one cryptosuite, a
  [[ref: Log Controller]] can change the types of key that sign entries without
  changing the specification version, and can sign an entry with keys of more than
  one type.

- **Response to cryptographic vulnerabilities:** If flaws are identified in a
  permitted algorithm, a new version of this specification will be released that
  removes or replaces it. [[ref: Log Controllers]] can then move to the new
  specification version in a new [[ref: log entry]].

- **Extensions can move first:** An [[ref: extension]] with its own specification
  version parameter can permit an additional algorithm without waiting for a new
  version of this specification, as defined in [Extension-defined
  Algorithms](#extension-defined-algorithms).

#### SCID Generation and Verification

The [[ref: self-certifying identifier]] (SCID) is a required [[ref: parameter]] in
the first [[ref: log entry]] and is the hash of the log's inception event. The
input to the hash includes the public keys that sign the first entry, so the
[[ref: SCID]] also binds who created the log (see [Authorized
Keys](#authorized-keys)).

##### Generate SCID

To generate the [[ref: SCID]] for a log, the [[ref: Log Controller]] **MUST**
execute the following function:

`base58btc(multihash(JCS(preliminary log entry with placeholders), <hash algorithm>))`

Where:

1. The `preliminary log entry with placeholders` is the pre-publication JSON
   object of what will become the first [[ref: log entry]]. The placeholder is the
   literal string "`{SCID}`".

   - The `versionId` property **MUST** be the *signing key string*: the
     [[ref: multikeys]] of the keys that will sign the first entry, combined as
     follows.
     1. Take the [[ref: multikey]] of each key that will sign a
        [[ref: Data Integrity]] proof on the first entry. The first entry **MUST**
        have at least one proof, and a key **MUST NOT** sign more than one of its
        proofs.
     2. Sort the [[ref: multikeys]] in ascending order of their Unicode code
        points. As [[ref: multikeys]] are ASCII strings, this is the same as
        ordering by their bytes. A locale-dependent or case-insensitive sort
        **MUST NOT** be used.
     3. Join the sorted [[ref: multikeys]] with a single space character (U+0020)
        between each, and none before the first or after the last. With one
        signing key, the signing key string is that key's [[ref: multikey]].
   - The `versionTime` property **MUST** be a string that is the current time in
     UTC [[spec:ISO8601]] format, in whole seconds.
   - The `parameters` property is the complete `parameters` object for the first
     [[ref: log entry]], with the placeholder wherever the [[ref: SCID]] will
     eventually be placed.
   - The `state` property is the initial [[ref: state]] object, with the
     placeholder wherever the [[ref: SCID]] will eventually be placed.

2. `JCS` is an implementation of the [[ref: JSON Canonicalization Scheme]]
   [[spec:rfc8785]]. It outputs a canonicalized representation of its JSON input.
3. `multihash` is an implementation of the [[ref: multihash]] specification. Its
   output is a hash of the input using the `<hash algorithm>`, prefixed with a
   hash algorithm identifier and the hash size.
4. `<hash algorithm>` is the hash algorithm used by the [[ref: Log Controller]],
   which **MUST** be one permitted by the active [[ref: specVersion]].
5. `base58btc` is an implementation of the [[ref: base58btc]] function. Its output
   is the plain base58btc encoding of its input, without a [[ref: multibase]]
   prefix.

The following is an example of a preliminary [[ref: log entry]] with placeholders
for a first entry signed by a single key, so the `versionId` is that key's
[[ref: multikey]]. The [[ref: state]] object is for an imaginary
[[ref: extension]] that records the versions of a policy.

```json
{"versionId": "z6MknhDRFiMS5UUuww8zjYsUnPiVVPr9Pub2okf2mSr75gRS", "versionTime": "2026-12-01T09:00:00Z", "parameters": {"specVersion": "vh-log:1.0", "scid": "{SCID}", "nextKeyHashes": ["QmcLjyRLSnBiZ4cRG5Uqn44tE4YMvN3mdNx8FtV2cn2ETo"]}, "state": {"id": "{SCID}", "title": "Acceptable Use Policy", "status": "draft"}}
```

Resulting [[ref: SCID]]: `QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328`

If the entry were also signed by a second key, such as
`z6MksppxXLn4GD4KW3zDGhjQpmnQUSmYLR3z8eoLTLTLPrxv`, the `versionId` would be
`"z6MknhDRFiMS5UUuww8zjYsUnPiVVPr9Pub2okf2mSr75gRS z6MksppxXLn4GD4KW3zDGhjQpmnQUSmYLR3z8eoLTLTLPrxv"`,
as the [[ref: multikeys]] are sorted, whatever the order of the proofs in the entry.

##### Verify SCID

To verify the [[ref: SCID]] of a log, the [[ref: Log Verifier]] **MUST** execute
the following process:

1. Extract the first [[ref: log entry]] and use it for the rest of the steps.
2. Extract the `scid` property value from the [[ref: parameters]] of the entry.
3. Determine the hash algorithm from the `scid` value, which is a
   [[ref: multihash]]. The hash algorithm **MUST** be one permitted by the active
   [[ref: specVersion]].
4. Build the signing key string from the [[ref: Data Integrity]] proofs of the
   entry:
   1. An entry with no proof **MUST** fail verification.
   2. For each proof, take the [[ref: multikey]] from its `verificationMethod`, as
      defined in [Proof Verification Methods](#proof-verification-methods). If
      two proofs have the same [[ref: multikey]], the entry fails verification.
   3. Sort and join the [[ref: multikeys]] as defined in step 1 of [Generate
      SCID](#generate-scid).
5. Remove the `proof` property from the entry.
6. Treat the resulting entry as a string and replace every occurrence of the `scid`
   value from step 2 with the literal string `{SCID}`. Then replace the
   `versionId` property value with the signing key string from step 4.
7. Use the result and the hash algorithm from step 3 as input to the function
   defined in [Generate SCID](#generate-scid).
8. The output **MUST** match the `scid` extracted in step 2. If not, the first entry
   fails verification.

#### Entry Hash Generation and Verification

The [[ref: entry hash]] follows the version number and dash character `-` in the
`versionId` property in each log entry. Each [[ref: entry hash]] is calculated
across its [[ref: log entry]] as published, excluding the [[ref: Data Integrity]]
proofs; if the entry has no `state` property, neither does the input to the hash.
The `versionId` used in the input to the hash is a predecessor value, ensuring that
the [[ref: entries]] are cryptographically chained together. For the first
[[ref: log entry]], the predecessor `versionId` is the [[ref: SCID]] (itself a
hash), while for all other entries it is the `versionId` of the previous log entry.

##### Generate Entry Hash

To generate the [[ref: entry hash]] and `versionId` for a [[ref: log entry]], the
[[ref: Log Controller]] **MUST** execute the following process:

1. Start with the preliminary [[ref: log entry]], without a `proof`.
2. Set its `versionId` to the predecessor value: for the first [[ref: log entry]],
   the [[ref: SCID]] of the log; for every other entry, the `versionId` of the
   previous [[ref: log entry]].
3. Calculate the [[ref: entry hash]] as
   `base58btc(multihash(JCS(entry), <hash algorithm>))`, where `entry` is the result
   of the previous step, and the functions and `<hash algorithm>` are as defined in
   [Generate SCID](#generate-scid).
4. Set the `versionId` of the entry to `<version number>-<entry hash>`, where the
   version number is `1` for the first [[ref: log entry]] and the previous entry's
   version number plus one for every other entry.

The [[ref: Data Integrity]] proofs are then generated on the entry, with its final
`versionId`, and added to it.

The following is an example of a preliminary [[ref: log entry]] processed to produce
an [[ref: entry hash]]. As this is a first entry, the input `versionId` is the
[[ref: SCID]] of the log, from the example in [Generate SCID](#generate-scid).

```json
{"versionId": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328", "versionTime": "2026-12-01T09:00:00Z", "parameters": {"specVersion": "vh-log:1.0", "scid": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328", "nextKeyHashes": ["QmcLjyRLSnBiZ4cRG5Uqn44tE4YMvN3mdNx8FtV2cn2ETo"]}, "state": {"id": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328", "title": "Acceptable Use Policy", "status": "draft"}}
```

Resulting `versionId`: `1-QmQvk8ZU1NaR9TFoABWLyofmeSeqzwyXsv9SNktDJZASmP`

##### Verify Entry Hash

To verify the [[ref: entry hash]] for a given [[ref: log entry]], a
[[ref: Log Verifier]] **MUST** execute the following process:

1. Extract the `versionId` of the [[ref: log entry]], and remove from it the version
   number and dash prefix, leaving the [[ref: entry hash]].
2. Determine the hash algorithm from the [[ref: entry hash]], which is a
   [[ref: multihash]]. The hash algorithm **MUST** be one permitted by the active
   [[ref: specVersion]].
3. Remove the `proof` property from the [[ref: log entry]].
4. Set the `versionId` in the entry to the `versionId` of the previous
   [[ref: log entry]]. If this is the first entry, set the value to the
   [[ref: SCID]] of the log.
5. Calculate the hash string as `base58btc(multihash(JCS(entry), <hash algorithm>))`,
   as in step 3 of [Generate Entry Hash](#generate-entry-hash), using the hash
   algorithm from step 2.
6. Verify that the calculated value matches the extracted [[ref: entry hash]] from
   step 1. If not, the entry fails verification.

#### Authorized Keys

The keys authorized to sign an entry are never listed in the [[ref: parameters]].
Instead, the log commits to them by hash, in `nextKeyHashes`, and each key is
revealed only in the proofs it signs. The authorized keys for an entry are:

- **First entry:** the [[ref: multikeys]] in the signing key string from which the
  [[ref: SCID]] is generated, as verified in [Verify SCID](#verify-scid).
- **Every later entry:** each [[ref: multikey]] whose hash, calculated as defined in
  [Next Key Hash Generation and
  Verification](#next-key-hash-generation-and-verification), is in the active
  `nextKeyHashes` before the entry: the value set by the most recent earlier entry
  that set it.

Each [[ref: log entry]] **MUST** include one or more [[ref: Data Integrity]] proofs.
In each proof, at minimum:

1. `type` **MUST** be `DataIntegrityProof`,
2. `cryptosuite` **MUST** be one permitted by the active [[ref: specVersion]]
   for the type of the signing key,
3. `proofPurpose` **MUST** be `assertionMethod`, and
4. the signing key, identified by a `verificationMethod` as
   defined in [Proof Verification Methods](#proof-verification-methods), **MUST** be
   an authorized key for the entry.

The first entry **MUST** have one proof from each of the keys bound into the
[[ref: SCID]], and no other proof.

An entry **MAY** have more than one proof, forming a [[ref: Data Integrity]] [proof
set](https://www.w3.org/TR/vc-data-integrity/#proof-sets), such as one proof signed
with an Ed25519 key and another signed with an [[ref: ML-DSA]] key. Each proof is
separate, with its own key, and is verified on its own; this specification does not
use composite signatures, in which a single signature combines two algorithms. A
[[ref: Log Controller]] is not required to use more than one proof or more than one
key type. A key **MUST NOT** sign more than one of an entry's proofs.

A [[ref: Log Verifier]] **MUST** verify every proof on each [[ref: log entry]].
An entry with a proof that fails any check **MUST** fail verification, even if
its other proofs are valid.

[[ref: Log Controllers]], [[ref: witnesses]] and [[ref: Log Verifiers]] **MUST**
generate and verify [[ref: Data Integrity]] proofs (for both [[ref: log entries]]
and witness proofs) as defined by the specification of the cryptosuite in use.

**Used keys.** A key whose hash remains in the active `nextKeyHashes` can sign any
number of entries. The [[ref: used keys]] of a log are the keys that have signed a
proof on any of its entries. Once a key is a used key, its hash **MUST NOT** appear
in any `nextKeyHashes` set afterwards, including in the entry it signs. So a key can
keep signing entries only while the list in which it was committed remains in
effect: when the [[ref: Log Controller]] sets a new list, it rotates away from that
key for good. A hash **MAY** appear in the `nextKeyHashes` of several entries if the
key has not yet signed an entry.

A [[ref: Log Verifier]] **MUST** keep the used keys (or their hashes) while
processing the log, and an entry that sets `nextKeyHashes` to a list containing the
hash of a used key **MUST** fail verification. If the active `nextKeyHashes` is
`[]`, no key is authorized, so no valid entry can follow.

**Private keys.** Private keys, and any other secret material such as random seeds,
used by [[ref: Log Controllers]] and [[ref: witnesses]] **MUST** be kept in secure
storage and **MUST NOT** appear in the log, the [[ref: witness proofs file]], or any
other published resource. A key that authorizes updates **SHOULD NOT** also be used
for another purpose, such as a key published in the [[ref: state]] object.

::: note
**Why the first entry's signing keys are bound into the SCID.** The proof of an entry
is not part of the input to the [[ref: SCID]] or the [[ref: entry hash]], so on its
own it does not bind who signed the first entry. The [[ref: SCID]] already fixes the
content of the first entry, including the `nextKeyHashes` that authorize later
entries. Binding the signing keys as well lets the first entry's proofs be verified
against keys fixed by the log identifier itself, so that a party that knows the first
entry cannot re-sign it with a key of its own, and it fixes which keys are
[[ref: used keys]] from the start. Binding every signing key, rather than one, means
that no proof can be added to or removed from the first entry. Later entries need no
such binding: the keys that can sign each one are fixed by the hashes in the active
`nextKeyHashes`, which are covered by the chain of [[ref: entry hashes]].
:::

##### Post-Quantum Proofs

Once an entry has a proof that uses a post-quantum cryptosuite, as identified in the
[parameters](#parameter-definitions), every later entry **MUST** also have at least
one proof that uses a post-quantum cryptosuite; otherwise, the entry **MUST** fail
verification. [[ref: Log Verifiers]] **MUST** track, while processing the log,
whether an earlier entry had a post-quantum proof. As with the specification
version, a log cannot go back. To keep the log updatable, the
[[ref: Log Controller]] therefore keeps the hash of at least one post-quantum key in
the active `nextKeyHashes`, since while the active list commits only to other keys,
no valid next entry can be made.

This rule applies to the proofs on [[ref: log entries]], not to [[ref: witness]]
proofs. It refers to cryptosuites by whether they are post-quantum, not by name, so
that it continues to apply as cryptosuites are added to later versions of this
specification. See [Post Quantum Attacks](#post-quantum-attacks) for why it is needed.

#### Proof Verification Methods

**Key encodings.** Each key that signs a [[ref: log entry]] proof or a
[[ref: witness]] proof **MUST** be of a type listed in the
[parameters](#parameter-definitions) for the active [[ref: specVersion]]. Its
[[ref: multikey]] **MUST** use the encoding defined for its key type, as follows, so
that each key has exactly one [[ref: multikey]] string. The same string is used in the
signing key string of the [[ref: SCID]], in the input to a `nextKeyHashes` or
witness `id` hash, and in a proof's `verificationMethod`.

- **Ed25519:** the `ed25519-pub` multicodec header (`0xed01`) and the 32-byte public
  key, encoded as [[ref: base58btc]] with the `z` [[ref: multibase]] prefix, as defined
  in [[spec:di-eddsa-v1.0]]. Such a [[ref: multikey]] begins `z6Mk`.
- **[[ref: ML-DSA]]-44:** the `mldsa-44-pub` multicodec header (`0x9024`) and the
  1,312-byte public key, encoded as base64url with no padding and the `u`
  [[ref: multibase]] prefix, as defined in [[spec:di-quantum-resistant]]. Such a
  [[ref: multikey]] begins `ukC`.
- **[[ref: ML-DSA]]-65:** the `mldsa-65-pub` multicodec header (`0x9124`) and the
  1,952-byte public key, encoded as base64url with no padding and the `u`
  [[ref: multibase]] prefix, as defined in [[spec:di-quantum-resistant]]. Such a
  [[ref: multikey]] begins `ukS`.
- **[[ref: ML-DSA]]-87 (pending):** the `mldsa-87-pub` multicodec header (`0x9224`)
  and the 2,592-byte public key, encoded as base64url with no padding and the `u`
  [[ref: multibase]] prefix. Such a [[ref: multikey]] begins `uki`.

**Identifying the signing key.** Each proof **MUST** have a `verificationMethod`
that identifies the signing key. The `verificationMethod` **MUST**
be the identifier of the verification method of the key's [[ref: did:key]] DID, exactly
as defined by the [[ref: did:key]] specification: the `did:key` DID whose
method-specific identifier is the key's [[ref: multikey]], followed by `#` and the
fragment that the [[ref: did:key]] specification defines for the key type:

- **Ed25519:** the fragment is the [[ref: multikey]] itself:
  `did:key:z6Mk...#z6Mk...`.
- **[[ref: ML-DSA]]:** the fragment is the fixed string `vm`: `did:key:ukC...#vm` for
  ML-DSA-44, `did:key:ukS...#vm` for ML-DSA-65 and `did:key:uki...#vm` for ML-DSA-87.
  The large public key is therefore not repeated in the fragment.

A proof whose `verificationMethod` is in any other form, such as a bare
[[ref: multikey]] or a `did:key` DID URL with a different fragment, **MUST** fail
verification. A [[ref: Log Verifier]] **MUST** obtain the public key by decoding
the [[ref: multikey]] in the `did:key` DID, and **MUST NOT** obtain it from any
other source. No other DID functionality is needed.

The full public key of a signing key appears in the log only in the
[[ref: Data Integrity]] proofs it signs. The [[ref: parameters]] identify keys by
their hashes only: `nextKeyHashes` for the keys authorized to sign
[[ref: log entries]], and the witness `id` values for [[ref: witnesses]].

::: note
**Proof sizes.** Post-quantum keys and signatures are large. An [[ref: ML-DSA]]-44
public key is about 1,750 characters as a [[ref: multikey]], an ML-DSA-65 public key
about 2,600, and an ML-DSA-87 public key about 3,450. ML-DSA signatures are 2,420
bytes (ML-DSA-44), 3,309 bytes (ML-DSA-65) and 4,627 bytes (ML-DSA-87). An ML-DSA
proof therefore adds roughly 5, 7 or 10 KB, respectively, compared with a few hundred
bytes for an Ed25519 proof. A [[ref: Log Controller]] using ML-DSA keys, and especially
several proofs or [[ref: witnesses]] per entry, should expect correspondingly larger
files.
:::

#### Next Key Hash Generation and Verification

The `nextKeyHashes` [[ref: parameter]] lists the hashes of the keys authorized to sign
later [[ref: log entries]]. A key is revealed only when it signs an entry. This has two
benefits:

- **Keys hidden until used.** An attacker cannot learn a committed key from its hash. If
  the keys that signed an entry are compromised, the attacker cannot use them to take
  control of the log once a new `nextKeyHashes` that does not list them is in effect, as
  long as the newly committed keys are not also compromised. A [[ref: Log Controller]]
  that sets a new `nextKeyHashes` in each entry therefore has the keys for the next entry
  hidden until they are used. This matters most for keys that are not post-quantum (see
  [Post Quantum Attacks](#post-quantum-attacks)).
- **Size.** A hash is 46 characters, where an [[ref: ML-DSA]] public key is 1,750 or more
  as a [[ref: multikey]]. Committing by hash keeps the full public key out of the
  [[ref: parameters]]: it appears only in the [[ref: Data Integrity]] proofs that the key
  signs. A [[ref: Log Controller]] can commit to a post-quantum key once and use it for as
  many entries as it wants.

Committing to the next keys by hash is known as [[ref: key pre-rotation]].

To create a hash to be included in the `nextKeyHashes` array, the
[[ref: Log Controller]] **MUST** execute the following process for each possible future
key:

1. Generate a new key pair, of a type permitted by the active
   [[ref: specVersion]].
2. Generate the [[ref: multikey]] of the public key, encoded as defined in [Proof
   Verification Methods](#proof-verification-methods).
3. Calculate the hash string as `base58btc(multihash(multikey, <hash algorithm>))`, where:
   1. `multikey` is the [[ref: multikey]] string from step 2, as bytes.
   2. `multihash` and `base58btc` are as defined in [Generate SCID](#generate-scid).
   3. `<hash algorithm>` **MUST** be one permitted by the specification version in effect
      for the [[ref: log entry]] that sets the `nextKeyHashes`. The [[ref: multihash]]
      identifies the algorithm, so a list remains usable after a later entry changes the
      specification version, even if the new one no longer lists that algorithm.
4. Insert the calculated hash into the `nextKeyHashes` array.
5. The generated key pair **SHOULD** be safely stored so that it can be used to sign a
   later [[ref: log entry]].

For example, the hash of the [[ref: multikey]]
`z6MkicrwguuUihsPRccWp8gWuin8JHb3Yhg1DNzfKptWQunS` is
`QmcLjyRLSnBiZ4cRG5Uqn44tE4YMvN3mdNx8FtV2cn2ETo`.

Once a new `nextKeyHashes` that does not include a key's hash is in effect, the key can
never sign again. Its private key **SHOULD** then be **securely destroyed**, so that it
cannot be misused if the key store is later compromised.

When processing a [[ref: log entry]], a [[ref: Log Verifier]] **MUST**:

1. For the first entry, confirm that `nextKeyHashes` is present in its
   [[ref: parameters]].
2. For an entry other than the first, for each key that signed one of the entry's proofs,
   calculate the hash of the key's [[ref: multikey]], using the hash algorithm identified
   by the [[ref: multihash]] of each hash it is compared with, and confirm that the hash
   is in the active `nextKeyHashes` before the entry.
3. If the entry sets `nextKeyHashes`, confirm that each value in it is a hash that uses an
   algorithm permitted by the specification version in effect for the entry, and that none
   is the hash of a [[ref: used key]], including the keys that signed the entry.

If any of these checks fails, the entry fails verification.

### Witnesses and Watchers

[[ref: Witnesses]] and [[ref: watchers]] are optional external parties that
strengthen the guarantees a log provides: [[ref: witnesses]] approve each
[[ref: log entry]] before it is published, and [[ref: watchers]] hold and re-serve
independent copies of the log.

#### Witnesses

The [[ref: witness]] process provides a way for collaborators to work with the
[[ref: Log Controller]] to "witness" the publication of new versions of the log.
This specification defines the technical mechanism for using [[ref: witnesses]].
Governance and policy questions about when and how to use it are outside the scope
of this specification.

[[ref: Witnesses]] can prevent a [[ref: Log Controller]] from updating or removing
versions of a log without detection by the witnesses. They also mitigate the
compromise of the [[ref: Log Controller]]'s keys: with [[ref: witnesses]] active, an
attacker holding those keys cannot create a valid update, or rewrite the previous
history, without also having compromised a sufficient number of [[ref: witnesses]].
[[ref: Log Controllers]] **SHOULD** use [[ref: witnesses]] for logs relied on by many
parties.

This protection depends on [[ref: witnesses]] behaving as this specification requires —
in particular, approving only an entry that extends their own copy of the log (see
[Witnessing a Log Update](#witnessing-a-log-update)). A witness proof shows only that a
[[ref: witness]] approved an entry; a [[ref: Log Verifier]] cannot confirm how the
[[ref: witness]] reached that decision. How far [[ref: witnesses]] are trusted is
therefore a matter for the governance of the ecosystem. [[ref: Watchers]] provide a way
to detect conflicting logs that does not depend on that trust; see
[Watchers](#watchers).

##### Witness Lists

The list of witnesses that approve log updates is defined in the `witness`
[[ref: parameter]]. After the first `witness` parameter has been set to other than `{}`
(empty object), and while there are active witnesses, the [[ref: Log Controller]]
**MUST** obtain valid proofs from a [[ref: threshold]] of the active witnesses for each
[[ref: log entry]] before publishing it. If a [[ref: log entry]] contains a replacement
for an active witness list, including `{}`, the replacement becomes active **AFTER** the
entry has been published, so that entry is witnessed under the previous list.

##### Witness Identity

A [[ref: witness]] is identified in the `witness` [[ref: parameter]] by the hash of its
public key. There is no published identifier that says who each witness is. If an
ecosystem needs to identify its witnesses, its governance can define a mechanism for
doing so, such as listing the witnesses' keys or key hashes in a trust registry. Such
mechanisms are outside the scope of this specification.

Because each witness `id` is a hash, a witness's public key is not revealed until its
first proof is published, and the log stays small even when [[ref: witnesses]] use
post-quantum keys.

##### The `witness` Parameter

The `witness` element in a [[ref: parameters]] object has the following data structure:

```json
"witness": {
  "threshold": n,
  "witnesses": [
    {
      "id": "<hash of the witness multikey>"
    }
  ]
}
```

where:

- `threshold`: a positive integer (JSON number, no fractional part, value ≥ 1) that
  **MUST** be attained or surpassed by the count of **distinct** verified
  [[ref: witness]] approvals for a [[ref: log entry]] to be considered approved. The
  `threshold` **MUST** be between 1 and the number of **distinct** `witnesses[].id`
  values, inclusive.
- `witnesses`: the array of [[ref: witnesses]], which **MUST** be non-empty, with each
  entry including the field:
  - `id`: (required) the hash of the witness's public key, calculated from the key's
    [[ref: multikey]] as defined in step 3 of [Next Key Hash Generation and
    Verification](#next-key-hash-generation-and-verification), using a hash algorithm
    permitted by the specification version in effect for the [[ref: log entry]]. Each
    `id` **MUST** be unique within the array (compared byte-for-byte). Each `id`
    contributes at most one approval to threshold counting, regardless of how many
    proofs are attributed to it.

A `witness` [[ref: parameter]] that does not meet these requirements **MUST** cause the
entry that sets it to fail verification. [[ref: Log Verifiers]] **MUST NOT** silently
treat a malformed `witness` as "no witnesses".

A [[ref: witness]] proof is attributed to the entry in the active `witnesses` array whose
`id` is equal to the hash of the proof's signing key, calculated with the hash algorithm
identified in the `id`'s [[ref: multihash]]. The signing key is the [[ref: multikey]] in
the proof's `verificationMethod`. As the `id` is a hash, the type of a witness's key is
checked when its proofs are verified: a proof signed by a key of a type that is not
permitted is not counted.

A [[ref: Log Verifier]] cannot tell whether a well-formed `id` is the hash of the key the
witness actually signs with. If it is not, the witness's proofs are never counted, and if
the list then cannot reach its `threshold`, no further entry can be published. Before
listing a witness, a [[ref: Log Controller]] **SHOULD** confirm that its `id` is the hash
of the witness's signing key, for example by obtaining a proof from the witness and
checking that the proof's key hashes to the `id`.

##### Witness Threshold Algorithm

The use of the [[ref: threshold]] (rather than requiring all [[ref: witnesses]])
prevents faulty witnesses from blocking publication. To determine if the
[[ref: threshold]] has been met, participants **MUST**:

1. Verify each [[ref: Data Integrity]] proof in the [[ref: witness proofs file]] for the
   relevant `versionId` independently.
2. Attribute each verified proof to a witness `id` from the **active** `witnesses` list.
   Proofs that cannot be attributed **MUST** be discarded.
3. Form the set of **distinct** attributed `id` values. The threshold check applies to the
   size of this set, not to the raw proof count.
4. If `|set| ≥ threshold`, the update is "[[ref: witnessed]]"; otherwise the entry fails
   verification.

##### The Witness Proofs File

Proofs from [[ref: witnesses]] are placed into a separate file from the log file. The
media type of the file **SHOULD** be `application/json`.

The data model for the [[ref: witness proofs file]] is:

```json
[
  {
    "versionId": "1-Qmba111111...",
    "proof": [{ ... }, { ... }]
  },
  {
    "versionId": "2-Qzmb222222...",
    "proof": [{ ... }, { ... }]
  }
]
```

Where:

- `versionId` is the `versionId` of the [[ref: log entry]] to which the
  [[ref: witness]] proofs apply.
- `proof` is an array of [[ref: Data Integrity]] proofs that use as input data the JSON
  object `{"versionId": "<versionId>"}`. In each proof, the `cryptosuite` **MUST** be one
  permitted by the active [[ref: specVersion]] for the type of the signing key, the
  `proofPurpose` **MUST** be `assertionMethod`, and the `verificationMethod` **MUST** be as
  defined in [Proof Verification Methods](#proof-verification-methods).

A valid proof from a [[ref: witness]] carries the implication that **ALL** prior
[[ref: log entries]] are also approved by that witness. To maintain a manageable file size,
the [[ref: Log Controller]] **SHOULD** remove older proofs for **published**
[[ref: log entries]], keeping only the latest proof for each witness.

To eliminate the race condition in publishing the two files, when a new [[ref: log entry]]
is being added, [[ref: witness]] proofs **MUST** be added to the
[[ref: witness proofs file]], and that file published, **BEFORE** publishing the updated log
file. As a result, [[ref: Log Verifiers]] may find proofs for unpublished
[[ref: log entries]] in the file. [[ref: Log Verifiers]] **MUST** ignore proofs with
`versionId`s not in the log file. Since [[ref: Log Verifiers]] cannot verify an unpublished
entry, a proof on one does not carry the implication of approval of prior entries. At times
there may therefore be two proofs in the file for a [[ref: witness]]: the most recent proof
for a published entry, and one for an unpublished entry.

To avoid unnecessary clutter, array entries without proofs (containing only the
`versionId`) **SHOULD** be removed.

A [[ref: witness proofs file]] **MUST NOT** contain proofs for two different `versionId`s
with the same version number. When adding proofs to the file, a [[ref: Log Controller]]
**MUST** reject any proof for a `versionId` that conflicts in this way with the log it is
publishing.

##### Witnessing a Log Update

The following process is used to witness a log update:

- The [[ref: Log Controller]] prepares the full [[ref: log entry]] (including the `proof`
  element) for the new version, and shares it with the active [[ref: witnesses]]. How the
  data is provided to the [[ref: witnesses]] is left to implementers.
- Each [[ref: witness]] **MUST** hold its own copy of the log prior to witnessing, and
  **MUST** confirm that the candidate entry verifies as the next entry to that log.
  - A [[ref: witness]] that does not yet hold the log — for example, one added after the
    log was created — obtains it, typically from the [[ref: Log Controller]] along with
    the candidate entry, and **MUST** verify it in full before witnessing. That copy then
    becomes its own copy, which later candidate entries have to extend. A
    [[ref: witness]] can also compare the copy with those held by [[ref: watchers]], to
    check that the log it was given has not been forked before it joined.
- Each [[ref: witness]] **MUST** independently verify the candidate entry using every step
  in [Processing the Log](#processing-the-log). Any failure **MUST** cause the witness to
  refuse approval.
- A [[ref: witness]] **MUST NOT** approve more than one [[ref: log entry]] with the same
  predecessor.
- Each [[ref: witness]] determines (based on the governance of the ecosystem) if it
  approves of the update.
- If the verification is successful and approval is granted, the [[ref: witness]] creates
  and sends to the [[ref: Log Controller]] a [[ref: Data Integrity]] proof signed with the
  witness's key. How proofs are sent is left to implementers.
- The [[ref: Log Controller]] **MUST** add the proof to the record for the applicable
  `versionId` in the [[ref: witness proofs file]].
  - The [[ref: Log Controller]] **MAY** publish the updated file as new proofs are added.
  - The [[ref: Log Controller]] **MUST** publish the updated file **after** a
    [[ref: threshold]] of proofs have been received and **before** the witnessed log file is
    published.

::: note
A [[ref: Log Verifier]] can verify that a [[ref: threshold]] of [[ref: witnesses]] signed an
entry, but not that each [[ref: witness]] held its own copy of the log or checked the entry
against it. The requirements on [[ref: witnesses]] above define correct behaviour; whether a
given [[ref: witness]] meets them is a matter of trust in that [[ref: witness]].
:::

##### Verifying Witness Proofs

A [[ref: Log Verifier]] **MUST** verify that all [[ref: log entries]] that have
active [[ref: witnesses]] have a [[ref: threshold]] of approving witnesses.
[[ref: Log Verifiers]] **MUST**:

1. Complete all non-witness verifications of the log file **before** processing any witness
   proof. Witness verification **MUST NOT** substitute for [[ref: entry hash]] or signature
   verification.
2. Get the [[ref: witness proofs file]]. If it is not found, treat it as containing no
   proofs.
3. For each entry in the file, confirm its `versionId` matches a `versionId` present in this
   log file. Non-matching entries, including those for future entries, **MUST** be discarded.
4. For each proof that is used, confirm that it verifies, that its `verificationMethod` is
   as defined in [Proof Verification Methods](#proof-verification-methods), and that it is
   attributed to a witness in the active `witnesses` list. Any other proof **MUST** be
   discarded.
5. For each entry requiring witnessing, confirm that a [[ref: threshold]] of distinct
   [[ref: witnesses]] have a verified proof whose `versionId` matches that entry or any later
   entry in the log file. Otherwise, the entry fails verification.

A [[ref: Log Verifier]] **MAY** verify only as many proofs as are needed to meet the
[[ref: threshold]] for each entry, and **MAY** ignore proofs that fail verification if there
are enough valid proofs without them.

#### Watchers

[[ref: Watchers]] are components found in some trust ecosystems that monitor logs on behalf
of clients for various purposes, such as:

- **Caching verified logs:** Storing verified logs to facilitate efficient
  reading.
- **Ensuring persistence:** Maintaining access to logs even after removal by the
  [[ref: Log Controller]].
- **Detecting inconsistencies:** Identifying malicious behavior by the
  [[ref: Log Controller]], such as republishing altered logs, or giving different parties
  conflicting logs (duplicity). A [[ref: watcher]] does this by checking that each copy of a
  log it receives or retrieves extends the copy it holds. This is the most reliable way to
  detect duplicity, because it does not depend on trusting the [[ref: Log Controller]] or the
  [[ref: witnesses]], but it detects only the copies the [[ref: watcher]] sees. A network of
  [[ref: watchers]] can reach consensus independently of [[ref: witnesses]].

Any party can set up a [[ref: watcher]] for a log, without the involvement of the
[[ref: Log Controller]] and without being listed in the log — for example, a relying party
that wants a check independent of the [[ref: Log Controller]]. A [[ref: Log Controller]] can
also opt to collaborate with specific [[ref: watchers]] by listing their URIs in the
[[ref: parameters]]. How a [[ref: Log Controller]] requests that a [[ref: watcher]] monitor a
log, or a [[ref: watcher]] requests inclusion in the log, is outside the scope of this
specification.

A [[ref: watcher]] **MUST** fully verify each log it receives or retrieves, **MUST NOT**
replace the copy it holds with one that does not extend it, and **SHOULD** report any
divergence it detects between copies. A [[ref: watcher]] indexes the logs it holds by
[[ref: SCID]].

The governance of [[ref: watchers]] is out of scope for this specification, which defines only
the technical mechanisms for notifying and querying [[ref: watcher]] services.

##### Publishing Watcher URLs

The `watchers` [[ref: parameter]] lists URIs identifying the log's [[ref: watchers]]. If a
[[ref: log entry]] includes `watchers`, it replaces the active list.
[[ref: Log Verifiers]] **MUST** provide the active list in the [Read
Result](#read-result).

Watcher URIs **MAY** use schemes other than HTTP(S). This specification does not define how such
[[ref: watchers]] are used, and a [[ref: Log Verifier]] that cannot use one treats its copy as
`unavailable`. A [[ref: watcher]] with an HTTP(S) URL **MUST** support the interactions defined in
[Watcher Endpoints and Behavior](#watcher-endpoints-and-behavior).

If a new [[ref: watcher]] is added after a log has existed for some time, the
[[ref: Log Controller]] **SHOULD** notify it about the log and any previously created log
resources.

[[ref: Watchers]] do not need to be listed in the log. [[ref: Log Controllers]] **MAY** send
notifications to [[ref: watchers]] that they are aware of but do not list in the log, and
[[ref: watchers]] can poll for updates without being notified.

##### Watcher Endpoints and Behavior

A [[ref: watcher]] is a web server accessible via HTTP that **MUST** support the following
capabilities:

- **Client Requests:**
  - Retrieve the log file for a given [[ref: SCID]].
  - Retrieve the [[ref: witness proofs file]] for a given [[ref: SCID]].
  - Retrieve a log resource for a given [[ref: SCID]] and resource path, if the
    [[ref: extension]] defines log resources.
- **Notifications (typically from the [[ref: Log Controller]]):**
  - Notify the [[ref: watcher]] about a new log entry.
  - Notify the [[ref: watcher]] about a new or updated log resource, if the
    [[ref: extension]] defines log resources.
  - Request removal of a given [[ref: SCID]] from the [[ref: watcher]]'s cache.
  - Request removal of a given log resource from the [[ref: watcher]]'s cache.

##### Watcher HTTP API Operations

The following HTTP API operations define the interaction between [[ref: watchers]] and other
components:

- **GET `<WATCHER URL>/log?scid=<SCID>`**: Returns the latest log file for the given
  [[ref: SCID]].
- **GET `<WATCHER URL>/witness?scid=<SCID>`**: Returns the latest
  [[ref: witness proofs file]] for the given [[ref: SCID]].
- **POST `<WATCHER URL>/log?id=<log identifier>`**: Notifies the [[ref: watcher]] of a log
  update. If the [[ref: extension]] defines a location for the log from its identifier, the
  [[ref: watcher]] retrieves the latest log file and [[ref: witness proofs file]] from there.
  Otherwise, the request body **MUST** be the complete log file, with media type
  `text/jsonl`.
- **POST `<WATCHER URL>/witness?id=<log identifier>`**: Sends the
  [[ref: witness proofs file]] as the request body, with media type `application/json`. It is
  used when the log file is sent in the request body and [[ref: witnesses]] are active, and
  **MUST** be sent before the log file.
- **POST `<WATCHER URL>/log/delete?scid=<SCID>`**: Asks the [[ref: watcher]] to delete the log
  with the given `<SCID>` from its cache. The body **MAY** contain a [[ref: Data Integrity]]
  proof from the requester for the [[ref: watcher]] to use when deciding on the legitimacy of
  the request. The [[ref: watcher]] will act (or not) on the request according to its
  governance, which is out of scope of this specification. If the log is removed, the
  [[ref: watcher]] returns a `404 Not Found` status to subsequent requests for that `<SCID>`.
  This endpoint can be used to carry out a "right to be forgotten" order.
- **GET `<WATCHER URL>/resource?scid=<SCID>&path=<resourcePath>`**: Retrieves the requested log
  resource.
- **POST `<WATCHER URL>/resource?scid=<SCID>&path=<resourcePath>`**: Notifies the
  [[ref: watcher]] of a new or updated log resource.
- **POST `<WATCHER URL>/resource/delete?scid=<SCID>&path=<resourcePath>`**: Asks the
  [[ref: watcher]] to delete the given log resource from its cache, as for `/log/delete`.

In both forms of the `/log` notification, the [[ref: watcher]] verifies the log, and confirms
that it extends any copy it already holds, as required in [Watchers](#watchers).

::: issue Name of the identifier query parameter

`did:webvh` and `did:vh` name the query parameter in the `POST /log` operation `did` rather
than `id`. Should VH Log let an [[ref: extension]] rename the parameter, or should all
[[ref: extensions]] use `id` so that one [[ref: watcher]] can serve logs of any kind?

:::

### HTTPS Binding

This section defines how a log file, [[ref: witness proofs file]], or other log resource is
published to, and retrieved from, a network location using HTTP over TLS (HTTPS). It applies
whenever such a file is transferred using HTTP. An [[ref: extension]] defines where those locations
are; this section defines how the files are served and fetched.

#### Publishing over HTTPS

1. Log resources **MUST** be served over HTTPS, with the server authenticated by TLS server
   authentication. Plain HTTP **MUST NOT** be used, except for testing or non-production
   deployments.
2. Self-signed TLS certificates **SHOULD NOT** be used in production.
3. So that a [[ref: Log Verifier]] running in a web browser can retrieve them,
   the HTTP responses for the log file and the [[ref: witness proofs file]]
   **MUST** include the header `Access-Control-Allow-Origin: *`.
4. A [[ref: Log Controller]] that serves log resources through intermediaries such as CDN caches or
   load balancers **MUST** ensure that those intermediaries do not serve stale or altered log
   resources.
5. The log file and the [[ref: witness proofs file]] **SHOULD** be served with HTTP compression
   ([[spec:rfc9110]] `Content-Encoding`, such as `gzip`) to clients that accept it. Compression
   reduces the size of a log with post-quantum proofs by roughly a quarter to a half.

#### Retrieving over HTTPS

A [[ref: Log Verifier]] fetches resources from locations it does not control, derived from a log
identifier or supplied by its client, which makes it a potential Server-Side Request Forgery (SSRF)
vector. When retrieving log resources, a [[ref: Log Verifier]] **MUST**:

1. **HTTPS only.** Reject any URL scheme other than `https`, including after a redirect, and
   validate the server's TLS certificate. Certificate validation **MUST NOT** be disabled by
   default.
2. **No automatic redirects.** Not automatically follow HTTP 3xx responses when fetching the log
   file or the [[ref: witness proofs file]]. If following redirects is offered as an opt-in, every
   check in this list **MUST** be re-applied to each redirect target.
3. **Case-insensitive percent-decoding.** Normalise the case of percent-encoded octets, per
   [[spec:rfc3986]] §2.1, **before** making any allow or deny decision.
4. **Re-validate after decoding.** Apply all host and path checks to the decoded values.
   Percent-encoded IP literals and traversal sequences (such as `%2E%2E` and `%2e%2e`) **MUST** be
   rejected after decoding.
5. **Private-address rejection.** Deny, by default, requests to loopback (`127.0.0.0/8`, `::1`),
   private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`) and link-local
   (`169.254.0.0/16`, `fe80::/10`) addresses, both (a) when given as an IP literal, after
   percent-decoding the host, and (b) after DNS resolution. Opt-ins for development **MAY** be
   provided, but **MUST** be off by default.
6. **IP literals.** Reject IPv4 and IPv6 literal hosts, unless the [[ref: extension]] permits
   public IP addresses in locations.
7. **Response size cap.** Enforce a maximum size for each file, no smaller than the sizes defined in
   [Size limits](#the-vh-log-file), terminating the transfer if it is exceeded regardless of any
   declared `Content-Length`. If the response is compressed, the cap applies to the decompressed
   size, and decompression **MUST** stop as soon as it is exceeded. The `Content-Length` header
   **SHOULD** be checked before the body is read, bearing in mind that it gives the compressed size
   of a compressed response, and its absence treated as grounds for a stricter check of the size as
   the body is read.
8. **Operation timeout.** Enforce a wall-clock timeout on the complete fetch-and-verify operation
   for a single read. A timeout of 30 seconds is **RECOMMENDED** as a default.

An [[ref: extension]] that lets a [[ref: Log Verifier]] read a log in other ways,
such as from a local file or using another URL scheme, **MUST** define the
protections that apply to them.

### Example Log

*This section is non-normative.*

The following log has three entries, for an imaginary [[ref: extension]] that records the versions
of a policy. The entries are shown with added whitespace; in the log file, each is on one line. The
hashes and signatures are valid, so the log can be used to test an implementation. The keys are
generated from public seeds by
`examples.mjs` in the repository of this specification, so they are not safe to use for anything else.

1. The first entry sets the [[ref: parameters]] and the initial [[ref: state]] object. Its signing key
   is bound into the [[ref: SCID]], and its `nextKeyHashes` commits to the key that signs the second
   entry.

   ```json
   {
     "versionId": "1-QmQvk8ZU1NaR9TFoABWLyofmeSeqzwyXsv9SNktDJZASmP",
     "versionTime": "2026-12-01T09:00:00Z",
     "parameters": {
       "specVersion": "vh-log:1.0",
       "scid": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328",
       "nextKeyHashes": [
         "QmcLjyRLSnBiZ4cRG5Uqn44tE4YMvN3mdNx8FtV2cn2ETo"
       ]
     },
     "state": {
       "id": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328",
       "title": "Acceptable Use Policy",
       "status": "draft"
     },
     "proof": [
       {
         "type": "DataIntegrityProof",
         "cryptosuite": "eddsa-jcs-2022",
         "verificationMethod": "did:key:z6MknhDRFiMS5UUuww8zjYsUnPiVVPr9Pub2okf2mSr75gRS#z6MknhDRFiMS5UUuww8zjYsUnPiVVPr9Pub2okf2mSr75gRS",
         "created": "2026-12-01T09:00:00Z",
         "proofPurpose": "assertionMethod",
         "proofValue": "z2fK4qaXPDGNXWQstAt4EEvHw8982XwSyi7yrzDGudTmfC1C2bMwxRrSjqnFBtX4m9Z6bpE2QKgyPW3z5T5mBamxK"
       }
     ]
   }
   ```

2. The second entry changes the [[ref: state]] object. As its proof is not post-quantum, it also
   commits to a new key.

   ```json
   {
     "versionId": "2-QmdVpV27K5oAJK34pD5dBq4mWwstTwwKRPyqCfn2971g5M",
     "versionTime": "2026-12-08T09:00:00Z",
     "parameters": {
       "nextKeyHashes": [
         "QmRWaGLDaLcBj8vcnCjQN6E9HwK7evnFSPf1XHZfbxLn8T"
       ]
     },
     "state": {
       "id": "QmZjJikVmxHM9y9yDi6X8oPrKt4ABvCaE8JeiUYFVkV328",
       "title": "Acceptable Use Policy",
       "status": "approved"
     },
     "proof": [
       {
         "type": "DataIntegrityProof",
         "cryptosuite": "eddsa-jcs-2022",
         "verificationMethod": "did:key:z6MkicrwguuUihsPRccWp8gWuin8JHb3Yhg1DNzfKptWQunS#z6MkicrwguuUihsPRccWp8gWuin8JHb3Yhg1DNzfKptWQunS",
         "created": "2026-12-08T09:00:00Z",
         "proofPurpose": "assertionMethod",
         "proofValue": "z5cczwHTgtfs21SkipzBkv3DE53fgSyPo5jxuc2GN7wvA9zSHdPQYgQmMLQyQoUiG7ZqpXDDvSfk4mXfDTCfebv37"
       }
     ]
   }
   ```

3. The third entry changes only the [[ref: parameters]], so it has no `state` property. The
   [[ref: state]] object from the second entry remains in effect.

   ```json
   {
     "versionId": "3-QmNrakes74ktCTBpdTgmWfXAVdc2nkNSodgTCxYx12kdqm",
     "versionTime": "2026-12-15T09:00:00Z",
     "parameters": {
       "nextKeyHashes": [
         "QmXi4gkVZFfxEWLxzMWhdKoW6T3a9sxUG4qLx2DFuZqVqg"
       ],
       "ttl": 86400
     },
     "proof": [
       {
         "type": "DataIntegrityProof",
         "cryptosuite": "eddsa-jcs-2022",
         "verificationMethod": "did:key:z6MkvGNckuvmyCBqjLoneYnVNgQj6bUkfFWZkhygX9saJ3Ub#z6MkvGNckuvmyCBqjLoneYnVNgQj6bUkfFWZkhygX9saJ3Ub",
         "created": "2026-12-15T09:00:00Z",
         "proofPurpose": "assertionMethod",
         "proofValue": "z5conTEiKvf89yxverSWXTPSYZhV92Q4M1zP8abxokHwmzeR5bSDmB9kPijPJbKoQvosaLVnsxidztyLxvLGZMwxv"
       }
     ]
   }
   ```
