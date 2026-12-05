import { copyFile, mkdir } from 'node:fs/promises';
const root = new URL('../node_modules/@spelling-creator/spellophone/', import.meta.url);
const target = new URL('../public/speech/', import.meta.url);
await mkdir(target, { recursive: true });
for (const file of ['manifest.json','core.bin.gz','en_dict.gz']) {
  await copyFile(new URL('espeak-ng-data/'+file,root),new URL(file,target));
}
await copyFile(new URL('wasm/espeak-ng.wasm',root),new URL('espeak-ng.wasm',target));
await copyFile(new URL('LICENSE',root),new URL('LICENSE',target));
