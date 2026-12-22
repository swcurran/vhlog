## Abstract

A specification, standard, policy or contract is published in versions, each
with a status such as draft or final. A reader holding a copy of one of those
versions usually has no way to check that it is genuine, which version it is,
whether it is still current, or what was published before and after it.

doc-vh records the published versions of a document in a Verifiable History Log
(VH Log) [[spec:vhlog]]. Each [[ref: log entry]] records one version: its version
number, its status, the hash of each file in which it is published, and where
those files can be found. The document itself is not in the log. A reader who
reads the log gets the register of every version published, and can check a
copy of the document against it by hashing the copy.

This document is an example. It shows an [[ref: extension]] that defines a
[combined result](../../next/#combined-results), built from all the entries of
the log, and that returns its result even after the log is deactivated. It is
simple enough that VH Log could use it to publish its own versions.
