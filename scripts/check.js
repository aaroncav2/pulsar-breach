const fs = require('fs');
const path = require('path');

const EXPECTED_ADMOB_APP_ID = 'ca-app-pub-3803404376404349~1215123011';
const EXPECTED_ADMOB_BANNER_ID = 'ca-app-pub-3803404376404349/8891121417';
const EXPECTED_ADMOB_INTERSTITIAL_ID = 'ca-app-pub-3803404376404349/9985032032';

const requiredFiles = [
  'www/index.html',
  'package.json',
  'capacitor.config.json',
  'privacy-policy.md',
  'play/assets/icon-512.png',
  'play/assets/capacitor-icon-foreground-1024.png',
  'play/assets/feature-graphic-1024x500.png',
  'play/assets/screenshot-1.png',
  'play/assets/screenshot-2.png'
];

let failed = false;
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(process.cwd(), file))) {
    console.error('MISSING:', file);
    failed = true;
  }
}

const html = fs.readFileSync('www/index.html', 'utf8');
if (html.includes('{{ADMOB_') || html.includes('REPLACE_WITH_ADMOB')) {
  console.error('ERROR: Unreplaced AdMob placeholder found in www/index.html');
  failed = true;
}

for (const [label, id] of [
  ['App ID', EXPECTED_ADMOB_APP_ID],
  ['Banner Unit ID', EXPECTED_ADMOB_BANNER_ID],
  ['Interstitial Unit ID', EXPECTED_ADMOB_INTERSTITIAL_ID]
]) {
  if (!html.includes(id)) {
    console.error(`ERROR: Expected AdMob ${label} (${id}) not found in www/index.html`);
    failed = true;
  }
}

for (const file of requiredFiles.filter(f => f.endsWith('.png'))) {
  if (fs.existsSync(file)) {
    const buf = fs.readFileSync(file);
    const colorType = buf[25];
    if (colorType !== 6) {
      console.error(`ERROR: ${file} has PNG colorType=${colorType} (expected 6 = RGBA)`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log('All release preflight checks passed.');
