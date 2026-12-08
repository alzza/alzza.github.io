/**
 * Home "latest" slot: the newest note that is not password-protected.
 * `notes` must already be sorted newest first (listNotes does that).
 * @template {{ passwordRequired?: boolean }} T
 * @param {T[]} notes
 * @returns {T | undefined}
 */
export function latestOpenNote(notes) {
  return notes.find((n) => !n.passwordRequired);
}
