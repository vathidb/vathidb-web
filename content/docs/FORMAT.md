# File format, version 8

This is the byte-level layout of a vathidb file, so that a second, independent reader can be
written from it. `tests/format_v8.rs` holds test vectors: exact bytes for each entry kind,
which a second reader must decode to the same values and encode back to the same bytes.
[tools/verify](../tools/verify) is such a reader, in Python, and the tests run it on files this crate writes.

All integers are little-endian. `‖` is concatenation. Hex means lower-case hex text.

## 1. File

```
file  = magic ‖ frame*
magic = "VATHILG2"                     (8 bytes)
frame = len:u32 ‖ crc_payload:u32 ‖ crc_header:u32 ‖ payload[len]
```

- `crc_payload` is CRC-32 (IEEE) of `payload`; `crc_header` is CRC-32 of the 8 bytes before it.
- A file ending inside its last frame, or holding only zero bytes from inside a frame to its end
  (at least 8, or every byte after the last 512-byte boundary), or whose last frame fails its
  checksum and ends in zero bytes, was cut off by a crash: that frame and everything after it are ignored. Any other
  checksum failure is an error.
- The first frame is an `init` entry with `version` 8, and no other entry is `init`. Its
  `labels` is `vathidb` and the file starts `VATHILG2`; that name is `n` in the texts below. Entries after the last `commit` were never
  committed: a reader checks only that each decodes and is not `init`, applies none of them, and a writer cuts them off before appending.
- A `commit` seals at least one entry since the commit before it; a repeated commit is refused.
- A reader applies a commit's signers, keys, retirements, grants, slots and epochs before
  checking its records and seals, so their place among the records doesn't matter. A record's
  signer must be trusted by the end of the record's own commit. Records and seals keep their
  file order: a seal comes after the records it covers. The commit tag covers `pq_signer` and
  `approval` entries in file order, so moving one inside its commit fails the tag check; a
  keyless reader can't check the tag, as with entries moved between commits.
- A writer starts a `pq_signer` or `slh_signer` key at the record count when it is added, so a
  reader refuses a key whose `since` is past the records its commit holds.
- A `pq_signer` for a signer that already has an ML-DSA key comes right after a `key_raise` for
  the same signer and key. `new_sig` (by the stronger key) and `old_sig` (by the signer's newest
  key before it) are ML-DSA signatures, context `vathidb key raise v1`, over
  `vathidb key raise v1|db=<salt>|signer=<public_key>|old=<old key>|new=<ml_dsa>`. A `key_raise`
  not followed by its key, or a raised key without one, is refused.
- k-of-n owner signing: once a `council` is in the file, every later trusted signer, retirement,
  grant, key epoch and council needs an `approval` with valid Ed25519 and ML-DSA-87 signatures
  (context `vathidb council`) from at least `k` different members, over
  `vathidb|council-approval|v1|salt=<salt>|<action>`. A council's `counts` are the numbers of
  signers, retirements, grants and epochs when it was set (comma separated), and `state` is
  SHA-256 over those first signers' raw keys, the `retired` text, `|`, the `grants` text, `|`,
  and each epoch's `since` as 8 big-endian bytes; a later change to them is refused. An item at
  place `i` of its list is governed by the last council whose count for that list is at most
  `i`, and council `j` by council `j-1`. Actions: `signer|<i>|<key>`, `retire|<key>|<until>`,
  `grant|<key>|<since>|SHA-256(collections)`, `rotate|<since>|<new owner key>` (whose key then
  needs no `signer` approval, and which also covers one retirement at the same `since` of a key
  other than that new owner key), and for a council
  `council|<k>|<counts>|<state>|SHA-256(members)`.
- `rotate_keys` writes a `signer_retired` for the old owner key with `until` equal to the new
  epoch's `since`, so the old owner signs nothing after the rotation.
- Version 8 payloads are binary entries (section 2). Version 7 used JSON objects instead; a
  reader must refuse a file that mixes the two.

## 2. Entries

Each payload is one entry: a kind byte, then its fields in the order listed. Field types:

| Type     | Encoding                                                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `u8`     | 1 byte                                                                                                                                   |
| `u32`    | 4 bytes                                                                                                                                  |
| `u64`    | 8 bytes                                                                                                                                  |
| `bytes`  | `len:u32 ‖ len bytes`                                                                                                                    |
| `str`    | `bytes` holding UTF-8                                                                                                                    |
| `hex`    | `bytes` holding the raw value; in memory and in every signed or hashed text it is lower-case hex                                         |
| `opt<T>` | `0x00`, or `0x01 ‖ T`                                                                                                                    |
| `kdf`    | `memory_kib:u32 ‖ iterations:u32 ‖ parallelism:u32` (Argon2id; memory and lanes both 0 mean PBKDF2-HMAC-SHA256 with `iterations` rounds) |

Every value has exactly one encoding, and so does every number inside a `str` field (council counts and approval member numbers): ASCII digits with no sign and no leading zero. A reader must refuse an unknown kind byte, an option
byte other than 0 or 1, a length past the end, invalid UTF-8, and bytes left over after the
last field.

| Kind | Entry            | Fields                                                                                                                                                                                                     |
| ---- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `init`           | `version:u32`, `salt:hex` (16 bytes), `kdf`, `labels:opt<str>`                                                                                                                                             |
| 2    | `key_slot`       | `kind:u8` (0 password, 1 recovery key, 2 password and key file, 3 member), `salt:hex`, `kdf:opt<kdf>`, `wrapped:hex`, `cipher:opt<str>`, then for a member slot only `kem:hex` (an ML-KEM-1024 ciphertext) |
| 3    | `key_epoch`      | `since:u64`, `previous:hex`                                                                                                                                                                                |
| 4    | `signer`         | `public_key:hex` (Ed25519, 32 bytes)                                                                                                                                                                       |
| 5    | `pq_signer`      | `public_key:hex`, `ml_dsa:hex` (1,952 or 2,592 bytes), `since:u64`                                                                                                                                         |
| 6    | `slh_signer`     | `public_key:hex`, `slh:hex` (32 or 64 bytes), `since:u64`                                                                                                                                                  |
| 7    | `signer_retired` | `public_key:hex`, `until:u64`                                                                                                                                                                              |
| 8    | `record`         | `id:u64`, `prev_hash:hex`, `ciphertext:hex`, `author:hex`, `signature:hex`, `pq_signature:opt<hex>`, `slh_signature:opt<hex>`, `db:opt<hex>`, `labels:opt<str>`, `cipher:opt<str>`, `time:opt<u64>`        |
| 9    | `seal`           | `author:hex`, `first:u64`, `last:u64`, `head:hex`, `pq_signature:hex`, `slh_signature:opt<hex>`                                                                                                            |
| 10   | `commit`         | `tag:hex` (HMAC-SHA-256), `root:opt<hex>`                                                                                                                                                                  |
| 11   | `grant`          | `public_key:hex`, `collections:str` (one name per line, joined by `0x0a`), `since:u64`                                                                                                                     |
| 12   | `key_raise`      | `public_key:hex`, `ml_dsa:hex` (the stronger key), `new_sig:hex`, `old_sig:hex`                                                                                                                            |
| 13   | `council`        | `members:str` (`ed25519:ml_dsa` hex per line), `k:u32`, `counts:str`, `state:hex`                                                                                                                          |
| 14   | `approval`       | `action:str`, `signatures:str` (`member:ed25519 sig:ml_dsa sig` hex per line, `:` between)                                                                                                                 |

## 3. Records

A record's signatures cover this text, where `n` is the format name (`vathidb`), `c` the
cipher label and every value is as it appears in memory (hex for hex fields):

```
n record v2|db=<db>|cipher=<c>[|time=<time>]|<id>|<prev_hash>|<ciphertext>|<author>
```

- Ed25519 signs it directly. ML-DSA and SLH-DSA sign it with the context `n record v1`.
- The cipher label is `aes-256-gcm-siv+xchacha20-poly1305` or, in older records,
  `aes-256-gcm+xchacha20-poly1305`; a database on the FIPS profile writes
  `aes-256-gcm+aes-256-gcm`. Any of them may have `lz4+` in front when compressed. Any other
  label is refused, so no other field can hide in it.
- A key's length names its algorithm: ML-DSA keys of 1,952 bytes are ML-DSA-65 and of 2,592
  bytes ML-DSA-87; SLH-DSA keys of 32 bytes are SLH-DSA-SHA2-128s and of 64 bytes
  SLH-DSA-SHA2-256s. Any other length is refused.
- A signer may have several keys of one kind. A record uses the newest one whose `since` is at
  most its `id`. A later key must have a `since` no lower than the one before it and a
  stronger algorithm, so a signer's level only goes up.
- Every record carries `db`, the database's salt, and `labels`, the file's name. A record
  with `time` must have `cipher`.
- `time` is milliseconds since 1970 UTC, and must not be less than the previous record's.
  Once a record carries a time, every later one must; the first record with a time must have
  `db` and `cipher`, so the time is signed.
- `hash = SHA-256(text ‖ signature ‖ ["|pq|" ‖ pq_signature] ‖ ["|slh|" ‖ slh_signature])`,
  where the signatures are their hex text. Each record's `prev_hash` is the hash of the one
  before it; record 0 points to 32 zero bytes.
- A record inside a batch may omit its post-quantum signatures if a `seal` by the same author
  covers it (`first ≤ id ≤ last`). The seal signs, with the context `n seal v1`:

```
n seal v1|db=<db>|author=<author>|first=<first>|last=<last>|head=<hash of record last>
```

A seal comes after the records it covers, seals come in order of `last`, and an author has at
most one seal with a given `last`. A seal needs its author's ML-DSA key, and its SLH-DSA key
exactly when the author has one, as they stand at `first` in the file's committed key lists. A
file breaking this is corrupt.

## 4. Merkle root

Leaves are `SHA-256(0x00 ‖ record hash)`, nodes `SHA-256(0x01 ‖ left ‖ right)`, and the tree
over n leaves splits at the largest power of two below n (RFC 9162, section 2.1.1). An empty tree's
root is SHA-256 of nothing.

## 5. Commit tag

Each `commit` carries HMAC-SHA-256, under the database's MAC key, of this text built from the
state after the entries before it (empty parts are left out as shown):

```
n|v<version>|kdf=<argon2id:m=<m>,t=<t>,p=<p> or pbkdf2-sha256:i=<i>>|salt=<salt>|slots=<slots>[|epochs=<epochs>]
|signers=<keys>|pq=<pq>|slh=<slh>[|retired=<retired>][|grants=<grants>][|council=<council>]|count=<records>|head=<last hash>[|root=<root>]
```

(one line; broken here for width). `keys` is the trusted Ed25519 keys joined by commas;
`pq` and `slh` are `ed25519:SHA-256(key):since` per key, hashing the key's raw bytes; `slots`
is `Kind:salt:kdf:SHA-256(wrapped)[:cipher][:kem=SHA-256(kem)]` per slot; `epochs` is
`since:SHA-256(previous)`; `retired` is `ed25519:until`; `grants` is
`ed25519:since:SHA-256(collections)`, the collection names joined by newlines; `council` is each
council's action text, then SHA-256 of each approval's action, a newline and its signatures. `wrapped`, `kem`
and `previous` are hashed as their hex text, not as the bytes it stands for. A reader without the password can't check the tag, but can
check everything else in sections 1 to 4, except grants: whether a limited signer kept to its
collections shows only in the decrypted records.
