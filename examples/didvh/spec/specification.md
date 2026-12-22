## `did:vh` DID Method Specification

### Conformance

As well as sections marked as non-normative, all examples and notes in this
specification are non-normative. Everything else in this specification is
normative.

The key words **MAY**, **MUST**, **MUST NOT**, **NOT REQUIRED**,
**RECOMMENDED**, **REQUIRED**, **SHOULD**, and **SHOULD NOT** in this
specification are to be interpreted as described in BCP 14 [[spec:RFC2119]]
[[spec:RFC8174]] when, and only when, they appear in all capitals, as shown
here.

A `did:vh` [[ref: DID Log]] **MUST** be created, updated and verified as defined
in VH Log [[spec:vhlog]], together with the additional rules in this
specification. A [[ref: DID resolver]] **MUST** implement VH Log as a [Log
Verifier](../../next/#term:log-verifier).

### Relationship to VH Log

VH Log requires an [[ref: extension]] to define six things ([What an Extension
Defines](../../next/#what-an-extension-defines)). `did:vh` defines them as
follows:

| VH Log requires | `did:vh` defines |
| --------------- | ---------------- |
| The [[ref: state]] object | A [[ref: DIDDoc]] whose `id` is the DID. See [The DID Log](#the-did-log). |
| The log identifier | The DID, `did:vh:<SCID>`. See [Method-Specific Identifier](#method-specific-identifier). |
| Obtaining the log | The client passes the log, or a reference to it, in [resolution options](#didvh-resolution-options). |
| The specification version parameter | `method`, with values such as `did:vh:1.0`. See [The `method` Parameter](#the-method-parameter). |
| The read interface | DID Resolution [[spec:DID-RESOLUTION]]. See [Read (Resolve)](#read-resolve). |
| The result for a deactivated log | No [[ref: DIDDoc]] is returned. See [Deactivate (Revoke)](#deactivate-revoke). |

It also uses some of the things VH Log permits an [[ref: extension]] to define:
the file names `did.jsonl` and `did-witness.json`, resolution options and result
items of its own, references to log resources, and its own terms. `did:vh` does
not define a combined result, larger size limits, additional algorithms or
additional [[ref: parameters]].

`did:vh` uses the following terms in place of those of VH Log:

| VH Log term | `did:vh` term |
| ----------- | ------------- |
| [Log Controller](../../next/#term:log-controller) | [[ref: DID Controller]] |
| [Log Verifier](../../next/#term:log-verifier) | [[ref: DID resolver]] |
| [log](../../next/#term:log) | [[ref: DID Log]] |
| [Read and Verify](../../next/#read-and-verify) | resolve |
| [Read Options](../../next/#read-options) | resolution options |
| [Read Result](../../next/#read-result) | DID Resolution Metadata and DID Document Metadata |
| [`invalidLog`](../../next/#error-conditions) | `invalidDid` |
| `includeLog` read option | `includeDidLog` resolution option |
| `log` and `witnessProofs` result items | `didLog` and `didWitness` |

### Relationship to `did:webvh`

`did:vh` is derived from the `did:webvh` DID method [[spec:didwebvh]], whose log
mechanism VH Log generalises. The differences are:

| | `did:webvh` | `did:vh` |
|---|---|---|
| DID | `did:webvh:<SCID>:<domain>[:<path>]` | `did:vh:<SCID>` |
| Locating the [[ref: DID Log]] | DID-to-HTTPS transformation | Passed to the [[ref: DID resolver]] in [resolution options](#didvh-resolution-options), after the client [sources it](#sourcing-the-did-log) |
| `method` values | `did:webvh:1.0`, `did:webvh:2.0` (draft) | `did:vh:1.0` |
| `portable` parameter | Optional | Not used — the DID never changes |
| Parallel `did:web` | Optional | Not applicable |

Implementations of `did:webvh` can support `did:vh` by replacing the
DID-to-HTTPS transformation with the [resolution
options](#didvh-resolution-options) defined here and dropping the features that
depend on a web location.

### Target System

`did:vh` does not have a single target system. A [[ref: DID Log]] can be held by
any system that can store and return a file: a web server, a [[ref: watcher]], a
database or registry, a distributed ledger, or the wallets of the parties that use
the DID. The [[ref: SCID]] and the verifiable history make the [[ref: DID Log]]
verifiable no matter which of those systems it was obtained from.

### Method Name

The namestring that identifies this DID method is: `vh`. A DID that uses this
method **MUST** begin with the prefix `did:vh:`. Per the DID specification, the
prefix **MUST** be in lowercase.

### Method-Specific Identifier

Every `did:vh` DID **MUST** conform to the DID Syntax ABNF Rules in
[[spec:DID-CORE]] Section 3.1. The `did:vh` method-specific identifier is the
[[ref: SCID]] of the [[ref: DID Log]], and nothing else. It is the log identifier,
as VH Log uses the term.

A `did:vh` DID **MUST** conform to the following ABNF [[spec:RFC5234]]:

```abnf
vh-did      = "did:vh:" scid
scid        = 46base58-char
base58-char = %x31-39 / %x41-48 / %x4A-4E / %x50-5A / %x61-6B / %x6D-7A
              ; the base58btc alphabet: 1-9, A-Z except I and O,
              ; a-z except l
```

The `scid` production is the base58btc-encoded SHA-256 multihash defined in
[SCID Generation and Verification](../../next/#scid-generation-and-verification).
It is case-sensitive: two `did:vh` DIDs are the same DID if and only if they are
identical character for character. The `{SCID}` placeholder used during creation
is not a conforming `scid`.

A `did:vh` DID URL **MUST** conform to the DID URL Syntax ABNF Rules in
[[spec:DID-CORE]] Section 3.2, and its contained DID **MUST** conform to the rule
above. `did:vh` defines the DID URL query parameters described in [Reading
`did:vh` DID URLs](#reading-didvh-did-urls).

::: example
A `did:vh` DID, and DID URLs using the `src` and `versionNumber` query parameters,
and a fragment:

```text
did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ
did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ?src=https://example.com/dids/issuer
did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ?versionNumber=3
did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ#key-1
```
:::

::: warning
Verifying a `did:vh` DID ensures cryptographic validity, but that does not imbue
"trust" in the identifier itself. Trust in a `did:vh` DID comes from external
sources, such as verifiable credentials issued by trusted parties or trust
registries.
:::

### The DID Log

A `did:vh` [[ref: DID Log]] is a VH Log log, with the following additional rules:

1. The `state` of each [[ref: log entry]] that has one **MUST** be a
   [[ref: DIDDoc]]. Its top-level `id` **MUST** be exactly `did:vh:` followed by
   the `scid` [[ref: parameter]] of the first entry. It **MUST NOT** contain a DID
   URL path, query or fragment. An entry that does not meet this rule fails
   verification, as a `state` that does not pass the checks of the
   [[ref: extension]] ([Processing the Log](../../next/#processing-the-log), step
   6).
2. Other [[ref: DIDDoc]] checks **SHOULD** be performed when the
   [[ref: DIDDoc]] is created or updated.
3. When stored as a file, the log file **SHOULD** be named `did.jsonl`, and
   the [witness proofs file](../../next/#the-witness-proofs-file)
   `did-witness.json`. They **MUST** have those names at a location named by a
   [`src` DID URL parameter](#the-src-did-url-parameter).
4. `did:vh` uses the size limits of VH Log ([The VH Log
   File](../../next/#the-vh-log-file)).

As VH Log permits, an entry after the first can leave out `state`. The
[[ref: DIDDoc]] of that version is then the same as that of the previous one.

<a id="note-did-scid-vh-diddoc-id"></a>

::: note
**Future use by `did:scid:vh`.** The `id` of every [[ref: DIDDoc]] in the
[[ref: DID Log]] is the `did:vh` DID. If `did:scid:vh` evolves to use the
`did:vh` format (see [Relationship to `did:scid`](#relationship-to-didscid)), the
`id` of each [[ref: DIDDoc]] in a `did:scid:vh` log would be the `did:scid:vh`
DID. A later version of `did:vh` is expected to define that case.
:::

::: example

**Examples of log entries that fail verification under `did:vh`, but not under VH
Log alone.** The [VH Log File](../../next/#the-vh-log-file) has examples of
entries that fail under any [[ref: extension]].

1. **`state.id` is not the DID.** The first entry has `parameters.scid:
   "Qm111..."`, and an entry has `state.id: "did:vh:Qm222..."`,
   `"did:vh:Qm111...?src=https://example.com"` or
   `"did:webvh:Qm111...:example.com"`.
2. **`portable` parameter present.** An entry includes `"portable": true`.
   `portable` is not a `did:vh` [[ref: parameter]].
3. **`specVersion` present.** An entry includes `"specVersion": "vh-log:1.0"`.
   `did:vh` designates `method` as its specification version parameter.
4. **Malformed `method` value.** The first entry has `parameters.method:
   "did:vh:1.0-rc1"`, `"did:vh:01.0"`, `"did:webvh:1.0"` or `"vh-log:1.0"`.

:::

### The `method` Parameter

`did:vh` designates `method` as its [specification version
parameter](../../next/#the-specification-version-parameter), in place of
`specVersion`. All the rules VH Log defines for `specVersion` apply to `method`,
with values that begin with `did:vh:` in place of `vh-log:`.

The acceptable values are:

- `did:vh:1.0` — implies VH Log specification version `vh-log:1.0`. The
  permitted hash algorithms and [[ref: Data Integrity]] cryptosuites are exactly
  those of `vh-log:1.0`.

`did:vh` defines no other [[ref: parameters]]. An entry whose `parameters`
include a property VH Log does not define, such as the `did:webvh` `portable`
parameter, fails verification, as defined in [Extension-defined
Parameters](../../next/#extension-defined-parameters).

::: example
The `parameters` of the first entry of a `did:vh` [[ref: DID Log]]:

```json
{
  "method": "did:vh:1.0",
  "scid": "{SCID}",
  "nextKeyHashes": [
    "QmZreDcjvWEpyRFznQeExWNCsvMLk5i59AcRJJuQC8UodJ"
  ]
}
```
:::

### DID Method Operations

#### Create (Register)

A `did:vh` DID is created as defined in [Create](../../next/#create), with the
following choices:

1. **The log identifier** is the literal string `did:vh:{SCID}`. Unlike
   `did:webvh`, no domain name or path follows the placeholder: the location
   where the [[ref: DID Log]] will be kept is not part of the DID.
2. **The authorization keys** that sign entries **SHOULD NOT** also be used in
   the [[ref: DIDDoc]]. A key that authorizes updates stops being usable once a
   new `nextKeyHashes` that does not list it takes effect, and publishing it in
   the [[ref: DIDDoc]] exposes it to the [post-quantum
   attacks](../../next/#post-quantum-attacks) that committing to the next keys by
   hash otherwise mitigates.
3. **The initial [[ref: state]] object** is the initial [[ref: DIDDoc]]. Its `id`
   **MUST** be `did:vh:{SCID}`, and every other absolute reference to the DID in
   it **MUST** use the same form with the placeholder (for example,
   `did:vh:{SCID}#key-1`).
4. **Publishing** the log means making it available through the
   [[ref: DID Log sources]] that the parties who will resolve the DID will use:
   giving it to a peer, sending it to [[ref: watchers]], publishing it at one or
   more web locations, or storing it where the ecosystem expects to find it. A
   [[ref: DID Controller]] **MUST** make the log available through at least one
   source that those parties can use. See [Sourcing the DID
   Log](#sourcing-the-did-log).

#### Read (Resolve)

A `did:vh` [[ref: DID resolver]] implements the `resolve` function defined in
[[spec:DID-RESOLUTION]]:

```text
resolve(did, resolutionOptions) →
   « didResolutionMetadata, didDocument, didDocumentMetadata »
```

The `did` input is the DID itself, which says nothing about where the
[[ref: DID Log]] is. The client therefore passes the [[ref: DID Log]], and the
witness proofs file if [[ref: witnesses]] are in use, in `resolutionOptions`:
directly, or by reference, in which case the [[ref: DID resolver]] first retrieves
the files. The [[ref: DID resolver]] does not discover the [[ref: DID Log]]. How a
client sources it is described in [Sourcing the DID Log](#sourcing-the-did-log).

##### `did:vh` Resolution Options

A `did:vh` [[ref: DID resolver]] recognises the following options in
`resolutionOptions`. Those marked "VH Log" are the [read
options](../../next/#read-options) of VH Log, with the meaning defined there. The
others are `did:vh`-specific, and are to be registered in
[[spec:DID-EXTENSION-RESOLUTION]].

| Option | Value | Purpose |
|---|---|---|
| `didLog` | String | The complete [[ref: DID Log]], in [JSON Lines](../../next/#log-file-format) format. |
| `didWitness` | JSON array | The content of the witness proofs file. |
| `srcLog` | String | A reference to the [[ref: DID Log]] file. See [The `srcLog` and `srcWitness` Options](#the-srclog-and-srcwitness-options). |
| `srcWitness` | String | A reference to the witness proofs file. |
| `versionId`, `versionTime`, `versionNumber` | As in VH Log | VH Log. Select a version. `versionId` and `versionTime` are also defined in [[spec:DID-RESOLUTION]]. |
| `checkWatchers`, `extraWatchers`, `minCopies` | As in VH Log | VH Log. Compare the log with other copies. |
| `includeDidLog` | Boolean | VH Log `includeLog`. Return the verified files in the `didLog` and `didWitness` [metadata](#did-resolution-metadata). |

The following rules apply to the options, in addition to those of VH Log:

- Exactly one of `didLog` and `srcLog` **MUST** be given.
- At most one of `didWitness` and `srcWitness` **MAY** be given.
- A [[ref: DID resolver]] **MUST** support files passed directly. It **MAY**
  decline to retrieve from `srcLog` and `srcWitness` references, based on its
  policy, and then **MUST** return the `featureNotSupported` error.
- A malformed option, or a violation of these rules, **MUST** cause the
  `invalidOptions` error.

::: example
Passing the files directly, resolving version 2:

```json
{
  "did": "did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ",
  "resolutionOptions": {
    "didLog": "{\"versionId\":\"1-Qm...\",...}\n{\"versionId\":\"2-Qm...\",...}\n",
    "didWitness": [ { "versionId": "2-Qm...", "proof": [ ... ] } ],
    "versionNumber": 2
  }
}
```

Passing the files by reference to a web location, and checking the log against
two of the DID's listed [[ref: watchers]]:

```json
{
  "did": "did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ",
  "resolutionOptions": {
    "srcLog": "https://example.com/dids/issuer/did.jsonl",
    "srcWitness": "https://example.com/dids/issuer/did-witness.json",
    "checkWatchers": 2,
    "minCopies": 2
  }
}
```
:::

###### The `srcLog` and `srcWitness` Options

Each of `srcLog` and `srcWitness` names a file, not a directory: the
[[ref: DID resolver]] retrieves exactly the resource named. The file names
`did.jsonl` and `did-witness.json` are therefore not required, and the two files
need not be in the same place.

Each value **MUST** be an absolute URL [[spec:RFC3986]], and its scheme determines
the kind of reference:

- `https`, or `http` with a loopback host: a [web location](#web-locations).
- `file`: a [local file](#local-files) [[spec:RFC8089]].
- Any other scheme: an [other scheme](#other-schemes) reference, such as `ipns`.

A value that is not an absolute URL, or that is not valid for its kind, **MUST**
cause the `invalidOptions` error. If the [[ref: DID Log]] is not found at
`srcLog`, the result is the `notFound` error.

The [[ref: DID resolver]] retrieves the witness proofs file from `srcWitness`
only if the active [[ref: parameters]] require [[ref: witnesses]], and **MUST
NOT** treat an unneeded `srcWitness` as an error. When the file is needed but
was not passed or not found, the [[ref: DID resolver]] proceeds as if it contained
no proofs, as defined in [Verifying Witness
Proofs](../../next/#verifying-witness-proofs).

A reference is not authoritative, and says nothing about who controls the DID.
[[ref: DID resolvers]] and their clients **MUST NOT** treat a `srcLog` or
`srcWitness` reference, or a `src` DID URL parameter, as evidence of an
association between the DID and the owner of the location.

###### Web Locations

A web location reference is the URL of a file on a web server, such as
`https://example.com/dids/issuer/did.jsonl`. It is retrieved as defined in
[Retrieving over HTTPS](../../next/#retrieving-over-https), with the following
additional rules:

- The value **MUST** have a non-empty path and **MUST NOT** include a fragment.
  It **MAY** include a port and a query, such as a signed URL or a
  [[ref: watcher]] operation.
- For `https`, the host **MUST** be a domain name, not an IP address. An
  internationalised domain name **MUST** be converted to A-labels [[spec:RFC5891]]
  before retrieval.
- Each path segment, once percent-decoded, **MUST NOT** be `.` or `..`, and
  **MUST NOT** contain `/`, `\` or NUL.
- An `http` reference with a loopback host (`localhost`, `127.0.0.0/8` or
  `[::1]`) is a *loopback reference*, for development and testing. The rules of
  [Retrieving over HTTPS](../../next/#retrieving-over-https) to use HTTPS and to
  reject loopback hosts do not apply to it. A [[ref: DID resolver]] that accepts
  requests from other systems **MUST NOT** retrieve from a loopback reference, and
  **MUST** return the `invalidOptions` error. An `http` reference with any other
  host **MUST** cause the `invalidOptions` error.

###### Local Files

A local file reference is a `file:` URL [[spec:RFC8089]] naming a file on the
system where the [[ref: DID resolver]] runs, for a [[ref: DID resolver]] used as a
library or tool by a client on the same system, such as a wallet.

- It **MUST** have an absolute path, an empty host or the host `localhost`, and no
  query or fragment. Each path segment, once percent-decoded, **MUST NOT** be `.`
  or `..`, and **MUST NOT** contain `/`, `\` or NUL.
- A file that does not exist or cannot be read is treated as not found. Its
  content is treated exactly as if it had been passed directly.
- A [[ref: DID resolver]] that accepts requests from other systems **MUST NOT**
  read local files, and **MUST** return the `invalidOptions` error for a local
  file reference.

###### Other Schemes

A [[ref: DID resolver]] **MAY** support references using other URL schemes that
name a file, such as `ipns` or `ipfs`. Such a reference **MUST NOT** include a
fragment, and the [[ref: DID resolver]] **MUST** retrieve the resource the URL
names, without changing its path. A [[ref: DID resolver]] that does not support
the scheme **MUST** return the `featureNotSupported` error. As VH Log requires,
the [[ref: DID resolver]] **MUST** apply protections equivalent to those of
[Retrieving over HTTPS](../../next/#retrieving-over-https), including to any
gateway it uses.

##### Resolution Algorithm

To resolve a `did:vh` DID, a [[ref: DID resolver]] **MUST** carry out [Read and
Verify](../../next/#read-and-verify), with the following steps in place of its
steps 1 and 2:

1. **The DID.** The `did` input **MUST** conform to the ABNF in
   [Method-Specific Identifier](#method-specific-identifier); if it does not,
   return the `invalidDid` error.
2. **The options.** Validate the `resolutionOptions` as defined in [`did:vh`
   Resolution Options](#didvh-resolution-options).
3. **Getting the log.** Use the `didLog` value, or retrieve the log from the
   `srcLog` reference. When the witness proofs file is needed, use the
   `didWitness` value, or retrieve the file from the `srcWitness` reference.

In [Processing the Log](../../next/#processing-the-log), the [[ref: SCID]] of the
first entry **MUST** equal the [[ref: SCID]] in the `did` input, and the `state` of
every entry **MUST** meet the rules in [The DID Log](#the-did-log), including in
every copy retrieved with `checkWatchers` or `extraWatchers`.

The result is returned as defined in [DID Resolution
Metadata](#did-resolution-metadata), with the [[ref: DIDDoc]] of the selected
version as the `didDocument`.

##### DID Resolution Metadata

The items of the VH Log [Read Result](../../next/#read-result) that describe the
log — `versionId`, `versionTime`, `created`, `updated`, `scid`, `deactivated`,
`ttl`, `heartbeat`, `heartbeatDeadline`, `witness` and `watchers` — describe the DID, and **SHOULD** be
returned in the DID Document Metadata:

```json
{
  "versionId": "1-QmRRaLXwc6BjBuBPosSupJwEQ8w9f3znP7yfbpGfwcnLr6",
  "versionTime": "2026-01-23T04:12:36Z",
  "created": "2026-01-23T04:12:36Z",
  "updated": "2026-01-23T04:12:36Z",
  "scid": "QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisdWM1p",
  "deactivated": false,
  "ttl": 3600,
  "witness": { ... },
  "watchers": [ ... ]
}
```

The items that describe the resolution — `copies`, `warnings`, and the
`log` and `witnessProofs` items, named `didLog` and `didWitness` — are returned in
the `didResolutionMetadata`. `didLog` is a [[ref: JSON Lines]] string, and
`didWitness` a JSON array, in the same form as the resolution options of the same
names, so the files returned can be passed unchanged to a later resolution, to
another party, or to a [[ref: watcher]].

When resolution fails, the `error` property of the `didResolutionMetadata`
**MUST** be set to the error that corresponds to the VH Log [error
condition](../../next/#error-conditions), and [[ref: DID resolvers]] **SHOULD**
include "Problem Details" [[spec:rfc9457]] in a `problemDetails` property:

| VH Log error condition | `did:vh` error | Source |
| ---------------------- | -------------- | ------ |
| `invalidLog` | `invalidDid` | [[spec:DID-EXTENSION-RESOLUTION]] |
| `invalidOptions` | `invalidOptions` | [[spec:DID-EXTENSION-RESOLUTION]] |
| `notFound` | `notFound` | [[spec:DID-EXTENSION-RESOLUTION]] |
| `featureNotSupported` | `featureNotSupported` | [[spec:DID-EXTENSION-RESOLUTION]] |
| `logForked` | `logForked` | `did:vh`, to be registered |
| `insufficientCopies` | `insufficientCopies` | `did:vh`, to be registered |

```json
"didResolutionMetadata": {
  "error": "invalidDid",
  "problemDetails": {
    "type": "https://w3id.org/security#INVALID_CONTROLLED_IDENTIFIER_DOCUMENT_ID",
    "title": "The resolved DID is invalid.",
    "detail": "The SCID in state.id of entry 3 does not match the SCID of the DID."
  }
}
```

##### Reading `did:vh` DID URLs

The `src`, `versionId`, `versionTime` and `versionNumber` DID URL query
parameters can be used with a `did:vh` DID. The other resolution options
**MUST NOT** be used as DID URL query parameters.

When a `did:vh` DID URL is dereferenced, the DID URL dereferencer (the client of
the [[ref: DID resolver]]):

- **SHOULD** pass a `versionId`, `versionTime` or `versionNumber` parameter as the
  resolution option of the same name.
- **MAY** apply its own policy to a valid `src` value, such as using it only if it
  names a location the dereferencer trusts. If it uses the value, it derives the
  file URLs as defined below and passes them in `srcLog` and `srcWitness`, or
  retrieves the files itself and passes them in `didLog` and `didWitness`.

The `src` parameter never changes which version is returned.

###### The `src` DID URL Parameter

The `src` ("source") DID URL parameter names the location where `did.jsonl` and,
if [[ref: witnesses]] are active, `did-witness.json` are published. It is
equivalent to the `src` parameter of
[`did:scid`](https://lf-toip.atlassian.net/wiki/spaces/HOME/pages/88572360/DID+SCID+Method+Specification)
when its value is an `https` URL.

- It **MUST** be percent-encoded as a query parameter value [[spec:RFC3986]], and
  a DID URL **MUST NOT** include more than one. The dereferencer **MUST**
  percent-decode it once before validating it.
- Its value **MUST** be an absolute URL with no query or fragment, using the
  `https` scheme or another scheme with hierarchical paths (such as `ipns`). An
  `https` value **MUST** meet the requirements for an `https` [web
  location](#web-locations), except that its path **MAY** be empty.
- It **MUST NOT** be a `file:` URL or an `http` URL. A DID URL can come from an
  untrusted party, who could otherwise make a [[ref: DID resolver]] read local
  files or send requests on its own host.
- The dereferencer **MUST** return the `invalidDidUrl` error for a `src` value
  that does not meet these requirements.

To derive the `srcLog` and `srcWitness` values, the dereferencer removes any
trailing `/` from the `src` value, and appends `/did.jsonl` and
`/did-witness.json`, respectively. No `/.well-known/` location is used.

::: example
`https://example.com/dids/issuer` --> `https://example.com/dids/issuer/did.jsonl`

`ipns://k51qzi5uqu5d.../dids/issuer` --> `ipns://k51qzi5uqu5d.../dids/issuer/did.jsonl`
:::

#### Update (Rotate)

A `did:vh` DID is updated as defined in [Update](../../next/#update). The top-level
`id` of the [[ref: DIDDoc]] **MUST** remain `did:vh:<SCID>`. Publishing the update
means making the updated [[ref: DID Log]] available through every
[[ref: DID Log source]] where the [[ref: DID Controller]] previously made the log
available.

##### Applying Peer-to-Peer Updates

When [[ref: DID Logs]] are exchanged [peer-to-peer](#peer-to-peer-exchange), an
update can carry only the new entries. A party that receives new entries for a
[[ref: DID Log]] it holds **MUST** apply them as follows:

1. Skip any received entry whose `versionId` is identical to that of an entry it
   already holds. If a received entry has the same version number as a held entry
   but a different `versionId`, the update is duplicitous and **MUST** be
   rejected.
2. Append the remaining entries, in order, to a copy of the held
   [[ref: DID Log]].
3. Resolve the DID with that copy as `didLog`, the received witness proofs file
   (or, if none was received, the held one) as `didWitness`, and the `versionId`
   of the last appended entry as `versionId`.
4. If resolution succeeds, replace the held files with those used in step 3.
   Otherwise, reject the update and keep the held files unchanged.

A party **SHOULD** keep a rejected update as evidence of duplicity. Because each
[[ref: entry hash]] covers the previous entry's `versionId`, an appended entry
verifies only if it continues from the last held entry, so no second copy of the
log is needed.

#### Deactivate (Revoke)

A `did:vh` DID is deactivated as defined in [Deactivate](../../next/#deactivate),
or by a missed [heartbeat](../../next/#heartbeat). As [[spec:DID-CORE]] requires,
once a DID is deactivated, a [[ref: DID resolver]] **MUST NOT** return the
[[ref: DIDDoc]] of the deactivating entry or of the last on-time entry, and
**MUST** include `"deactivated": true` in the DID Document Metadata. An earlier
version can still be resolved with the `versionId`, `versionTime` or
`versionNumber` options, also with `"deactivated": true`.

A [[ref: DID Controller]] that wants the final [[ref: DIDDoc]] to remain
resolvable can instead set `nextKeyHashes` to `[]`, as described in VH Log.

### Sourcing the DID Log

*This section is non-normative.*

Before calling `resolve`, a client *sources* the [[ref: DID Log]]: it obtains the
files and passes them in `didLog` and `didWitness`, or learns where they are
stored and passes references in `srcLog` and `srcWitness`. Each place a client can
source the log from is a [[ref: DID Log source]]. A log from any source is
verified in exactly the same way.

- **Known in context.** A protocol that carries a DID, such as a credential or
  presentation exchange, also carries the log or its location. An ecosystem
  operates a registry of its participants' logs. The client kept the files from an
  earlier resolution, as returned with `includeDidLog`. Or the client received a
  DID URL with a [`src` parameter](#the-src-did-url-parameter).
- **From watchers.** Because a `did:vh` DID is its [[ref: SCID]], a client that
  knows of a [[ref: watcher]] holding the DID can retrieve the log with `GET
  <WATCHER URL>/log?scid=<SCID>`, and the witness proofs file with `GET
  <WATCHER URL>/witness?scid=<SCID>` ([Watcher HTTP API
  Operations](../../next/#watcher-http-api-operations)). It can pass the files
  directly, or pass the operation URLs as `srcLog` and `srcWitness`.
- <span id="peer-to-peer-exchange"></span>**Peer-to-peer exchange.** Two or more
  parties exchange their [[ref: DID Logs]] directly, in the manner of `did:peer`
  [[spec:DID-PEER]], keeping all the features of VH Log, including key rotation.
  The [[ref: DID Controller]] first sends the complete log, and then either the
  complete log or just the new entries with each update, which the other parties
  apply as defined in [Applying Peer-to-Peer
  Updates](#applying-peer-to-peer-updates).
- **From a web location.** A client that learns a web location where the log is
  published passes it by reference, or retrieves the files itself.

A [[ref: DID Controller]] can advertise where current copies are kept, using the
`watchers` [[ref: parameter]], and `alsoKnownAs` entries in the [[ref: DIDDoc]]
that are `did:vh` DID URLs with a `src` parameter:

```json
"alsoKnownAs": [
  "did:vh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ?src=https://example.com/dids/issuer"
]
```

Both are available only after the DID has been resolved at least once, so they
serve to check for newer entries rather than to source the log in the first place.

#### Log Freshness and Duplicity

A `did:vh` [[ref: DID Log]] has no authoritative location, so a client cannot know
from the log alone whether newer entries exist elsewhere (staleness), or whether
the [[ref: DID Controller]] has given different parties different extensions of
the log (duplicity). A client that needs the current version sources the log from
a source expected to be current, such as a [[ref: watcher]], and can have the
[[ref: DID resolver]] compare copies with the `checkWatchers`, `extraWatchers` and
`minCopies` options, as defined in [Comparing Copies of a
Log](../../next/#comparing-copies-of-a-log). [[ref: DID Controllers]] of DIDs that
many parties rely on are encouraged to use [[ref: witnesses]], a `heartbeat` and
[[ref: watchers]], and relying parties to use [[ref: watchers]] they choose
themselves.

### Watchers

`did:vh` uses the [[ref: watchers]] of VH Log, and their [HTTP API
Operations](../../next/#watcher-http-api-operations), with the following changes:

- The `POST /log` and `POST /witness` notifications name the DID with a `did`
  query parameter in place of `id`, as `did:webvh` does.
- A `POST <WATCHER URL>/log?did=<DID URL>` notification whose DID URL includes a
  `src` parameter prompts the [[ref: watcher]] to retrieve the files from the
  location `src` names, as defined in [The `src` DID URL
  Parameter](#the-src-did-url-parameter). Otherwise, the request body carries the
  complete [[ref: DID Log]].

### Relationship to `did:scid`

The proposed
[`did:scid`](https://lf-toip.atlassian.net/wiki/spaces/HOME/pages/88572360/DID+SCID+Method+Specification)
metamethod defines location-independent DIDs. Its `did:scid:vh` format is
comparable to `did:vh`, which adopts its `src` DID URL query parameter. In `did:vh`
the specification version is carried in the `method` [[ref: parameter]] rather
than in the DID, and `src` carries only a URL. Because the DID string is part of
the input to the [[ref: SCID]], a `did:vh`, a `did:scid:vh` and a `did:webvh` DID
can never share a [[ref: DID Log]].
