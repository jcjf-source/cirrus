// All gameplay writes still commit one v2 crew. Keep the exact bytes we
// opened, including a legacy fallback. An older tab must yield if that value
// changes, even during pagehide before it has received a storage event.
import { SAVE, LEGACY, decode, newAccount } from './saves.js';

export const BACKUP = 'cirrus.backup.v1';
export const backupLabels = { original: 'Before the first update', reset: 'Before a hero reset', manual: 'Saved by you' };
export const saveWarnings = {
  conflict: 'Your crew changed in another tab. Saving here has stopped. Export this run before reloading.',
  unavailable: 'Browser storage is unavailable. Export your crew to keep this session.',
  protected: 'This browser save is unreadable or newer than the game. The original is protected.',
  storage: 'The browser could not save. Check free space or export your crew from Characters.',
  invalid: 'This session could not be verified. The last readable save is intact.',
  backup: 'Could not make a recovery copy. The hero was not reset.',
  backupChanged: 'The recovery copy changed. Nothing was replaced. Review the latest copy in Characters.',
};

export function readBackup(raw) {
  if (raw === null) return null;
  const data = JSON.parse(raw);
  if (data?.v !== 1 || !Number.isSafeInteger(data.at) || !Number.isFinite(new Date(data.at).getTime()) ||
      typeof data.reason !== 'string' || !Object.hasOwn(backupLabels, data.reason) || typeof data.raw !== 'string')
    throw new Error('Unreadable recovery copy.');
  return { ...data, account: decode(data.raw) };
}

export class CrewStore {
  constructor(storage) {
    this.storage = storage;
  }
  open() {
    this.primary = this.storage.getItem(SAVE);
    this.legacy = this.primary === null ? this.storage.getItem(LEGACY) : null;
    this.original = this.primary ?? this.legacy;
    const account = this.original === null ? newAccount() : decode(this.original);
    this.ready = true;
    return account;
  }
  check() {
    if (!this.ready) return 'protected';
    if (this.conflict) return 'conflict';
    try {
      if (this.storage.getItem(SAVE) !== this.primary ||
          (this.primary === null && this.storage.getItem(LEGACY) !== this.legacy)) {
        this.conflict = true;
        return 'conflict';
      }
      return '';
    } catch {
      return 'storage';
    }
  }
  // A preview or reset can stay open while another tab replaces only the
  // recovery slot. Remember its exact contents, even if absent or damaged.
  backupVersion() {
    return this.storage.getItem(BACKUP);
  }
  backup() {
    return readBackup(this.backupVersion());
  }
  putCopy(raw, reason) {
    this.storage.setItem(BACKUP, JSON.stringify({ v: 1, at: Date.now(), reason, raw }));
  }
  keep(account, reason = 'manual', version) {
    const issue = this.check();
    if (issue) return issue;
    try {
      const raw = JSON.stringify(account);
      decode(raw);
      if (version !== undefined && this.backupVersion() !== version) return 'backupChanged';
      this.putCopy(raw, reason);
      return '';
    } catch {
      return 'backup';
    }
  }
  save(account, beforeReset, version) {
    const issue = this.check();
    if (issue) return issue;
    let raw;
    try {
      raw = JSON.stringify(account);
      if (raw === this.primary && !beforeReset) return '';
      // Never turn a running session into a save the next load cannot read.
      decode(raw);
    } catch {
      return 'invalid';
    }
    if (beforeReset) {
      const error = this.keep(beforeReset, 'reset', version);
      if (error) return error;
    }
    const changed = this.check();
    if (changed) return changed;
    try {
      this.storage.setItem(SAVE, raw);
    } catch {
      return 'storage';
    }
    this.primary = raw;
    // Seed the one recovery slot from the first existing crew we upgrade.
    // A quota failure here must never cost the current voyage or reset a
    // manual copy. Normal autosaves never rotate a recovery slot.
    if (this.original != null && !this.checkedBackup) {
      this.checkedBackup = true;
      try {
        if (this.storage.getItem(BACKUP) === null) this.putCopy(this.original, 'original');
      } catch { /* The main save already succeeded. */ }
    }
    return '';
  }
}
