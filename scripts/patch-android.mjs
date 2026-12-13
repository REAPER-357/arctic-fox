// Android patches for Arctic Fox. Safe to re-run: every step checks before changing anything.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const main = join(root, 'android', 'app', 'src', 'main');
const manifestPath = join(main, 'AndroidManifest.xml');

if (!existsSync(manifestPath)) {
  console.log('No android/ project yet. Run "npm run android:add" first. Nothing to patch.');
  process.exit(0);
}

const write = (p, text) => {
  mkdirSync(dirname(p), { recursive: true });
  if (!existsSync(p) || readFileSync(p, 'utf8') !== text) writeFileSync(p, text);
};

/* ---- 1. Manifest: privacy-friendly defaults, no cleartext, no cloud backup ---- */
let m = readFileSync(manifestPath, 'utf8');
const original = m;
const setAppAttr = (name, value) => {
  const re = new RegExp(`android:${name}="[^"]*"`);
  if (re.test(m)) m = m.replace(re, `android:${name}="${value}"`);
  else m = m.replace('<application', `<application\n        android:${name}="${value}"`);
};
setAppAttr('allowBackup', 'false');
setAppAttr('usesCleartextTraffic', 'false');
if (!m.includes('android.permission.INTERNET')) {
  m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>');
}
if (m !== original) writeFileSync(manifestPath, m);

/* ---- 2. Launcher icon: vector adaptive icon generated here, no image files to copy ---- */
write(join(main, 'res', 'values', 'ic_launcher_background.xml'),
`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#000000</color>
</resources>
`);

write(join(main, 'res', 'drawable', 'ic_launcher_foreground.xml'),
`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- fox head -->
    <path android:fillColor="#10B981" android:pathData="M30,34 L40,48 L54,45 L68,48 L78,34 L80,56 C80,70 68,80 54,84 C40,80 28,70 28,56 Z" />
    <!-- face -->
    <path android:fillColor="#F8FAFC" android:pathData="M38,56 C44,54 50,58 54,66 C58,58 64,54 70,56 C68,68 62,76 54,80 C46,76 40,68 38,56 Z" />
    <!-- nose -->
    <path android:fillColor="#000000" android:pathData="M51,72 L57,72 L54,76 Z" />
    <!-- eyes -->
    <path android:fillColor="#000000" android:pathData="M43,58 L48,59.5 L47,62 L42.5,60.5 Z" />
    <path android:fillColor="#000000" android:pathData="M65,58 L60,59.5 L61,62 L65.5,60.5 Z" />
</vector>
`);

for (const name of ['ic_launcher', 'ic_launcher_round']) {
  write(join(main, 'res', 'mipmap-anydpi-v26', `${name}.xml`),
`<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`);
}

/* ---- 3. Status bar / theme color ---- */
const stylesPath = join(main, 'res', 'values', 'styles.xml');
if (existsSync(stylesPath)) {
  let s = readFileSync(stylesPath, 'utf8');
  if (!s.includes('android:statusBarColor')) {
    s = s.replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/, '$1\n        <item name="android:statusBarColor">#000000</item>\n        <item name="android:navigationBarColor">#000000</item>');
    writeFileSync(stylesPath, s);
  }
}

console.log('Android patches applied (manifest, launcher icon, bar colors).');
