## Security and Privacy Considerations

*This section is non-normative.*

The [security](../../next/#security-considerations) and
[privacy](../../next/#privacy-considerations) considerations of VH Log apply to
doc-vh. In addition:

- **Who the publisher is.** A doc-vh log shows that the holder of its keys recorded
  the versions, not who that holder is. A reader learns who the publisher is from
  where it found the log identifier, such as the publisher's web site, or from
  credentials about the publisher.
- **A forged copy that names the log.** Anyone can write the log identifier into a
  document. Only the hash check shows whether a copy is a recorded version.
- **Content not in the log.** The log records hashes, not the document. If every
  copy of a version is lost, the log still shows that it existed, but not what it
  said.
- **Disclosure.** Version records are public and permanent. A publisher of a
  confidential document can record its versions without `urls`, so that the log
  reveals only that versions exist, and when.
