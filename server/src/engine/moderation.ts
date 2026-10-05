// Escalating enforcement ladder — warnings before bans.

export interface Escalation {
  action: "WARN" | "RESTRICT" | "SUSPEND" | "BAN";
  status: "ACTIVE" | "MSG_RESTRICTED" | "SUSPENDED" | "BANNED";
  durationHours: number | null;
  label: string;
}

export const LADDER: Escalation[] = [
  { action: "WARN", status: "ACTIVE", durationHours: null, label: "Warning" },
  { action: "RESTRICT", status: "MSG_RESTRICTED", durationHours: 24, label: "24h messaging restriction" },
  { action: "SUSPEND", status: "SUSPENDED", durationHours: 24 * 7, label: "7-day suspension" },
  { action: "BAN", status: "BANNED", durationHours: null, label: "Permanent ban" },
];

/** Given the number of strikes AFTER this violation (1-based), what happens? */
export function escalate(strikeCount: number): Escalation {
  const i = Math.max(1, strikeCount) - 1;
  return LADDER[Math.min(i, LADDER.length - 1)];
}
