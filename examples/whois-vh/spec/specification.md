## whois-vh Specification

### Conformance

As well as sections marked as non-normative, all examples and notes in this
specification are non-normative. Everything else in this specification is
normative.

The key words **MAY**, **MUST**, **MUST NOT**, **NOT REQUIRED**,
**RECOMMENDED**, **REQUIRED**, **SHOULD**, and **SHOULD NOT** in this
specification are to be interpreted as described in BCP 14 [[spec:RFC2119]]
[[spec:RFC8174]] when, and only when, they appear in all capitals, as shown
here.

A whois-vh log **MUST** be created, updated and verified as defined in VH Log
[[spec:vhlog]], together with the additional rules in this specification.

### Overview

*This section is non-normative.*

1. The controller of a DID (the *subject*) creates a VH Log log, the
   *whois log*. It is the [[ref: Log Controller]] of the log.
2. It adds a [`WhoisVH` service](#the-whoisvh-service) to the subject's
   DIDDoc, naming the log by its [[ref: SCID]] and saying where it is published.
3. Each [[ref: state]] object in the log is a [whois
   presentation](#the-whois-presentation): a Verifiable Presentation held and
   signed by the subject, containing the credentials about the subject that the
   controller chooses to present. To change what it presents, the controller adds
   an entry with a new presentation.
4. A relying party that wants to know about the subject resolves the DID, finds
   the service, reads and verifies the log, and gets the presentation of the
   latest version, or of the version active at a time it chooses. It then
   decides for itself which credentials, and which issuers, matter to it.

### Relationship to VH Log

VH Log requires an [[ref: extension]] to define six things ([What an Extension
Defines](../../next/#what-an-extension-defines)). whois-vh defines them as
follows:

| VH Log requires | whois-vh defines |
| --------------- | ---------------- |
| The [[ref: state]] object | A [whois presentation](#the-whois-presentation). |
| The log identifier | `whois-vh:<SCID>`. See [The Log Identifier](#the-log-identifier). |
| Obtaining the log | From the location named in the subject's [`WhoisVH` service](#the-whoisvh-service), or from a [[ref: watcher]]. |
| The specification version parameter | `specVersion`, as defined by VH Log. |
| The read interface | A [whois read](#reading-a-whois-log) of a DID, and the `/whois` DID URL path. |
| The result for a deactivated log | No presentation is returned. See [Deactivation](#deactivation). |

whois-vh uses the terms of VH Log. It names the log file `whois.jsonl` and the
[witness proofs file](../../next/#the-witness-proofs-file) `whois-witness.json`.
It defines no additional [[ref: parameters]] or algorithms, uses the size limits
of VH Log, and returns the [[ref: state]] object of the selected version, not a
[combined result](../../next/#combined-results): a relying party needs only the
credentials presented at one time.

### The Log Identifier

The identifier of a whois log is the string `whois-vh:` followed by the
[[ref: SCID]] of the log:

```abnf
whois-vh-id = "whois-vh:" scid
scid        = 46base58-char
base58-char = %x31-39 / %x41-48 / %x4A-4E / %x50-5A / %x61-6B / %x6D-7A
```

The log identifier does not appear in the log. When the log is created, the
`{SCID}` placeholder is not needed in the [[ref: state]] object.

### The Whois Presentation

The `state` of each [[ref: log entry]] that has one **MUST** be a *whois
presentation*: a Verifiable Presentation [[spec:VC-DATA-MODEL-2.0]] that meets the
following rules. An entry whose `state` does not meet the rules marked
*(structural)* fails verification, as defined in step 6 of [Processing the
Log](../../next/#processing-the-log).

1. *(structural)* It **MUST** conform to [[spec:VC-DATA-MODEL-2.0]], with
   `VerifiablePresentation` in its `type`.
2. *(structural)* Its `holder` **MUST** be the subject DID: the DID whose
   DIDDoc has the [`WhoisVH` service](#the-whoisvh-service) that names the
   log. The `holder` of every whois presentation in a log **MUST** be the same.
3. *(structural)* It **MUST** include `verifiableCredential`, an array that **MAY**
   be empty. An empty array means that the subject presents no credentials.
4. *(structural)* The `credentialSubject.id` of each credential in it **MUST** be
   the subject DID, or an identifier listed in the `alsoKnownAs` property of the
   subject's DIDDoc. For an enveloped credential, the rule applies to the
   credential it contains.
5. It **MUST** be secured by a [[ref: Data Integrity]] proof with a
   `proofPurpose` of `authentication`, whose `verificationMethod` is a
   verification method of the subject DID listed in the `authentication`
   relationship of the subject's DIDDoc, as resolved for the `versionTime` of the
   [[ref: log entry]]. This rule is checked when the presentation is returned, as
   defined in [Reading a Whois Log](#reading-a-whois-log).

A whois presentation **SHOULD NOT** include a `challenge` or `domain` in its
proof, since it is presented to every relying party.

The keys that sign [[ref: log entries]] are separate from those of the subject
DID, although a controller **MAY** use the same keys for both.

::: note
The proof on the presentation binds its content to the subject DID. The proofs on
the [[ref: log entry]] bind the presentation into the history. Both are needed: the
first shows that the subject presented the credentials, and the second that this
presentation is the one in effect at the entry's `versionTime`, and that no other
was in effect in between.
:::

::: example
A whois presentation, shortened:

```json
{
  "@context": ["https://www.w3.org/ns/credentials/v2"],
  "type": ["VerifiablePresentation"],
  "holder": "did:webvh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ:example.com",
  "verifiableCredential": [
    {
      "@context": ["https://www.w3.org/ns/credentials/v2"],
      "type": ["VerifiableCredential", "BusinessRegistrationCredential"],
      "issuer": "did:webvh:QmRegistry...:registry.example.gov",
      "credentialSubject": {
        "id": "did:webvh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ:example.com",
        "legalName": "Example Mining Ltd."
      },
      "proof": { "type": "DataIntegrityProof", "...": "..." }
    }
  ],
  "proof": {
    "type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "authentication",
    "verificationMethod": "did:webvh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ:example.com#key-1",
    "proofValue": "z..."
  }
}
```
:::

### The `WhoisVH` Service

The controller of the subject DID links the DID to its whois log by adding a
service of type `WhoisVH` to the subject's DIDDoc [[spec:DID-CORE]]. A DIDDoc
**MUST NOT** have more than one `WhoisVH` service. Its `serviceEndpoint` **MUST**
be a map with the following properties:

- `log` — **REQUIRED**. The [log identifier](#the-log-identifier) of the whois
  log.
- `src` — **OPTIONAL**. An `https` URL naming the location where the log is
  published. The log file is at `<src>/whois.jsonl` and the witness proofs file
  at `<src>/whois-witness.json`, after any trailing `/` is removed from `src`.

```json
{
  "id": "did:webvh:QmfGEUAcMpzo25kF2Rhn8L5FAXysfGnkzjwdKoNPi615XQ:example.com#whois-vh",
  "type": "WhoisVH",
  "serviceEndpoint": {
    "log": "whois-vh:QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisdWM1p",
    "src": "https://example.com/whois"
  }
}
```

The link is two-way. The service names the log by its [[ref: SCID]], so a log at
the location, or from a [[ref: watcher]], with any other [[ref: SCID]] is
rejected; and every presentation in the log is held and signed by the subject
DID. Neither the log nor the presentations can be attributed to another DID.

To move the log, the controller publishes it at the new location and updates
`src`. To start a new log, the controller changes `log`; the subject's DIDDoc
history then shows which log was in effect at any time.

### Reading a Whois Log

A *whois read* takes a subject DID and the VH Log [read
options](../../next/#read-options), and returns a whois presentation and the VH
Log [read result](../../next/#read-result). A [[ref: Log Verifier]] that performs
a whois read **MUST** carry out [Read and Verify](../../next/#read-and-verify),
with the following in place of its steps 1 and 2:

1. **The subject.** Resolve the subject DID [[spec:DID-RESOLUTION]]. If it cannot
   be resolved, the result is the `notFound` error. If it is deactivated, the
   result is the `notFound` error, and the read result includes
   `subjectDeactivated: true`.
2. **The service.** Find the `WhoisVH` service in the subject's DIDDoc. If there
   is none, or it is not valid, the result is the `notFound` error.
3. **Getting the log.** Retrieve the log from `src`, if given, as defined in
   [Retrieving over HTTPS](../../next/#retrieving-over-https). Otherwise, or if
   it is not found there, the [[ref: Log Verifier]] **MAY** retrieve it from a
   [[ref: watcher]] by its [[ref: SCID]]. If the log is not found, the result is
   the `notFound` error.

In [Processing the Log](../../next/#processing-the-log), the [[ref: SCID]] of the
first entry **MUST** be the [[ref: SCID]] in the `log` property of the service.

Once the version has been selected, the [[ref: Log Verifier]] **MUST** verify the
proof on its whois presentation, as defined in [The Whois
Presentation](#the-whois-presentation), resolving the subject DID with the
`versionTime` of the selected [[ref: log entry]]. If the proof is not valid, the
read fails with the `invalidPresentation` error. A version whose presentation is
not valid is an error, not a reason to return an earlier version: the subject's
controller is responsible for what it publishes.

The result is returned as a JSON object with the whois presentation in
`presentation`, and the items of the VH Log [Read
Result](../../next/#read-result) in `metadata`. Errors are reported with the
names of the VH Log [error conditions](../../next/#error-conditions), and the
`invalidPresentation` error defined here.

A whois read verifies the log and the presentation. It does not verify the
credentials in the presentation, or evaluate their issuers: that is up to the
relying party, as described in [Following Issuers](#following-issuers).

::: example
The result of a whois read, shortened:

```json
{
  "presentation": { "type": ["VerifiablePresentation"], "...": "..." },
  "metadata": {
    "versionId": "3-QmRRaLXwc6BjBuBPosSupJwEQ8w9f3znP7yfbpGfwcnLr6",
    "versionTime": "2026-11-02T16:20:00Z",
    "created": "2026-03-14T09:00:00Z",
    "updated": "2026-11-02T16:20:00Z",
    "scid": "QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisdWM1p",
    "deactivated": false,
    "ttl": 86400,
    "watchers": ["https://watcher.example.org"]
  }
}
```
:::

#### The `/whois` DID URL Path

A DID URL dereferencer that supports whois-vh dereferences the DID URL
`<did>/whois` as a whois read of `<did>`, when the DIDDoc has a `WhoisVH`
service. The `versionId`, `versionTime` and `versionNumber` DID URL query
parameters are passed as the read options of the same name, as in
`<did>/whois?versionTime=2026-06-01T00:00:00Z`. The result is the whois
presentation, with media type `application/vp`.

A DIDDoc **SHOULD NOT** have both a `WhoisVH` service and a `did:webvh` `/whois`
`PathHandler` service. A dereferencer that does not support whois-vh
ignores the `WhoisVH` service.

#### Deactivation

When the whois log is deactivated, a whois read of the latest version returns no
presentation, and `deactivated` is `true`. The subject then presents no
credentials. A presentation of an earlier version can still be read by selecting
that version.

### Following Issuers

*This section is non-normative.*

To learn about the issuer of a credential in a whois presentation, a relying
party performs a whois read of the issuer's DID, and repeats the process, much
like walking a Certificate Authority hierarchy, until it reaches an issuer it
already trusts or decides to stop. With whois-vh, each step can be taken *as of*
a time: to check a credential presented in the past, the relying party reads each
whois log with the `versionTime` at which the credential was presented, and sees
which credentials each party presented then.

A relying party:

- verifies each credential it relies on, including its status, according to the
  credential's own specification;
- limits the depth of the walk, and keeps a list of issuers it trusts or does not
  trust, so that it stops early;
- treats the whois presentation as claims by the subject, backed only by the
  credentials in it.

### Using whois-vh with VH Log Features

*This section is non-normative.*

- **[[ref: Witnesses]].** An ecosystem can require the whois logs of its members
  to be witnessed by its governing body, so that a member cannot show different
  credentials to different parties.
- **[[ref: Watchers]].** A relying party that walks issuer chains often can run a
  [[ref: watcher]], or use one its ecosystem runs, to hold the whois logs it reads,
  and so detect a forked log.
- **Heartbeat.** A controller that sets a `heartbeat` commits to republishing its
  presentation at least once a period, so a relying party is not shown a
  presentation that the controller stopped maintaining long ago.
- **Leaving out `state`.** An entry that only changes [[ref: parameters]], such as
  rotating keys, leaves the presentation unchanged.
