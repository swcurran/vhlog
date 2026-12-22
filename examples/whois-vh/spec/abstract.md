## Abstract

The `/whois` DID URL path of `did:webvh` [[spec:didwebvh]] lets a relying party
learn about the controller of a DID: dereferencing `<did>/whois` returns a
Verifiable Presentation, signed by the DID, containing Verifiable Credentials
[[spec:VC-DATA-MODEL-2.0]] about the DID. Repeating the process with the
`/whois` of each credential's issuer gives a simple, decentralized trust
registry.

whois-vh gives that presentation a verifiable history. It is an [[ref: extension]]
of the Verifiable History Log (VH Log) [[spec:vhlog]] in which each
[[ref: state]] object is a `/whois` presentation. With it, a relying party can
see not only the credentials the DID's controller presents today, but also which
it presented at any earlier time, and can be sure that the history it sees is the
one the controller published. whois-vh works with any DID method.

This document is an example. It shows an [[ref: extension]] whose
[[ref: state]] object is signed data of its own, found through a DID rather than
named by one, and read for its latest version.
