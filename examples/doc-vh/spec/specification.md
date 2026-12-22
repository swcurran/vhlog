## doc-vh Specification

### Conformance

As well as sections marked as non-normative, all examples and notes in this
specification are non-normative. Everything else in this specification is
normative.

The key words **MAY**, **MUST**, **MUST NOT**, **NOT REQUIRED**,
**RECOMMENDED**, **REQUIRED**, **SHOULD**, and **SHOULD NOT** in this
specification are to be interpreted as described in BCP 14 [[spec:RFC2119]]
[[spec:RFC8174]] when, and only when, they appear in all capitals, as shown
here.

A doc-vh log **MUST** be created, updated and verified as defined in VH Log
[[spec:vhlog]], together with the additional rules in this specification.

### Relationship to VH Log

VH Log requires an [[ref: extension]] to define six things ([What an Extension
Defines](../../next/#what-an-extension-defines)). doc-vh defines them as follows:

| VH Log requires | doc-vh defines |
| --------------- | -------------- |
| The [[ref: state]] object | A [version record](#version-records). |
| The log identifier | `doc-vh:<SCID>`. See [The Log Identifier](#the-log-identifier). |
| Obtaining the log | From a location published with the document, or from a [[ref: watcher]]. |
| The specification version parameter | `specVersion`, as defined by VH Log. |
| The read interface | A [document read](#reading-a-document-log), returning the [document register](#the-document-register). |
| The result for a deactivated log | The register is returned. See [Retiring a Document](#retiring-a-document). |

doc-vh uses the terms of VH Log, calling the [[ref: Log Controller]] the
*publisher*. It names the log file `doc.jsonl` and the [witness proofs
file](../../next/#the-witness-proofs-file) `doc-witness.json`, and defines a
[combined result](../../next/#combined-results), the [document
register](#the-document-register). It defines no additional [[ref: parameters]]
or algorithms, and uses the size limits of VH Log.

### The Log Identifier

The identifier of a doc-vh log is the string `doc-vh:` followed by the
[[ref: SCID]] of the log, and identifies the document across all its versions:

```abnf
doc-vh-id   = "doc-vh:" scid
scid        = 46base58-char
base58-char = %x31-39 / %x41-48 / %x4A-4E / %x50-5A / %x61-6B / %x6D-7A
```

Each version of the document **SHOULD** state the log identifier, and an `https`
URL of the log file, where readers will see them, such as in its header. Because
the log is created before the first version is recorded, the identifier is known
when each version is written.

::: example
The header of a specification published with doc-vh:

```text
Specification Version: v1.1 (Final)
Verifiable history:    doc-vh:QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisdWM1p
                       https://example.org/specs/widget/doc.jsonl
```
:::

### Version Records

The `state` of each [[ref: log entry]] that has one **MUST** be a *version record*:
a JSON object with the following properties. An entry whose `state` does not meet
these rules fails verification, as defined in step 6 of [Processing the
Log](../../next/#processing-the-log).

- `version` — **REQUIRED**. A non-empty string, the version of the document that
  the record is about, such as `1.0` or `2026-03`. doc-vh does not define its
  format.
- `status` — **REQUIRED**. A non-empty string, the status of that version. The
  publisher chooses the statuses it uses, such as `draft`, `final`, `superseded`
  or `withdrawn`, and **SHOULD** use them consistently.
- `title` — **OPTIONAL**. The title of the document.
- `files` — **OPTIONAL**. An array of the files in which the version is published,
  each a JSON object with:
  - `hash` — **REQUIRED**. The base58btc-encoded [[ref: multihash]] of the bytes of
    the file, using a hash algorithm permitted by the active `specVersion` (for
    `vh-log:1.0`, SHA-256).
  - `mediaType` — **REQUIRED**. The media type of the file, such as `text/html` or
    `application/pdf`.
  - `urls` — **OPTIONAL**. An array of URLs from which the file can be retrieved.
    A URL is a hint: the file is identified by its `hash`.
- `notes` — **OPTIONAL**. A short human-readable description of the version or
  the change in status.

A record with a `version` not seen before in the log *publishes* that version. A
record with the `version` of an earlier record *updates* that version: for
example, to change its status from `draft` to `final`, or to add a file in another
format. The `files` of an updated version **MUST** include each file `hash` it had
before: a file published as a version cannot later be removed from it. Other
properties **MAY** be added to a record, and are carried into the register
unchanged.

::: example
A version record publishing version 1.1 as final:

```json
{
  "version": "1.1",
  "status": "final",
  "title": "The Widget Specification",
  "files": [
    {
      "hash": "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
      "mediaType": "text/html",
      "urls": ["https://example.org/specs/widget/v1.1/"]
    },
    {
      "hash": "QmT5NvUtoM5nWFfrQdVrFtvGfKFmG7AHE8P34isapyhCxX",
      "mediaType": "application/pdf",
      "urls": ["https://example.org/specs/widget/v1.1/widget.pdf"]
    }
  ]
}
```
:::

### The Document Register

doc-vh defines a [combined result](../../next/#combined-results), the *document
register*. The register for a version of the log is built from the version
records of the valid [[ref: log entries]], from the first entry to that of the
selected version, in order, as follows:

1. Start with an empty list of versions.
2. For each entry that has a `state`:
   - If no item in the list has the record's `version`, append an item made from
     the record, with `published` and `updated` both set to the entry's
     `versionTime`.
   - Otherwise, replace the properties of that item with those of the record, and
     set its `updated` to the entry's `versionTime`. Its `published` is unchanged.

The register is a JSON object with:

- `title` — the `title` of the last record that had one, if any.
- `latest` — the `version` of the last item in the list: the version most recently
  published.
- `versions` — the list.

The register depends only on the entries, so every [[ref: Log Verifier]] builds
the same register from the same log.

::: example
A log with four entries. The fourth changes only [[ref: parameters]], so it has no
`state`:

| Version | `versionTime` | `state` |
| ------- | ------------- | ------- |
| 1 | `2026-03-02T10:00:00Z` | `{"version": "1.0", "status": "draft", "files": [{"hash": "QmAaa...", ...}]}` |
| 2 | `2026-05-11T10:00:00Z` | `{"version": "1.0", "status": "final", "files": [{"hash": "QmAaa...", ...}]}` |
| 3 | `2026-11-20T10:00:00Z` | `{"version": "1.1", "status": "final", "files": [{"hash": "QmXoy...", ...}, {"hash": "QmT5N...", ...}]}` |
| 4 | `2026-12-01T10:00:00Z` | None |

The register for log version 4:

```json
{
  "title": "The Widget Specification",
  "latest": "1.1",
  "versions": [
    {
      "version": "1.0",
      "status": "final",
      "files": [{"hash": "QmAaa...", "mediaType": "text/html"}],
      "published": "2026-03-02T10:00:00Z",
      "updated": "2026-05-11T10:00:00Z"
    },
    {
      "version": "1.1",
      "status": "final",
      "title": "The Widget Specification",
      "files": [
        {"hash": "QmXoy...", "mediaType": "text/html"},
        {"hash": "QmT5N...", "mediaType": "application/pdf"}
      ],
      "published": "2026-11-20T10:00:00Z",
      "updated": "2026-11-20T10:00:00Z"
    }
  ]
}
```

Selecting log version 1 instead returns the register as it was on 2 March 2026,
with version 1.0 as a draft.
:::

### Reading a Document Log

A *document read* takes a log identifier, the log file or its location, and the
VH Log [read options](../../next/#read-options). A [[ref: Log Verifier]] that
performs a document read **MUST** carry out [Read and
Verify](../../next/#read-and-verify), getting the log in its step 2 as given by
the client, or from a [[ref: watcher]] by its [[ref: SCID]]. In [Processing the
Log](../../next/#processing-the-log), the [[ref: SCID]] of the first entry
**MUST** be the [[ref: SCID]] in the log identifier.

The result is a JSON object with the document register in `register`, and the
items of the VH Log [Read Result](../../next/#read-result) in `metadata`. Errors
are reported with the names of the VH Log [error
conditions](../../next/#error-conditions).

### Checking a Copy

*This section is non-normative.*

To check a copy of the document, a reader:

1. finds the log identifier and the location of the log in the copy, or learns
   them from the context in which it received the copy;
2. performs a document read;
3. hashes the bytes of the copy, and looks for the hash among the `files` of the
   versions in the register.

If the hash is found, the copy is the version listed, with the status shown, and
the reader can see whether a later version has been published. If it is not
found, the copy is not one the publisher recorded, even if it states the log
identifier.

A copy of a file served with different bytes, such as an HTML page rewritten by a
web server, will not match. Publishers **SHOULD** record files that are served
unchanged, such as PDF files or archives, and readers can retrieve a file from
one of its `urls` to check it.

### Retiring a Document

A publisher that will publish no more versions of a document **MAY** deactivate the
log, as defined in [Deactivate](../../next/#deactivate). The document register is
still returned, with `deactivated` set to `true` in the metadata: the versions
that were published remain the versions of the document. To withdraw a version
before retiring the document, the publisher records it with a status such as
`withdrawn`.

### Using doc-vh with VH Log Features

*This section is non-normative.*

- **[[ref: Witnesses]].** A standards body can witness the logs of the documents it
  publishes, so that a version cannot be recorded without its approval.
- **[[ref: Watchers]].** Archives and libraries can run [[ref: watchers]], so that
  the register of a document remains available after its publisher stops
  publishing it.
- **Several publishers.** The keys in `nextKeyHashes` can belong to several
  editors, any of whom can record a version, and an entry can require the proofs
  of more than one.
