# VH Log Example Extensions

Each folder is an example extension of the [VH Log specification](../spec/), with its
Spec-Up source in `spec/` and its rendered page in the folder itself (built by `npm run
render` from the repository root, and not committed).

| Folder | Example | Shows |
| ------ | ------- | ----- |
| [`didvh/`](didvh/) | The `did:vh` DID method | A DID method on VH Log: its own specification version parameter (`method`) and terms, DID Resolution as the read interface, and no result for a deactivated DID. Equivalent to the standalone [did:vh](https://github.com/decentralized-identity/didvh) specification. |
| [`whois-vh/`](whois-vh/) | A verifiable history of the `/whois` presentation of a DID | A log found through a service in a DID Document, whose `state` is signed data of its own. |
| [`doc-vh/`](doc-vh/) | The published versions of a document | A combined result (the register of all versions), and a result for a deactivated log. |

These are examples, not normative specifications.
