// Daily counts, no host, product or incident data. CISA KEV 2026.12.11.
// Each window starts on the given date. Count records whose dueDate is
// exactly three calendar days after dateAdded. All other entries are excluded.
export const windows = [
  { start: '2026-08-16', arrivals: [0,1,4,0,1,1,0,0,1,1,3,2,0,0,0,0,0,5,0,0,0,0,0,2,3,2,2,0,0,1] },
  { start: '2026-09-15', arrivals: [0,3,0,3,0,0,1,4,0,2,3,0,2,0,0,1,1,2,0,1,0,0,0,5,0,0,0,0,2,4] },
  { start: '2026-10-15', arrivals: [1,2,0,0,0,3,0,0,2,0,0,2,0,1,2,1,0,0,0,1,0,0,0,0,0,4,2,0,0,2] },
  { start: '2026-11-14', arrivals: [0,0,0,0,3,0,4,0,0,2,3,8,0,3,0,0,1,0,0,0,3,0,0,1,0,4,3,1,0,0] },
];

// FIFO with equal-sized jobs, an empty start and no banking unused capacity.
// Day zero and the due date are both usable. Assign slots past the window
// too, so late arrivals get the same opportunity as early ones.
export function replay(arrivals: number[], capacity: number) {
  let nextSlot = 0;
  return arrivals.map((count, day) => {
    nextSlot = Math.max(nextSlot, day * capacity);
    nextSlot += count;
    const overdue = nextSlot - (day + 4) * capacity;
    return Math.min(count, Math.max(0, overdue));
  });
}
