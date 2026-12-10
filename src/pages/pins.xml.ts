// Pinterest auto-publish feed with every printable and story (the per-board feeds are in src/pages/pins/).
import { pinFeed } from '../lib/pinfeed';
export async function GET(context) { return pinFeed(context.site); }
