## Security and Privacy Considerations

*This section is non-normative.*

The [security](../../next/#security-considerations) and
[privacy](../../next/#privacy-considerations) considerations of VH Log apply to
`did:vh`. This section adds those that come from the DID being resolved with no
authoritative location for its log.

### No Authoritative Location

A `did:webvh` resolver treats the DID's web location as the authoritative place to
find the current log. A `did:vh` DID has no such location. The integrity of any
copy of the log is protected by the [[ref: SCID]], the hash chain and the proofs,
so a [[ref: DID resolver]] can accept a log from any source, but it cannot know
from the log alone whether the log is *complete*.

- **Withholding and truncation.** A source, or the party presenting a DID,
  supplies an older copy of the log, for example from before a key rotation or
  deactivation. Clients that need the current version source the log from a
  source expected to be current, and can have the [[ref: DID resolver]] compare
  copies held by [[ref: watchers]]. A `heartbeat` limits how old a copy can be and
  still resolve.
- **Duplicity.** A [[ref: DID Controller]], or an attacker with its keys, gives
  different parties different extensions of one log. Detecting this relies on
  comparing copies from several sources, which the `extraWatchers` option lets a
  client do with [[ref: watchers]] it chooses.
- **Compromised keys.** In `did:webvh`, control of the web location is a second
  factor an attacker also needs. A `did:vh` log has no such location, so
  [[ref: DID Controllers]] of DIDs that many parties rely on are encouraged to use
  [[ref: witnesses]].

### Client-Supplied References

The `srcLog` and `srcWitness` options, a `src` DID URL parameter and
`extraWatchers` URLs are untrusted input:

- **Server-side request forgery.** [[ref: DID resolvers]] apply [Retrieving over
  HTTPS](../../next/#retrieving-over-https) to web locations, and equivalent
  protections to other schemes. Local file and loopback references are accepted
  only by a [[ref: DID resolver]] local to its client, and never from a DID URL.
- **Returning retrieved content.** With `includeDidLog`, a [[ref: DID resolver]]
  returns only a log that has verified as the history of the DID being resolved,
  so the option cannot be used to read arbitrary resources.
- **Misleading association.** The domain in a reference or `src` value says
  nothing about who controls the DID.

### Privacy

A `did:vh` DID contains no domain name, so it does not by itself link its
controller to a domain owner, although `src` values, `alsoKnownAs` entries and
service endpoints can reintroduce such a link. Sourcing a log need not involve the
[[ref: DID Controller]] at all, which helps avoid "phone home" surveillance: a
holder can pass the issuer's [[ref: DID Log]] with a credential, and a verifier can
prefer a log passed by the holder, or one held from an earlier resolution and
checked against [[ref: watchers]]. For peer-to-peer use, a [[ref: DID Controller]]
can create a separate DID for each relationship.
