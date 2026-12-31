// The FAQ: shown on the page, and read by the structured data and llms-full.txt.
export const questions: [question: string, answer: string][] = [
  [
    "What if I lose my password?",
    "You can still get in with your recovery key, if you made one. If you lose every way in, the data is gone. No one can recover it for you.",
  ],
  [
    "Can you read my data?",
    "No. There is no server and no back door. The file and its keys stay with you.",
  ],
  [
    "What if someone steals the file?",
    "They can't read your records without your password, recovery key or key file. A weak password can still be guessed, so choose a strong one.",
  ],
  [
    "What if someone changes the file?",
    "Changes made without your keys are caught at the next check. An older copy put back in its place is caught too, if this computer has opened a newer one.",
  ],
  [
    "Will it hold up against quantum computers?",
    "Records are signed twice, and one of those signatures, ML-DSA, resists known quantum attacks. AES-256 encryption keeps a large margin against them.",
  ],
  ["Can I use it for real data today?", "Not for real secrets yet. It is a preview release."],
  ["Is it free to use?", "Yes. It is open source, under the MIT or Apache 2.0 license."],
];
