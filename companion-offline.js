/* Offline copy of the local Companion shell. Game state keeps its existing storage. */
const scope = new URL(self.registration.scope);
const index = new URL('index.html', scope);
const cachePrefix = 'rpg-companion-shell:' + scope.pathname + ':';
const cacheVersion = cachePrefix + 'ds-compact-tablet-v1.1.0';

function localAssets(text, origin, pattern) {
  return [...text.matchAll(pattern)].map(match => new URL(match[1], origin))
    .filter(url => url.href.startsWith(scope.href) && /\.(js|css|png|webp|svg|ico|webmanifest)$/.test(url.pathname));
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const response = await fetch(index, {cache: 'reload'});
  if (!response.ok) throw new Error('Application indisponible');
  const html = await response.clone().text();
  const assets = localAssets(html, index, /\b(?:src|href)="([^"<>]+)"/g);
  const styles = assets.filter(url => url.pathname.endsWith('.css'));
  const cssAssets = await Promise.all(styles.map(async url => {
    const css = await fetch(url);
    return css.ok ? localAssets(await css.text(), url, /url\(['"]?([^'")]+)['"]?\)/g) : [];
  }));
  const provenance = await fetch(new URL('design-system/characteristics/v1.0.1/source.json', scope));
  if (!provenance.ok) throw new Error('Bibliothèque premium indisponible');
  const {icons} = await provenance.json();
  const premium = Object.values(icons).map(({path}) => new URL(path, scope));
  const appImages = [
  "assets/samoth-spells/animateobjects.webp",
  "assets/samoth-spells/bindingice.webp",
  "assets/samoth-spells/cone.webp",
  "assets/samoth-spells/counter.webp",
  "assets/samoth-spells/cure.webp",
  "assets/samoth-spells/default.svg",
  "assets/samoth-spells/disintegrate.webp",
  "assets/samoth-spells/dragon.webp",
  "assets/samoth-spells/dragonbreath.webp",
  "assets/samoth-spells/fog.webp",
  "assets/samoth-spells/frostbite.webp",
  "assets/samoth-spells/hands.webp",
  "assets/samoth-spells/haste.webp",
  "assets/samoth-spells/illusion.webp",
  "assets/samoth-spells/invisibility.webp",
  "assets/samoth-spells/magehand.webp",
  "assets/samoth-spells/orb.webp",
  "assets/samoth-spells/prestidigitation.webp",
  "assets/samoth-spells/radiance.webp",
  "assets/samoth-spells/rayon.webp",
  "assets/samoth-spells/shield.webp",
  "assets/samoth-spells/storm.webp",
  "assets/samoth-spells/vortex.webp",
  "assets/samoth-spells/wall.webp",
  "assets/samoth-spells/water.webp",
  "assets/grimoire-icons/grimoire-circle.svg",
  "assets/grimoire-icons/grimoire-fireball.svg",
  "assets/grimoire-icons/grimoire-flame.svg",
  "assets/grimoire-icons/grimoire-heal.svg",
  "assets/grimoire-icons/grimoire-slow.svg",
  "assets/fx/dragon-alpha-mask.webp",
  "assets/fx/samoth-dragon-hd.jpg",
  "assets/fx/samoth-dragon-summon.webp"
].map(path => new URL(path, scope));
  const cache = await caches.open(cacheVersion);
  const urls = new Set([...assets, ...cssAssets.flat(), ...premium, ...appImages].map(url => url.href));
  await Promise.all([...urls].map(async url => {
    const asset = await fetch(url);
    if (asset.ok) await cache.put(url, asset);
    else if (premium.some(icon => icon.href === url)) throw new Error('Pictogramme premium indisponible');
  }));
  await cache.put(index, response);
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheVersion).map(key => caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(scope.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheVersion);
    const shell = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === index.pathname);
    try {
      const response = await fetch(request);
      if (response.ok && (shell || /\.(js|css|png|webp|svg|ico|webmanifest)$/.test(url.pathname))) {
        await cache.put(shell ? index : request, response.clone());
      }
      return response;
    } catch {
      return await cache.match(shell ? index : request) || Response.error();
    }
  })());
});
