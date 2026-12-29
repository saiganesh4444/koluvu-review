import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
export async function sourceFingerprint() {
  const inputs = ['rust/browser/Cargo.lock', 'rust/browser/Cargo.toml', 'rust/browser/build.rs',
    'rust/assets/manifest.webmanifest'];
  for (const dir of ['rust/src', 'rust/templates', 'rust/data', 'rust/assets/tour']) {
    for (const name of await readdir(dir,{recursive:true})) {
      if (/\.(rs|html|json|wav)$/.test(name)) inputs.push(dir+'/'+name.replaceAll('\\','/'));
    }
  }
  const hash = createHash('sha256');
  for (const path of inputs.sort()) {
    const bytes = await readFile(path);
    hash.update(path+'\0').update(path.endsWith('.wav') ? bytes : bytes.toString('utf8').replaceAll('\r\n','\n'));
    hash.update('\0');
  }
  return hash.digest('hex');
}
