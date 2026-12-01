/** Dates in content files are written as "YYYY-MM-DD", e.g. "2027-02-14". */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(value: string): [number, number, number] | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** True for a real calendar date in YYYY-MM-DD form ("2027-02-30" is rejected). */
export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const p = parts(value);
  if (!p) return false;
  const [year, month, day] = p;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const longDate = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** "2027-02-14" → "February 14, 2027". Uses UTC so the day never shifts. */
export function formatDate(value: string): string {
  const p = parts(value);
  if (!p) return value;
  const [year, month, day] = p;
  return longDate.format(new Date(Date.UTC(year, month - 1, day)));
}
