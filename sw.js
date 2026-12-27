/* FamiliarDay service worker: lets the installed app open and work offline.
 *
 * - App code (HTML, JS, CSS, icons) is saved when the app is installed, from a
 *   list the build writes into PRECACHE below. In development the list is
 *   empty and this worker is not registered at all.
 * - 3D models, textures and the sky map (about 100 MB) are saved the first
 *   time each is used, so an activity works offline once it has been opened.
 * - /api/ (the AI Companion) is never saved: it always goes to the network,
 *   and the app falls back to its offline helper when that fails.
 * - A new version waits for the next launch: it never reloads the page while
 *   someone is in the middle of an activity.
 */

const BUILD = "cdb213dda30f"
const PRECACHE = ["./","./app-icons/apple-touch-icon.png","./app-icons/icon-192.png","./app-icons/icon-512.png","./app-icons/icon.svg","./assets/AiCompanion-10bNGtfw.css","./assets/AiCompanion-Cka_ae_T.js","./assets/App-CpTo34MD.css","./assets/App-Dot8Cy_l.js","./assets/BufferGeometryUtils-CjJxSgeb.js","./assets/Caregiver-BaPmRrP-.css","./assets/CaregiverDashboard-DhgIF99s.js","./assets/CharacterViewer-CR8jdO5m.js","./assets/CharacterViewer-CZetSJTR.css","./assets/Family-7yr7jsfG.css","./assets/FamilyApp-BC0270r2.js","./assets/FindPage-Bc-fzCSV.js","./assets/GLTFLoader-8EivBa51.js","./assets/Icon-BHvTlIUu.js","./assets/Icon-ipYM0Hj1.css","./assets/LabelAr-CyD04rvi.css","./assets/LabelAr-D5Zh0h56.js","./assets/LabelsTab-SkADKEmf.js","./assets/MemoPortrait-DHPU4rWz.js","./assets/Memories-CE5sgCC9.js","./assets/Memories-q69f2edA.css","./assets/MemoriesPage-BsrcHWie.js","./assets/MemoryFilmPlayer-3xZcLVhg.js","./assets/MemoryFilmsTab-C2Uup7dG.js","./assets/MemoryTraining-C-EY_2MB.js","./assets/MemoryTraining-DQ73ocML.css","./assets/Mood-UJpyjinr.css","./assets/MoodTab-STpYoydS.js","./assets/Movie-hNn9Stif.css","./assets/MoviePage-C9lFFSnS.js","./assets/MoviesPage-BP_jAVsA.css","./assets/MoviesPage-dUIO7sV9.js","./assets/People-B0BqaBWY.css","./assets/People-Ds-e5FwN.js","./assets/PeoplePage-BXWj6wCA.js","./assets/PeopleTab-B37SRJ-N.js","./assets/PersonPhoto-D5iVxfT1.js","./assets/RoomEnvironment-eFtoKsgL.js","./assets/SettingsPanel-Cgz05Whx.js","./assets/SharingTab-C0P032mI.js","./assets/Songs-CAt8oCeB.css","./assets/SongsPage-Dq-_1boy.js","./assets/SongsTab-KFEdQdLT.js","./assets/VoiceRecorder-CeiyJ03S.js","./assets/VoiceRecorder-DWQlzfed.css","./assets/WavingMemo-QOpnNlzC.js","./assets/activities-Ce93fJbL.js","./assets/alertText-Cs7uQy1f.js","./assets/answerMatcher-B5CfaXxm.js","./assets/caregiverStorage-_Zt6K-YW.js","./assets/characterLoader-CiFtXWU4.js","./assets/common-BklZ3VjU.js","./assets/dayContext-U7beD-bR.js","./assets/exampleFilms-Bz2vLqG3.js","./assets/film-B6k4SgxA.js","./assets/firebaseProvider-BcXKnilL.js","./assets/gameStage-D4AE2VKo.js","./assets/gameStorage-DWTVQWnk.js","./assets/headset-MV3bAno-.js","./assets/homeProvider-Bv0hYn3m.js","./assets/index-D57SF7Ft.css","./assets/index-DLhVeZ8L.js","./assets/installableApp-B09p8NW7.js","./assets/installableApp-Cxvsucnn.css","./assets/jsx-runtime-ib-xRLPA.js","./assets/kn-KusShi12.js","./assets/labelNames-C_B-4MZL.js","./assets/labelNames-CzYFqbHC.css","./assets/labelSession-DuZq4I2p.js","./assets/memoryStore-B8stq9Am.js","./assets/memoryStore-uKyMuzq2.js","./assets/movie-4995xA8u.js","./assets/movie-B34afDcZ.js","./assets/movie-B3bQvsJF.js","./assets/movie-BrMZ-25a.js","./assets/movie-D836mzbY.js","./assets/movie-DBnmgtYt.js","./assets/preload-helper-DUTjbZNf.js","./assets/production-C-bnqWip.js","./assets/production-CubhoKl_.js","./assets/provider-3rCZzT9g.js","./assets/react-dom-BbF5SFUj.js","./assets/rolldown-runtime-DRW34idl.js","./assets/scenery-Dq6UVbyi.js","./assets/signs-Cs7yII3t.js","./assets/speech-qBYJSdNh.js","./assets/starSwan-CY4eM0R0.js","./assets/te-CNMlCRYq.js","./assets/three.core-Df5HZj1c.js","./assets/three.module-CfhOPKUF.js","./assets/todayTimeline-C4no8ifO.js","./assets/translate-NjL6ao11.js","./assets/understand-Dm_XxjGA.js","./assets/useObjectUrl-DelonKg-.js","./assets/voiceCommands-DkdXs2Yp.js","./assets/words-CXuCwWbX.js","./assets/xrHands-BzjOsruy.js","./assets/xrMode-B0XKegd3.js","./favicon.svg","./icons.svg","./manifest.webmanifest","./media/spoken/index.json","./movie/CREDITS.txt","./movie/fonts/LICENSE.txt","./movie/fonts/cormorant-garamond-latin-500-italic.woff2","./movie/fonts/cormorant-garamond-latin-600-normal.woff2","./movie/memo/bench.jpg","./movie/memo/chai.jpg","./movie/memo/diwali.jpg","./movie/memory/balcony.jpg","./movie/memory/beach.jpg","./movie/memory/college.jpg","./movie/memory/field.jpg","./movie/memory/garden.jpg","./movie/memory/hill.jpg","./movie/memory/home.jpg","./movie/memory/house.jpg","./movie/memory/kitchen.jpg","./movie/memory/library.jpg","./movie/memory/market.jpg","./movie/memory/office.jpg","./movie/memory/river.jpg","./movie/memory/roof.jpg","./movie/memory/school.jpg","./movie/memory/stall.jpg","./movie/memory/station.jpg","./movie/memory/tell.jpg","./movie/memory/temple.jpg","./movie/memory/village.jpg","./movie/memory/wedding.jpg","./movie/memory/work.jpg","./movie/poster.jpg"]

const SHELL_CACHE = `fd-shell-${BUILD}`
const ASSET_CACHE = 'fd-assets' // hashed build files: never change, safe to keep
const MEDIA_CACHE = 'fd-media' // 3D models, textures, sky map, recorded voice, the film's sound

// The app may live in a folder of its host: paths are compared without it.
const BASE = new URL('./', self.location).pathname
const inApp = (url) => `/${url.pathname.slice(BASE.length)}`
const isMedia = (path) => /^\/(models|textures|hdri|media\/places)\//.test(path) || /^\/(media\/spoken|movie)\/.*\.mp3$/.test(path)
const isHashedAsset = (path) => path.startsWith('/assets/')

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE)
    // cache: 'reload' so the install never copies a stale HTTP-cached file.
    await shell.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' })))
    // Hashed assets also go in the long-lived cache, so older open pages
    // can still load their own chunks after an update.
    const assets = await caches.open(ASSET_CACHE)
    await Promise.all(PRECACHE.filter((url) => isHashedAsset(url.slice(1))).map(async (url) => {
      const response = await shell.match(url)
      if (response) await assets.put(url, response)
    }))
  })())
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter((name) => name.startsWith('fd-shell-') && name !== SHELL_CACHE)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

/* Missed medicine, sent to a family member's phone by server/alertHelper.js. */
self.addEventListener('push', (event) => {
  let alert = {}
  try {
    alert = event.data.json()
  } catch {
    // Still shown: a push without a notification is not allowed.
  }
  event.waitUntil(self.registration.showNotification(alert.title || 'FamiliarDay', {
    body: alert.body || '',
    tag: alert.tag || 'familiarday',
    icon: './app-icons/icon-192.png',
    requireInteraction: true,
    vibrate: [300, 150, 300],
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (open) await open.focus()
    else await self.clients.openWindow('./')
  })())
})

/** Serve from cache; otherwise fetch, keep a copy, and serve that. */
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request, { ignoreSearch: true })
  if (cached) return cached
  const response = await fetch(request)
  // Only whole, successful same-origin responses are kept (no 206 partials).
  if (response.ok && response.status === 200 && response.type === 'basic') {
    const cache = await caches.open(cacheName)
    await cache.put(request, response.clone())
  }
  return response
}

/** Pages: try the network for the newest version, else the saved app. */
async function navigation(request) {
  try {
    return await fetch(request)
  } catch {
    const shell = await caches.open(SHELL_CACHE)
    return (await shell.match('./')) || Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return
  const path = inApp(url)
  if (path.startsWith('/api/')) return // always live

  if (request.mode === 'navigate') {
    event.respondWith(navigation(request))
    return
  }
  if (isMedia(path)) {
    event.respondWith(cacheFirst(request, MEDIA_CACHE))
    return
  }
  if (isHashedAsset(path)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE))
    return
  }
  // Icons, manifest, favicon and other small files.
  event.respondWith(cacheFirst(request, SHELL_CACHE))
})
