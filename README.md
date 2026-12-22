# The Verifiable History Log (VH Log) Specification

The **Verifiable History Log (VH Log)** is a general-purpose, append-only,
cryptographically chained log for recording the history of a versioned object.

Read the spec (Editors Draft): <https://identity.foundation/vhlog/>

## Current Status of the Specification

**Editors Draft v0.1.** This is pre-standard work. Do not implement against this
specification until it reaches Draft status.

## About VH Log

A VH Log is a file of signed entries. Each entry creates a new version of the log, which
can change a JSON `state` object, how the log is managed, or both. Any party can verify the whole history, wherever they got the file.
VH Log defines the structure of the log, how it is protected (hash chain,
self-certifying identifier, committed keys, post-quantum signatures, witnesses and
watchers), and how it is verified.

What the `state` object is, and where a log is kept, are left to an *extension*: a
specification that builds on VH Log for a particular kind of object. The "VH Log
Extensions" section of the specification defines what an extension has to define and
what it cannot change.

## Relationship to Other Specifications

- **[did:webvh](https://identity.foundation/didwebvh/)** — VH Log generalises the log
  mechanism of this DID method, including the changes being made in its v2.0.
- **[did:vh](https://identity.foundation/didvh/)** — a DID method that uses the same log
  mechanism, with no web location in the DID.

Neither is yet defined as an extension of VH Log.

## Contributing to the Specification

Pull requests (PRs) to this repository may be accepted. Each commit of a PR must have a
DCO (Developer Certificate of Origin - <https://github.com/apps/dco>) sign-off. This can
be done from the command line by adding the `-s` (lower case) option on the `git commit`
command (e.g., `git commit -s -m "Comment about the commit"`).

The specification is written in [Spec-Up] Markdown (v0.11.6 from npm), in the `spec/`
folder. See the [Spec-Up Documentation] for its features. Rendering it locally requires
`node` and `npm`:

```sh
npm install
npm run render   # render once to next/
npm run edit     # re-render on change
```

Load the root `index.html` in a browser to be redirected to the rendered specification.
The `.npmrc` file sets `node-options=--dns-result-order=ipv4first`, which is needed on
machines where IPv6 is broken and is harmless elsewhere.

### Repository Layout

```text
spec/               # Specification source (Spec-Up Markdown)
  header.md         #   title, status, editors
  abstract.md
  overview.md
  specification.md  #   the normative body
  security_and_privacy.md
  definitions.md    #   terminology ([[def:]] terms)
  references.md
  version.md        #   changelog
specs.json          # Spec-Up configuration, including `spec_refs`
spec-refs.mjs       # Spec-Up plugin that adds `spec_refs` to [[spec:]] lookups
render.mjs          # Render once (npm run render)
edit.mjs            # Render on change (npm run edit)
examples.mjs        # Regenerate the spec examples (npm run examples)
index.html          # Redirect to the rendered spec in next/
next/               # Rendered output (git-ignored)
```

### Examples

The keys, hashes and signatures in the specification's examples are real, and are generated
by `examples.mjs` from fixed seeds in that file. To change the example log, edit its content
in the "Example Log" section of `spec/specification.md`, make the same change in the two
worked examples of hash inputs if it affects the first entry, and then run:

```sh
npm run examples             # recalculate the values, and update the spec
npm run examples -- --check  # only verify the examples in the spec
```

The seeds are public, so never use the example keys for anything else.

### Example Extensions

`examples/` holds example extensions of VH Log, each in its own folder with its source in
`spec/` and its rendered page (`index.html`, `assets/`, not committed) alongside:

| Folder | What it is |
| ------ | ---------- |
| `examples/didvh/` | The `did:vh` DID method, defined as an extension of VH Log. |
| `examples/whois-vh/` | A verifiable history of the `/whois` presentation of a DID. |
| `examples/doc-vh/` | The published versions of a specification or other document. |

Each is an entry in `specs.json`, so `npm run render` renders all of them. They link to VH Log
with relative URLs (`../../next/#anchor`), so check those links when renaming a VH Log heading.

### External References

References not in Spec-Up's bundled reference data are added to the `spec_refs` array in
`specs.json`, with entries of the form
`{ "name": { "href", "title", "rawDate", "authors", "status" } }`. The `spec-refs.mjs`
plugin makes them available to `[[spec:name]]` references.

### Heading Anchors

Spec-Up derives section anchors from heading text, so renaming a heading breaks links to it
from other specifications, such as extensions of VH Log. Avoid renaming headings, or update
the linking specifications when you do.

## Publishing

On each push to `main`, the `spec-up-render` GitHub Action
(`.github/workflows/render-specs.yml`) renders the spec and publishes the working tree,
including the rendered `next/` folder, to the `gh-pages` branch, which GitHub Pages serves.
The root `index.html` redirects to the Editors Draft in `next/`.

[Spec-Up]: https://github.com/decentralized-identity/spec-up
[Spec-Up Documentation]: https://identity.foundation/spec-up/
