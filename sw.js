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

const BUILD = "77b4ba147158"
const PRECACHE = ["./","./app-icons/apple-touch-icon.png","./app-icons/icon-192.png","./app-icons/icon-512.png","./app-icons/icon.svg","./assets/AiCompanion-10bNGtfw.css","./assets/AiCompanion-DBrSWEVo.js","./assets/App-CpTo34MD.css","./assets/App-DjHaZH29.js","./assets/BufferGeometryUtils-CjJxSgeb.js","./assets/Caregiver-BaPmRrP-.css","./assets/CaregiverDashboard-Rw25wC12.js","./assets/CharacterViewer-CZetSJTR.css","./assets/CharacterViewer-D9I6LM6W.js","./assets/Family-7yr7jsfG.css","./assets/FamilyApp-ChZ-F-7K.js","./assets/FindPage-BuEtOpGR.js","./assets/GLTFLoader-8EivBa51.js","./assets/Icon-C6hdErIU.js","./assets/Icon-ipYM0Hj1.css","./assets/LabelAr-CyD04rvi.css","./assets/LabelAr-DjfR1hYO.js","./assets/LabelsTab-C5wInltS.js","./assets/MemoPortrait-Cpeof7iL.js","./assets/Memories-CyB8uNy8.js","./assets/Memories-q69f2edA.css","./assets/MemoriesPage-RF05A5FG.js","./assets/MemoryFilmPlayer-bcxBe0VK.js","./assets/MemoryFilmsTab-DNG1_2aj.js","./assets/MemoryTraining-CVtYF5C8.js","./assets/MemoryTraining-T1MdYD9t.css","./assets/Mood-UJpyjinr.css","./assets/MoodTab-DmUlUaJx.js","./assets/Movie-hNn9Stif.css","./assets/MoviePage-rxn26mfr.js","./assets/MoviesPage-D6G0H5__.js","./assets/People-B0BqaBWY.css","./assets/People-Ds-e5FwN.js","./assets/PeoplePage-KXZi6Ktk.js","./assets/PeopleTab-BEJTeftt.js","./assets/PersonPhoto-CbELZ3Um.js","./assets/RoomEnvironment-eFtoKsgL.js","./assets/SettingsPanel-Cfcj2OWQ.js","./assets/SharingTab-DlYJqHzQ.js","./assets/Songs-CAt8oCeB.css","./assets/SongsPage-BuoYJ0n0.js","./assets/SongsTab-CbP1tlYJ.js","./assets/VoiceRecorder-BqptmLw9.js","./assets/VoiceRecorder-DWQlzfed.css","./assets/WavingMemo-DokLoJqp.js","./assets/activities-Ce93fJbL.js","./assets/alertText-ynMPPemg.js","./assets/answerMatcher-B5CfaXxm.js","./assets/caregiverStorage-_Zt6K-YW.js","./assets/characterLoader-CiFtXWU4.js","./assets/common-BklZ3VjU.js","./assets/dayContext-Cx1qxnYb.js","./assets/exampleFilms-Bz2vLqG3.js","./assets/firebaseProvider-BcXKnilL.js","./assets/gameStage-Bu9ztIdK.js","./assets/gameStorage-DWTVQWnk.js","./assets/headset-CeqI25i1.js","./assets/homeProvider-Bv0hYn3m.js","./assets/index-BnM2UJmI.js","./assets/index-D57SF7Ft.css","./assets/installableApp-BFQWweSM.js","./assets/installableApp-Cxvsucnn.css","./assets/jsx-runtime-C8lAdOtp.js","./assets/kn-Cvi8Nw5l.js","./assets/labelNames-Cb1A9_nl.js","./assets/labelNames-CzYFqbHC.css","./assets/labelSession-DuZq4I2p.js","./assets/memoryStore-K-4gA_kR.js","./assets/movie-0qlYwK2N.js","./assets/movie-D0jOgYna.js","./assets/movie-Dfyq755i.js","./assets/preload-helper-DUTjbZNf.js","./assets/production-BKVNuzfW.js","./assets/production-OiA6RoN9.js","./assets/provider-3rCZzT9g.js","./assets/react-dom-DTmnbfY6.js","./assets/rolldown-runtime-DRW34idl.js","./assets/scenery-DyFlnpUN.js","./assets/signs-CxY-ZJBs.js","./assets/speech-BVZzuQsk.js","./assets/starSwan-B8ak9gIt.js","./assets/te-BvytnVZw.js","./assets/three.core-Df5HZj1c.js","./assets/three.module-CfhOPKUF.js","./assets/todayTimeline-DvX8yhY-.js","./assets/translate-CUckCpJc.js","./assets/useObjectUrl-BxMs9DQn.js","./assets/words-Brt4-Gk-.js","./assets/xrHands-BzjOsruy.js","./assets/xrMode-CvSLcuF7.js","./favicon.svg","./icons.svg","./manifest.webmanifest","./media/spoken/index.json","./movie/CREDITS.txt","./movie/fonts/LICENSE.txt","./movie/fonts/cormorant-garamond-latin-500-italic.woff2","./movie/fonts/cormorant-garamond-latin-600-normal.woff2","./movie/memo/bench.jpg","./movie/memo/chai.jpg","./movie/memo/diwali.jpg","./movie/poster.jpg"]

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
