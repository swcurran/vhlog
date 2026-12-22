## Definitions

Terms defined in VH Log [[spec:vhlog]] that are not listed here have the meaning given
there.

[[def: extension, extensions]]

~ A specification that builds on VH Log, as defined in [VH Log
Extensions](../../next/#vh-log-extensions). This document is one.

[[def: Log Controller, Log Controllers]]

~ The entity that controls a log, as defined in VH Log
[[spec:vhlog]].

[[def: Log Verifier, Log Verifiers]]

~ Software that reads and verifies a log, as defined in VH Log
[[spec:vhlog]].

[[def: log entry, log entries]]

~ One version of a log: a line of the log file, as defined in [The VH Log
File](../../next/#the-vh-log-file).

[[def: parameters, parameter]]

~ The `parameters` object of a [[ref: log entry]], as defined in [VH Log
Parameters](../../next/#vh-log-parameters).

[[def: SCID, SCIDs]]

~ The self-certifying identifier of a log, as defined in [SCID Generation and
Verification](../../next/#scid-generation-and-verification).

[[def: state]]

~ The versioned object of a log, as defined in VH Log [[spec:vhlog]].

[[def: watcher, watchers]]

~ A service that retrieves, verifies, archives and re-serves logs, indexed by
[[ref: SCID]], as defined in [Watchers](../../next/#watchers).

[[def: witness, witnesses]]

~ A party that approves each entry of a log before it is published, as defined in
[Witnesses](../../next/#witnesses).

[[def: multihash]]

~ A self-describing hash format [[spec:multiformats]] that identifies the hash
algorithm used, as used throughout VH Log.
