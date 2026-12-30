// Related links that spread internal links across the whole site, not just to the newest pages.
// Picks preferred items first, each group ordered by how close its date is to the current page, so every
// page is linked from its neighbors (older pages keep getting links as new ones are added).
type Dated = { data: { slug: string; date: Date } };
export function nearby<T extends Dated>(list: T[], self: { slug: string; date: Date }, n: number, prefer: (x: T) => boolean = () => false): T[] {
  const t = self.date.valueOf();
  const dist = (x: T) => Math.abs(x.data.date.valueOf() - t);
  const pool = list.filter((x) => x.data.slug !== self.slug);
  const a = pool.filter(prefer).sort((x, y) => dist(x) - dist(y));
  const b = pool.filter((x) => !prefer(x)).sort((x, y) => dist(x) - dist(y));
  return [...a, ...b].slice(0, n);
}
