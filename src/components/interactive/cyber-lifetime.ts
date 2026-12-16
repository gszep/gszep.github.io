// Observation years, not the publication years of the two report series.
export const intrusions = [
  { year: 2021, meanMinutesToSecondHost: 98, medianDaysToDiscovery: 21 },
  { year: 2022, meanMinutesToSecondHost: 84, medianDaysToDiscovery: 16 },
  { year: 2023, meanMinutesToSecondHost: 62, medianDaysToDiscovery: 10 },
  { year: 2024, meanMinutesToSecondHost: 48, medianDaysToDiscovery: 11 },
  { year: 2025, meanMinutesToSecondHost: 29, medianDaysToDiscovery: 14 },
];

// Epoch AI, FrontierMath Erdős, “Solved problems”, 15 December 2026.
// One ID per listed solution, including repeats on the same date. Only one
// case of #508 and one part of #713 appear in this snapshot. In a later
// snapshot the problem number alone may no longer identify a conjecture.
const reports: [string, number[]][] = [
  ['2026-08-27', [548]],
  ['2026-08-29', [74, 126]],
  ['2026-08-30', [1]],
  ['2026-09-01', [571]],
  ['2026-09-22', [126]],
  ['2026-09-23', [74]],
  ['2026-10-02', [74, 126]],
  ['2026-10-03', [1, 1, 74, 126]],
  ['2026-10-06', [3, 138, 172, 181, 184, 371, 431, 508, 821, 952, 970, 1083]],
  ['2026-10-21', [74]],
  ['2026-10-28', [74, 126]],
  ['2026-10-29', [1, 184, 548, 571, 595]],
  ['2026-11-07', [74, 74, 126, 126]],
  ['2026-11-19', [126]],
  ['2026-11-20', [74, 126]],
  ['2026-11-21', [74, 184]],
  ['2026-11-22', [548]],
  ['2026-11-23', [571]],
  ['2026-11-28', [1, 126, 184, 571]],
  ['2026-11-29', [126]],
  ['2026-11-30', [508]],
  ['2026-12-02', [138]],
  ['2026-12-03', [74]],
  ['2026-12-06', [548]],
  ['2026-12-12', [1, 66, 101, 104, 126, 138, 172, 184, 371, 508, 548, 571, 595, 1083]],
  ['2026-12-13', [74, 97, 713, 773, 821, 952, 970]],
];

// Work back from the date of the snapshot in four complete 28-day periods.
const period = 28 * 86_400_000;
const cutoff = Date.parse('2026-12-15');
const resolved = new Set<number>();
export const proofWindows = Array.from({ length: 4 }, (_, i) => {
  const end = cutoff - (3 - i) * period;
  const before = resolved.size;
  let solutions = 0;
  for (const [date, ids] of reports) {
    const time = Date.parse(date);
    if (time <= end - period || time > end) continue;
    solutions += ids.length;
    for (const id of ids) resolved.add(id);
  }
  return { end: new Date(end).toISOString().slice(0, 10), solutions, firsts: resolved.size - before };
});
