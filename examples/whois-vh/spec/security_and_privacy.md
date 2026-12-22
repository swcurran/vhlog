## Security and Privacy Considerations

*This section is non-normative.*

The [security](../../next/#security-considerations) and
[privacy](../../next/#privacy-considerations) considerations of VH Log apply to
whois-vh. In addition:

- **Trust comes from the issuers.** A valid whois log shows only that the subject
  presented the credentials. Each credential is as trustworthy as its issuer, and
  is verified, including its status, by the relying party.
- **The subject DID is the root of the binding.** An attacker who controls the
  subject's DIDDoc can point the `WhoisVH` service at a log of its own. The history
  of the DIDDoc, for DID methods that have one, shows when the service changed.
- **Withdrawn credentials.** Removing a credential from the presentation does not
  revoke it, and earlier versions of the log still contain it. A credential that
  is no longer valid is revoked by its issuer.
- **Disclosure.** Everything in a whois presentation, including every earlier
  version, is public and permanent. Credentials with personal data, or about
  natural persons, do not belong in it.
- **Surveillance.** Reading a whois log reveals the relying party's interest in
  the subject to the host of the log. Retrieving logs from a [[ref: watcher]]
  avoids contacting the subject's own infrastructure.
