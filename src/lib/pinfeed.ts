// Shared builder for the Pinterest RSS feeds (/pins.xml and one feed per board at /pins/<board>.xml).
import rss from '@astrojs/rss';
import fs from 'node:fs';
import path from 'node:path';
import { allPrintables } from './printables';
import { allStories } from './stories';
import { SITE } from './site';

// One feed per Pinterest board. Each feed is added in Pinterest (Settings > Bulk create Pins > Auto-publish) to the board of the same name.
export const BOARDS: Record<string, { name: string; match: (cat: string) => boolean }> = {
  'coloring-pages': { name: 'Free Coloring Pages for Kids', match: (c) => c === 'Coloring Pages' },
  'activities': { name: 'Printable Games and Activities for Kids', match: (c) => c === 'Activities' },
  'holiday': { name: 'Holiday Printables for Kids', match: (c) => c === 'Holiday Printables' },
  'charts-routines': { name: 'Chore Charts and Routines for Kids', match: (c) => ['Chore and Reward Charts', 'Daily Routines', 'For Parents'].includes(c) },
  'stories': { name: 'Short Stories for Kids', match: (c) => c === 'Stories' },
};

export async function pinFeed(site: URL | undefined, board?: string) {
  const b = board ? BOARDS[board] : undefined;
  const entries = [
    ...(await allPrintables()).map((p) => ({ p, pin: `${p.data.slug}.png`, link: `/${p.data.slug}/`, cat: p.data.category as string })),
    ...(await allStories()).map((p) => ({ p, pin: `stories-${p.data.slug}.png`, link: `/stories/${p.data.slug}/`, cat: 'Stories' })),
  ].filter((e) => !b || b.match(e.cat))
   .sort((a, b) => b.p.data.date.valueOf() - a.p.data.date.valueOf()).slice(0, 120)
   .filter((e) => fs.existsSync(path.join(process.cwd(), 'public/pins', e.pin)));
  return rss({
    title: b ? `${SITE.name}: ${b.name}` : `${SITE.name} Pins`,
    description: b ? `${b.name}. Free to color online or print.` : 'Free printable coloring pages, games, charts and stories for kids. Color online or print free.',
    site: site ?? SITE.url,
    xmlns: { media: 'http://search.yahoo.com/mrss/' },
    items: entries.map(({ p, pin, link, cat }) => {
      const img = `${SITE.url}/pins/${pin}`;
      const bytes = fs.statSync(path.join(process.cwd(), 'public/pins', pin)).size;
      return {
        title: p.data.title,
        description: p.data.description,
        pubDate: p.data.date,
        link,
        categories: [cat],
        enclosure: { url: img, length: bytes, type: 'image/png' },
        customData: `<media:content url="${img}" medium="image" type="image/png" width="1000" height="1500"/>`,
      };
    }),
  });
}
