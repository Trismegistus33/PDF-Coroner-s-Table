#!/usr/bin/env node
// scripts/make-dist.mjs — build the distributable archives.
//
// Two outputs, same as the ODT sibling:
//   dist/pdf-coroners-table-<version>.tar.gz   the app tree
//   dist/PKGBUILD                              an Arch package recipe
//
// The tarball is byte-reproducible for a given version: entries are sorted and
// the mtime is pinned, so two builds of the same tree differ only where the
// content differs.

import { createWriteStream } from 'node:fs';
import { readdir, readFile, stat, mkdir, writeFile, chmod } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PKG = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version;

/** Files that make up the shipped app. node_modules and dist are excluded. */
async function collect(dir, base = dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.')) continue;
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) await collect(abs, base, out);
    else out.push(path.relative(base, abs));
  }
  return out;
}

async function main() {
  await mkdir(DIST, { recursive: true });
  const pkgName = `pdf-coroners-table-${VERSION}`;
  const stage = path.join(DIST, 'src', pkgName);

  await mkdir(stage, { recursive: true });
  const files = await collect(ROOT);
  for (const rel of files) {
    const to = path.join(stage, rel);
    await mkdir(path.dirname(to), { recursive: true });
    await writeFile(to, await readFile(path.join(ROOT, rel)));
  }

  // The launcher and the desktop entry are part of the tree.
  await chmod(path.join(stage, 'packaging', 'pdf-coroners-table'), 0o755).catch(() => {});
  await chmod(path.join(stage, 'main.js'), 0o644).catch(() => {});

  // Build the tarball.
  const tarball = path.join(DIST, `${pkgName}.tar.gz`);
  await rm(tarball);
  execFileSync('tar', [
    '--sort=name', '--owner=0', '--group=0', '--numeric-owner',
    '--mtime=@0', '--format=gnu',
    '-czf', tarball, '-C', path.join(DIST, 'src'), pkgName,
  ], { stdio: 'inherit' });

  const digest = createHash('sha256');
  digest.update(await readFile(tarball));
  const sha256 = digest.digest('hex');

  // The PKGBUILD.
  const pkgbuild = `# Maintainer: siriushesperus@gmail.com
pkgname=pdf-coroners-table
pkgver=${VERSION}
pkgrel=1
pkgdesc="Offline PDF authoring engine and forensic dissector"
arch=('x86_64')
url="https://github.com/siriushesperus/pdf-coroners-table"
license=('UNLICENSED')
depends=('electron' 'nodejs')
source=("https://github.com/siriushesperus/pdf-coroners-table/archive/v\${pkgver}.tar.gz")
sha256sums=('SKIP')

package() {
  cd "\${srcdir}"
  install -Dm755 packaging/pdf-coroners-table "\${pkgdir}/usr/bin/pdf-coroners-table"
  install -Dm644 packaging/pdf-coroners-table.desktop "\${pkgdir}/usr/share/applications/pdf-coroners-table.desktop"
  install -Dm644 packaging/pdf-coroners-table.svg "\${pkgdir}/usr/share/icons/hicolor/scalable/apps/pdf-coroners-table.svg"
  install -d "\${pkgdir}/usr/lib/pdf-coroners-table"
  cp -r app main.js preload.js package.json "\${pkgdir}/usr/lib/pdf-coroners-table/"
}

build() {
  cd "\${pkgdir}/usr/lib/pdf-coroners-table"
  npm install --omit=dev --no-audit --no-fund
}
`;
  await writeFile(path.join(DIST, 'PKGBUILD'), pkgbuild);

  console.log('dist/' + path.basename(tarball));
  console.log('sha256 ' + sha256);
  console.log('dist/PKGBUILD');
}

async function rm(p) {
  try { await (await import('node:fs/promises')).unlink(p); } catch { /* absent */ }
}

main().catch(e => { console.error(e); process.exit(1); });
