import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const IMAGES_DIR = path.join(ROOT_DIR, 'src', 'assets', 'images');
const OUT_DIR = path.join(ROOT_DIR, 'docs');
const OUT_HTML = path.join(OUT_DIR, 'index.html');

// 1. Build clean production bundle (NODE_ENV=production strips jsxDEV metadata).
execFileSync('npx', ['vite', 'build'], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: 'production' },
});

const distHtmlPath = path.join(DIST_DIR, 'index.html');
let html = fs.readFileSync(distHtmlPath, 'utf8');

// 2. Inline stylesheet.
const cssMatch = html.match(/<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!cssMatch) {
  throw new Error('Could not find stylesheet link in dist/index.html');
}
const cssRelPath = cssMatch[1].replace(/^\.\//, '').replace(/^\//, '');
let css = fs.readFileSync(path.join(DIST_DIR, cssRelPath), 'utf8');

// 3. Inline JS module bundle.
const jsMatch = html.match(/<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
if (!jsMatch) {
  throw new Error('Could not find module script tag in dist/index.html');
}
const jsRelPath = jsMatch[1].replace(/^\.\//, '').replace(/^\//, '');
let js = fs.readFileSync(path.join(DIST_DIR, jsRelPath), 'utf8');

// 4. Inline all images as optimized base64 data URIs.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chilgeuk-img-'));
let hasImageMagick = false;
try {
  execFileSync('convert', ['-version'], { stdio: 'ignore' });
  hasImageMagick = true;
} catch {
  hasImageMagick = false;
}

const imageFiles = fs
  .readdirSync(IMAGES_DIR)
  .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
  .sort();

let totalRawBytes = 0;
let totalOptBytes = 0;

try {
  for (const filename of imageFiles) {
    const srcPath = path.join(IMAGES_DIR, filename);
    const rawBuf = fs.readFileSync(srcPath);
    totalRawBytes += rawBuf.length;

    let finalBuf = rawBuf;
    let mime = 'image/jpeg';
    if (filename.toLowerCase().endsWith('.png')) mime = 'image/png';
    if (filename.toLowerCase().endsWith('.webp')) mime = 'image/webp';

    if (hasImageMagick && mime === 'image/jpeg') {
      const optPath = path.join(tmpDir, filename);
      execFileSync('convert', [
        srcPath,
        '-strip',
        '-quality',
        '80',
        '-sampling-factor',
        '4:2:0',
        optPath,
      ]);
      const optBuf = fs.readFileSync(optPath);
      if (optBuf.length < rawBuf.length) {
        finalBuf = optBuf;
      }
    }

    totalOptBytes += finalBuf.length;
    const dataUri = `data:${mime};base64,${finalBuf.toString('base64')}`;
    const targetUrl = `/src/assets/images/${filename}`;

    js = js.replaceAll(targetUrl, dataUri);
    css = css.replaceAll(targetUrl, dataUri);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (js.includes('/src/assets/images/') || css.includes('/src/assets/images/')) {
  throw new Error('Found unreplaced /src/assets/images/ reference in standalone bundle.');
}

// 5. Escape closing script sequences before embedding JS inline.
const safeJs = js.replace(/<\/script/gi, '<\\/script');
const safeCss = css.replace(/<\/style/gi, '<\\/style');

// Replace stylesheet link in <head> with inline <style>.
html = html.replace(cssMatch[0], () => `<style>\n${safeCss}\n</style>`);

// Remove original external module script tag from <head>, append inline script before </body>.
html = html.replace(jsMatch[0], '');
html = html.replace(
  '</body>',
  () => `  <script type="module">\n${safeJs}\n  </script>\n  </body>`,
);

// 6. Write standalone docs/index.html and .nojekyll for GitHub Pages.
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_HTML, html, 'utf8');
fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '', 'utf8');

const outSizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(
  `Standalone bundle created: docs/index.html (${outSizeKb} KB, images ${(
    totalRawBytes / 1024
  ).toFixed(0)} KB -> ${(totalOptBytes / 1024).toFixed(0)} KB)`,
);
