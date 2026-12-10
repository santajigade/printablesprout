// One Pinterest feed per board: /pins/coloring-pages.xml, /pins/activities.xml, /pins/holiday.xml, /pins/charts-routines.xml, /pins/stories.xml
import { pinFeed, BOARDS } from '../../lib/pinfeed';
export function getStaticPaths() { return Object.keys(BOARDS).map((board) => ({ params: { board } })); }
export async function GET({ params, site }) { return pinFeed(site, params.board); }
