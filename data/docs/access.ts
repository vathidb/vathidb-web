import type { DocPage } from "./types";

export const access: DocPage = {
  slug: "access",
  group: "Guides",
  title: "Passwords and keys",
  description:
    "Change the password, make a recovery key, require a key file, add members with their own post-quantum keys, or keep a key in a hardware device.",
  blocks: [
    {
      p: "A stolen file can't be read without its password, recovery key or key file. There is no server and no back door, so keep at least one way in safe.",
    },
    { h: "Password" },
    {
      p: "Passwords are stretched with Argon2id. Your data is only as safe as your password, so use a long one, such as four random words.",
    },
    { code: "vathidb passwd db", lang: "sh" },
    { h: "Recovery key" },
    {
      p: "A recovery key resets the password if you forget it. It can be split into shares, where any few of them open the database.",
    },
    {
      code: `vathidb recovery-key db
vathidb recovery-key db --split 2/3   # three shares, any two open it
vathidb recover db`,
      lang: "sh",
    },
    { h: "Key file" },
    {
      p: "With a key file required, the password alone can't open the database, so a stolen copy can't be cracked by guessing the password. Keep the key file apart from the database.",
    },
    {
      code: `vathidb use-key-file db ~/db.key
vathidb --key-file ~/db.key get db 0
vathidb --key-file ~/db.key drop-key-file db`,
      lang: "sh",
    },
    { h: "Members" },
    {
      p: "Another person can open the database with their own post-quantum ML-KEM-1024 key, with no shared password. The member makes a key and sends the public part; the owner adds it.",
    },
    {
      code: `vathidb member-key ~/gosika.key               # the member runs this
vathidb add-member db vathidb-member-pub-...  # the owner adds the public key
vathidb --member-key ~/gosika.key get db 0`,
      lang: "sh",
    },
    { h: "Hardware key" },
    {
      p: "A key command keeps the second key in a hardware token, HSM or key server. The program gets a challenge in hex on stdin and prints the answer in hex, such as an HMAC-SHA256 computed by the device. It needs a recovery key first, and the device must give the same answer every time.",
    },
    {
      code: `vathidb use-key-command db ./ask-my-device
vathidb --key-command ./ask-my-device get db 0`,
      lang: "sh",
    },
    { h: "Signers and permissions" },
    {
      list: [
        "`rotate_keys` changes the root secret for new records; older records stay readable.",
        "`retire_signer` retires a signer's key; their earlier records still verify.",
        "`grant` limits a trusted signer to documents in chosen collections. It limits writes, not reads, and is checked on every write and every open.",
      ],
    },
  ],
};
