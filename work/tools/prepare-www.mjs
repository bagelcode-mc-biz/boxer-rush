// Copies the single-file build into the Capacitor web folder as index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const source=path.join(root,'outputs/boxer-rush.html'),target=path.join(root,'app/www/index.html');
if(!fs.existsSync(source))throw new Error('Run node work/build.mjs first: outputs/boxer-rush.html is missing');
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.copyFileSync(source,target);
console.log('app/www/index.html ready · '+fs.statSync(target).size.toLocaleString()+' bytes');
