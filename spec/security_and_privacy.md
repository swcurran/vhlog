## Security Considerations

*This section is non-normative.*

This section follows the guidelines in [[spec:RFC3552]]. It describes the threats to VH Log and how the
requirements in this specification address them. The requirements themselves are defined in the normative
sections referenced below. An [[ref: extension]] needs to consider the threats specific to its [[ref: state]]
objects and to the way its logs are found.

### Completeness of a Log

The integrity of any copy of a [[ref: log]] is fully protected by the [[ref: SCID]], the hash chain and the proofs, so a
[[ref: Log Verifier]] can safely accept a log from any source. What it cannot know from the log alone is whether the log
is *complete* — whether newer entries exist, or whether other parties have been given a different log. The resulting
threats, and their mitigations, are:

- **Truncation or withholding.** A source supplies an older copy of the log, for example one from before a key change
  or deactivation. Mitigations include:
  - a [[ref: Log Verifier]] that retains the latest `versionId` it has seen detects a copy that is shorter than one seen
    before;
  - a client can ask the [[ref: Log Verifier]] to compare the log with copies held by [[ref: watchers]], using the
    `checkWatchers`, `extraWatchers` and `minCopies` [read options](#read-options);
  - for a log with a `heartbeat`, a copy is treated as deactivated once the current time passes the
    [[ref: heartbeat deadline]] of its last entry, which limits how long an old copy can be passed off as current (see
    [Heartbeat](#heartbeat)).
- **Split view (duplicity).** A [[ref: Log Controller]], or an attacker with its keys, creates two different extensions
  of one log and gives them to different parties. This specification requires [[ref: Log Controllers]] to publish only
  logs that extend the log they previously published ([Update](#update)), [[ref: witnesses]] to approve at most one
  child of any entry ([Witnessing a Log Update](#witnessing-a-log-update)), and the [[ref: witness proofs file]] to
  contain no conflicting proofs ([The Witness Proofs File](#the-witness-proofs-file)). Because no other party can verify
  that a [[ref: witness]] has followed these rules, detecting split views ultimately relies on comparing copies of the
  log from multiple sources, as [[ref: watchers]] do, and as a [[ref: Log Verifier]] does when it has more than one copy
  ([Comparing Copies of a Log](#comparing-copies-of-a-log)). [[ref: Watchers]] listed in the log are chosen by the
  [[ref: Log Controller]], so the `extraWatchers` option, naming [[ref: watchers]] the client chooses, gives the
  stronger check.

If an [[ref: extension]] defines one authoritative location for a log, an attacker that steals the
[[ref: Log Controller]]'s keys also needs control of that location to publish to everyone who reads the log. If it does
not, the keys alone are enough, so the commitment to the next keys and the use of [[ref: witnesses]] matter more. In
either case, an attacker can give a forged branch directly to a party that accepts logs from other sources.

### Forked Logs

Two copies of a [[ref: log]] that both pass verification but diverge are proof that a party able to sign as the
[[ref: Log Controller]] — and as a [[ref: threshold]] of the [[ref: witnesses]], if any — created both. That party is the
[[ref: Log Controller]] acting duplicitously, an attacker holding its keys, or an attacker able to calculate private keys
from public keys, such as one with a sufficiently capable quantum computer.

Verification cannot show which branch is genuine. A [[ref: Log Verifier]] that chose a branch could let whoever supplied
the reference copy take control of the log, so a [[ref: Log Verifier]] that detects a fork fails with `logForked` (see
[Comparing Copies of a Log](#comparing-copies-of-a-log)). That failure can itself be the attacker's goal: a forked copy
at a [[ref: watcher]] can make reads fail. But it affects only clients that compare against that [[ref: watcher]], and
it is a denial of service rather than a takeover.

A [[ref: watcher]] accepts only copies that extend the one it holds, so a [[ref: watcher]] that first receives a forged
branch keeps it. [[ref: Log Controllers]] are advised to send each new log to their [[ref: watchers]] when it is created, so
that their first copy is genuine. Copies that [[ref: watchers]] archived before a fork appeared are the best available
evidence of which branch came first.

A forked log cannot be repaired; its [[ref: Log Controller]] has to create a new log.

### Threats and Attacks

The following classes of attack apply to all log operations:

- **Eavesdropping** — Files retrieved over HTTP are served over HTTPS (see [HTTPS Binding](#https-binding)). Tampering with the contents of log entries is detectable; TLS
  protects against passive observation and other network-based risks.

- **Replay attacks** — A [[ref: Log Verifier]] verifies the whole log, including the progression of versions and times
  and the chain of entry hashes, as defined in [Processing the Log](#processing-the-log).

- **Message insertion, deletion, and modification** — Each log entry and witness proof is protected by a digital
  signature. Any change to a log entry causes verification to fail.

- **Truncation, withholding and split views** — See [Completeness of a Log](#completeness-of-a-log).

- **Denial of Service (DoS) and amplification** — A malicious or compromised source could attempt to exhaust the
  resources of [[ref: Log Verifiers]] by supplying very large logs, or by holding a connection open and streaming log
  entries indefinitely. This risk is most acute for [[ref: Log Verifiers]] that encounter previously-unseen logs on
  behalf of their clients.

  - The requirement that each entry's `versionTime` be later than the previous one, in whole seconds, and not in the
    future, constrains log length. However, a patient attacker can pace log entry generation to match.

  - The size cap and timeout required in [Retrieving over HTTPS](#retrieving-over-https) bound the cost of a
    single read. The size limits in [The VH Log File](#the-vh-log-file) allow for post-quantum proofs, and apply however a
    log is obtained, including when a client passes it directly. For a compressed response, the cap applies to the
    decompressed size, so that a small response cannot expand without limit (a "decompression bomb"). [[ref: Log Verifiers]]
    are also advised to apply rate limits to read requests, and concurrency limits on simultaneous read operations.

- **Man-in-the-middle (MitM)** — HTTPS and signature verification protect against undetected modification of individual
  entries. TLS also authenticates the server and reduces opportunities for active interference.

- **Server-Side Request Forgery (SSRF)** — A [[ref: Log Verifier]] acts as an HTTP client for locations derived from an
  untrusted log identifier or supplied by its client, including in the `extraWatchers` [read option](#read-options). The
  checks in [Retrieving over HTTPS](#retrieving-over-https) are standard SSRF defences. They are stated
  normatively because common implementations have been found vulnerable to at least one of: following redirects,
  accepting IP literals, case-sensitive percent-decoding, and checking values before rather than after decoding. A
  [[ref: Log Verifier]] offered as a service can refuse or limit `extraWatchers`.

- **Returning retrieved content** — With the `includeLog` option, a [[ref: Log Verifier]] returns files it retrieved. It
  returns only a log that has verified as the log being read, and the witness proofs for it, so the option cannot be
  used to read arbitrary resources from locations the [[ref: Log Verifier]] can reach.

- **Downgrade** — The specification version in effect cannot be lowered, unknown specification versions and unlisted
  cryptosuites are not accepted, and a log that has had a post-quantum proof cannot drop it (see [Post-Quantum
  Proofs](#post-quantum-proofs)).

Verification does not address availability. [[ref: Watchers]] and well-known web techniques can improve resilience.

### Residual Risks

Residual risks include:

- Compromise of the infrastructure serving the log.
  - While this can impact access to the log, it does not compromise the integrity of the log entries themselves, nor the
    verifiability of the log.
- Compromise of [[ref: Log Controller]] private keys.
  - [Committed next keys](#next-key-hash-generation-and-verification) limit this risk: a key committed in `nextKeyHashes` but
    not yet used is not revealed, and a key that has signed can sign again only until the [[ref: Log Controller]] sets a new
    `nextKeyHashes`. While a key that has signed remains authorized, an attacker that steals its private key can sign an
    entry that sets a `nextKeyHashes` of the attacker's own, and so take control of the log. Setting a new `nextKeyHashes` in
    every entry leaves a key that has signed with no further use.
  - Other good security practices also help, such as using hardware security modules (HSMs) or secure enclaves for key
    storage, enforcing strong access controls, and maintaining secure backups of critical keys.
- Limits of the heartbeat.
  - The heartbeat is checked against the `versionTime` that the [[ref: Log Controller]] puts in each entry, not against when
    the entry was published. A holder of authorized keys can sign entries in advance with later `versionTime` values and
    publish them later, so that the log appears to be maintained.
  - In the same way, a [[ref: Log Controller]] that has missed a deadline can publish an entry with an earlier
    `versionTime`, before the deadline and after the previous entry's. A [[ref: Log Verifier]] that found the miss from its
    own clock then sees the log as active again, which is why such a miss is not permanent. A heartbeat shows that the
    holder of an authorized key signed entries with the given times, not when they were published.
  - A heartbeat that is too short for the [[ref: Log Controller]]'s publishing process, including collecting
    [[ref: witness]] proofs, can deactivate a log by accident. The deactivation is permanent once a late entry is published. The
    `heartbeat` can be made shorter later, but not longer, so a period with room to spare is safer.
  - Parties that hold only an old copy of the log will see it as deactivated once the [[ref: heartbeat deadline]] of that copy
    passes, until they get a newer copy.
- Weaknesses in underlying cryptographic algorithms after deployment.
- Implementation errors in [[ref: Log Verifiers]] or [[ref: Log Controllers]], or misconfiguration of caches or TTL
  values.

### Authentication of Updates

Updates are authenticated by possession of the private keys of the keys that sign the first entry, which are bound into the
[[ref: SCID]], and of the keys committed to in `nextKeyHashes` (see [Authorized Keys](#authorized-keys)). The security of the log
therefore depends on the strength of these keys, their secure storage, and the cryptographic algorithms used.

Because a log is self-certifying, it can be verified and trusted regardless of how it is retrieved. The location of a log is not
evidence of who controls it: a [[ref: Log Controller]] can publish a log at any location it can write to. A [[ref: log]] is
identified by its [[ref: SCID]], which no two independently created logs share.

### Cryptographic Protection

Log entries are signed by the [[ref: Log Controller]]'s keys, and witness proofs by the keys of [[ref: witnesses]], using standard
[[ref: Data Integrity]] cryptosuites. These signatures provide integrity and authentication but not confidentiality.

### Cross-Origin Resource Sharing (CORS)

To support reads by client applications running in a web browser, a log published at a web location needs to be
accessible from any origin. [Publishing over HTTPS](#publishing-over-https) requires the
`Access-Control-Allow-Origin: *` header for this reason.

### Post Quantum Attacks

A sufficiently capable quantum computer is expected to be able to calculate the private key of an elliptic curve key pair, such as an
Ed25519 key used with the `eddsa-jcs-2022` cryptosuite, from its public key. An attacker able to do so could use any public key it
sees to sign an update to a log. [[ref: ML-DSA]] keys, used with the post-quantum cryptosuites permitted by `vh-log:1.0`, are designed
to resist such attacks. The exposure described in this section applies to Ed25519 keys.

Committing to the next keys by hash, known as [[ref: key pre-rotation]], limits this threat when the [[ref: Log Controller]] sets a new
`nextKeyHashes` in every entry signed with such a key, as this specification recommends:

- A key that can sign the next [[ref: log entry]] is published only as a hash. Calculating a public key from its hash is not expected to
  become feasible with a quantum computer, so the attack cannot start until the key is revealed.
- A key is revealed only when it signs an entry. If that entry sets a new `nextKeyHashes`, the key is no longer authorized, and can
  never be committed to again. Calculating its private key therefore does not let the attacker extend the genuine log.

A [[ref: Log Controller]] that omits `nextKeyHashes` from an entry signed with such a key leaves the revealed key authorized to sign the
next entry. A post-quantum key is not exposed to this attack, which is why this specification recommends a new `nextKeyHashes` only for
entries that have no post-quantum proof. This addresses only the quantum attack: while a key that has signed remains authorized, theft of
its private key still lets an attacker take control of the log, as described in [Residual Risks](#residual-risks).

Even with committed keys, some exposure remains. Each published entry reveals the key that signed it, and an attacker that calculates that
key's private key can sign a *different* entry in the same position, starting an alternative branch of the log (see [Forked
Logs](#forked-logs)). The same applies to an entry that has been shared, such as with [[ref: witnesses]], but not yet published.

The defence is to stop relying on Ed25519 keys before such an attack is possible. `vh-log:1.0` permits post-quantum
cryptosuites, so no specification version upgrade is needed to do so:

- **Keys that sign entries.** The [[ref: Log Controller]] signs an entry with an ML-DSA key, alone or together with an Ed25519 key. From
  then on, every entry has to have a post-quantum proof (see [Post-Quantum Proofs](#post-quantum-proofs)), so an attacker able to
  calculate Ed25519 private keys cannot sign an alternative to any later entry. Without that rule, an attacker could replace an entry
  signed with both key types with one signed by its Ed25519 key alone, because `nextKeyHashes` does not fix how many proofs, or which of
  the committed keys, an entry has.
- **Entries that remain exposed.** The entries up to and including the first entry with a post-quantum proof remain exposed to alternative
  branches, because each could be replaced by one signed with an Ed25519 key alone. No rule can protect them: an attacker that cannot
  replace one of them can replace an earlier one instead. The exception is the first entry of the log, which cannot be replaced because its
  content and signing keys are bound into the [[ref: SCID]]. A log whose first entry has a post-quantum proof therefore has no exposed
  entries, and a [[ref: Log Controller]] creating a log that is to be protected from such attacks includes one.
- **Witness keys.** [[ref: Witnesses]] use ML-DSA keys. A witness's public key is published with its first proof and reused for later ones,
  so an attacker able to calculate the private keys of Ed25519 witnesses could forge their proofs. If a `witness` list includes both Ed25519
  and ML-DSA witnesses, it protects against such an attacker only if the `threshold` cannot be met by the Ed25519 witnesses alone. Witness
  proofs alone do not allow an attacker to extend the genuine log, because each entry also has to be signed by an authorized key.
- **Keys in the state object.** These protections cover only the log. If the [[ref: state]] object contains keys, as a DID Document does, the
  [[ref: extension]] needs to consider their exposure separately.

### Implementation Hygiene

The following practices are not unique to VH Log but represent recurring failure points observed across implementations of `did:webvh`.

- **Dependency currency.** Keep cryptographic and HTTP dependencies on supported, patched versions. Run a vulnerability scanner on every
  build.
- **Filesystem permissions.** Create private keys and secret-bearing configuration files with owner-only permissions (e.g., `0600` on
  POSIX). Do not read secret material from the current working directory or other untrusted locations by default.
- **CLI tools.** Do not print private keys, mnemonics, or other long-lived secrets to stdout/stderr or shell history. Where display is
  necessary, prompt before printing and offer a file-output alternative with restrictive permissions.
- **HTTPS certificate validation.** Never disable certificate validation by default.
- **Error messages.** Avoid including internal stack traces, file paths, or library versions in error details returned to clients.

## Privacy Considerations

*This section is non-normative.*

This section addresses privacy considerations in alignment with [[spec:RFC6973]] Section 5.

### Surveillance

Retrieving a [[ref: log]] reveals the [[ref: Log Verifier]]'s interest in it to the source it retrieves from, and to DNS
providers. This can be reduced by using a cached copy, a trusted [[ref: watcher]] or [[ref: Log Verifier]] service, or
privacy-enhancing network tools, such as Tor or a VPN. While the contents of a log are generally intended to be public,
the timing, frequency, and correlation of updates can be observed and may reveal operational patterns or associations.

A [[ref: Log Verifier]] that retains the latest `versionId` of each log it reads, as permitted in [Comparing Copies of a
Log](#comparing-copies-of-a-log), keeps a record of which logs it has read and when. A [[ref: Log Verifier]] offered as
a service to other parties is advised to protect that record as it would any request log, to retain it no longer than it
is useful, and to say in its documentation whether it retains it; a client concerned about this can use a local
[[ref: Log Verifier]].

### Correlation and Identification

The use of a static log identifier and public log entries can enable correlation of activities over time, and the location of a log can link it
to a real-world identity. [[ref: Log Controllers]] are advised to avoid embedding personal identifiers or unnecessary information in
[[ref: state]] objects.

### Right to Erasure

A log is likely to be held in several places, and a [[ref: Log Controller]] cannot remove every copy itself. Earlier
[[ref: state]] objects also remain in the log, and cannot be removed from it without making it invalid. The [[ref: watcher]]
deletion operation in [Watcher HTTP API Operations](#watcher-http-api-operations) can be used to request removal from
[[ref: watchers]]; how such requests are handled is best defined by the governance of the ecosystem.

### Secondary Use and Disclosure

All data in a log may become publicly accessible, and may be repurposed by third parties. Sensitive data does not belong in it.

### Exclusion

VH Log does not require a [[ref: Log Controller]] to operate any particular infrastructure. A log is a static file, so it can be published on a
web-hosting platform, kept with [[ref: watchers]], or given directly to those who need it, as its [[ref: extension]] allows. Platforms might
impose terms of service, payment requirements, or content restrictions, and accounts can be suspended. Because a log can be verified regardless
of its source, a [[ref: Log Controller]] can reduce the risk of being locked out by keeping copies in several places.
