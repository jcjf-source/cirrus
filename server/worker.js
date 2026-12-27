// Entry point. Cloudflare accepts only handlers as exports here, so the rest is in scores.js.
import { handle } from './scores.js';

export default { fetch: (request, env) => handle(request, env) };
