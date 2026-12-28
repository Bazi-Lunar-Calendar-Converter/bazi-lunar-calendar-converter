// Gathers the web page, the converter and the calendar library into dist/, ready for any static web host.
import { cp, mkdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const at = (path) => new URL(path, root);

await rm(at('dist/'), { recursive: true, force: true });
await mkdir(at('dist/vendor/'), { recursive: true });
await cp(at('web/'), at('dist/'), { recursive: true });
await cp(at('src/'), at('dist/src/'), { recursive: true });
await cp(at('node_modules/tyme4ts/dist/lib/index.mjs'), at('dist/vendor/tyme4ts.js'));
await cp(at('node_modules/tyme4ts/LICENSE'), at('dist/vendor/tyme4ts-LICENSE.txt'));
