import { readdir, readFile } from 'node:fs/promises';
import { join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import { siteConfig } from '../apps/web/site.config.ts';

const dist = fileURLToPath(new URL('../apps/web/dist/', import.meta.url));
const origin = new URL(siteConfig.url).origin;
const urlAttributes = new Set(['href', 'src', 'poster', 'action']);
const islandAttributes = new Set(['component-url', 'renderer-url', 'before-hydration-url']);

function readPage(html) {
  const anchors = new Set();
  const links = [];

  function visit(node) {
    for (const { name, value } of node.attrs ?? []) {
      if (name === 'id' || (node.tagName === 'a' && name === 'name')) anchors.add(value);
      if ((urlAttributes.has(name) && node.tagName !== 'base')
        || (node.tagName === 'astro-island' && islandAttributes.has(name))) {
        links.push({ value, line: node.sourceCodeLocation?.attrs?.[name]?.startLine });
      }
    }
    node.childNodes?.forEach(visit);
  }

  visit(parse(html, { sourceCodeLocationInfo: true }));
  return { anchors, links };
}

function pageUrl(file) {
  const path = file === 'index.html' ? '' : file.replace(/\/index\.html$/, '/');
  return new URL('/' + path, origin);
}

function resolveFile(url, files) {
  const path = posix.normalize(decodeURIComponent(url.pathname)).replace(/^\/+/, '');
  const candidates = path === '' || path.endsWith('/')
    ? [path + 'index.html']
    : [path, path + '.html', path + '/index.html'];
  return candidates.find((candidate) => files.has(candidate));
}

async function checkLinks() {
  const entries = await readdir(dist, { recursive: true, withFileTypes: true });
  const files = new Set(entries.filter((entry) => entry.isFile()).map((entry) =>
    relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/'),
  ));
  if (!files.has('index.html')) throw new Error('Build the site with pnpm build before checking links.');

  const pages = new Map(await Promise.all(
    Array.from(files).filter((file) => file.endsWith('.html')).sort().map(async (file) =>
      [file, readPage(await readFile(join(dist, file), 'utf8'))],
    ),
  ));
  const failures = new Set();
  let checked = 0;

  for (const [file, page] of pages) {
    const base = pageUrl(file);
    for (const { value, line } of page.links) {
      const location = line ? file + ':' + line : file;
      try {
        const url = new URL(value, base);
        if (url.origin !== origin) continue;
        checked++;

        const target = resolveFile(url, files);
        if (!target) {
          failures.add(`${location} → ${value} (missing file)`);
          continue;
        }
        const fragment = decodeURIComponent(url.hash.slice(1));
        if (fragment && fragment.toLowerCase() !== 'top'
          && pages.has(target) && !pages.get(target).anchors.has(fragment)) {
          failures.add(`${location} → ${value} (missing anchor)`);
        }
      } catch {
        failures.add(`${location} → ${value} (invalid URL)`);
      }
    }
  }

  if (failures.size > 0) {
    console.error(Array.from(failures).join('\n'));
    process.exitCode = 1;
  }
  console.log(`Checked ${checked} local references across ${pages.size} HTML pages.`);
}

try {
  await checkLinks();
} catch (error) {
  console.error(error.code === 'ENOENT' ? 'Build the site with pnpm build before checking links.' : error.message);
  process.exitCode = 1;
}
