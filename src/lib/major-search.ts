const STOP = new Set(["and", "of", "for", "the", "in"]);
// Abbreviations whose initials match several majors, pointed at the one students mean.
const ALIASES: Record<string, string[]> = {
  cs: ["Computer Science"],
  ce: ["Computer Engineering", "Civil Engineering"],
  ece: ["Electrical Engineering", "Computer Engineering"],
  ee: ["Electrical Engineering"],
  me: ["Mechanical Engineering"],
};
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function score(major: string, query: string, tokens: string[]): number | null {
  const name = fold(major);
  if (ALIASES[query]?.includes(major)) return -1;
  if (name.startsWith(query)) return 0;
  const words = name.split(" ");
  const free = [...words];
  const all = tokens.every((t) => {
    const i = free.findIndex((w) => w.startsWith(t));
    if (i === -1) return false;
    free.splice(i, 1);
    return true;
  });
  if (all) return words[0].startsWith(tokens[0]) ? 1 : 2;
  const initials = words.filter((w) => !STOP.has(w)).map((w) => w[0]).join("");
  if (tokens.length === 1 && query.length >= 2 && initials.startsWith(query)) return 3;
  return null;
}

/** Majors matching a query by name prefix, word prefixes in any order ("comp eng"), or initials ("cs"). */
export function searchMajors(query: string, majors: readonly string[]): string[] {
  const q = fold(query);
  if (!q) return [...majors];
  const tokens = q.split(" ");
  return majors
    .map((m, i) => ({ m, i, s: score(m, q, tokens) }))
    .filter((r) => r.s !== null)
    .sort((a, b) => a.s! - b.s! || a.i - b.i)
    .map((r) => r.m);
}
