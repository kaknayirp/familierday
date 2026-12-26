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

const BUILD = "4f04a45b9d67"
const PRECACHE = ["./","./app-icons/apple-touch-icon.png","./app-icons/icon-192.png","./app-icons/icon-512.png","./app-icons/icon.svg","./assets/AiCompanion-10bNGtfw.css","./assets/AiCompanion-tb6w9Xk5.js","./assets/App-CpTo34MD.css","./assets/App-Cq2f49vf.js","./assets/Caregiver-BaPmRrP-.css","./assets/CaregiverDashboard-D03N1Pti.js","./assets/CharacterViewer-CZetSJTR.css","./assets/CharacterViewer-CvXcoT5E.js","./assets/Family-7yr7jsfG.css","./assets/FamilyApp-B19SLsZ2.js","./assets/FindPage-3mFaBKV-.js","./assets/GLTFLoader-BE6jo_oR.js","./assets/Icon-ipYM0Hj1.css","./assets/Icon-stPJYOw8.js","./assets/LabelAr-CyD04rvi.css","./assets/LabelAr-p0u-7BwM.js","./assets/LabelsTab-Ddk8EhjM.js","./assets/MemoPortrait-Bhx_SUqO.js","./assets/Memories-Hfnc_lEg.js","./assets/Memories-q69f2edA.css","./assets/MemoriesPage-CVFaBHfo.js","./assets/MemoriesPage-Coy139oX.js","./assets/MemoryFilmPlayer-e-UFAyT1.js","./assets/MemoryFilmsTab--Jepqe67.js","./assets/MemoryTraining-DnvyL6yy.js","./assets/MemoryTraining-T1MdYD9t.css","./assets/Mood-UJpyjinr.css","./assets/MoodTab-CmnJfXhM.js","./assets/Movie-CxxhU4Yh.js","./assets/Movie-DipEbudA.css","./assets/MoviePage-D9FU3Qyi.js","./assets/MoviesPage-CdMMs6E6.js","./assets/People-B0BqaBWY.css","./assets/People-Ds-e5FwN.js","./assets/PeoplePage-Du7KNCea.js","./assets/PeopleTab-BL62yPkq.js","./assets/PersonPhoto-Be7gzIAx.js","./assets/RoomEnvironment-_7Vdb7AU.js","./assets/SettingsPanel-CH83xWBm.js","./assets/SharingTab-Dp7LWQ31.js","./assets/Songs-CAt8oCeB.css","./assets/SongsPage-BoWk5l2i.js","./assets/SongsTab-CFxDeqsZ.js","./assets/VoiceRecorder-DWQlzfed.css","./assets/VoiceRecorder-fyE8E5UH.js","./assets/WavingMemo-DXYKFB3B.js","./assets/activities-Ce93fJbL.js","./assets/alertText-CEBhYP3O.js","./assets/answerMatcher-B5CfaXxm.js","./assets/caregiverStorage-_Zt6K-YW.js","./assets/characterLoader-C9qKD8WY.js","./assets/dayContext-_qWMuety.js","./assets/exampleFilms-Bz2vLqG3.js","./assets/firebaseProvider-BcXKnilL.js","./assets/gameStage-Cv6ADtxa.js","./assets/gameStorage-DWTVQWnk.js","./assets/headset-BKV1Ln5P.js","./assets/homeProvider-Bv0hYn3m.js","./assets/index-C0EdfNfQ.js","./assets/index-D57SF7Ft.css","./assets/installableApp-Cxvsucnn.css","./assets/installableApp-u3eVUn7v.js","./assets/jsx-runtime-X8nOHv5a.js","./assets/kn-Bx5jRhmV.js","./assets/labelNames-CzYFqbHC.css","./assets/labelNames-DVNqh6sR.js","./assets/labelSession-BZ1ctD2O.js","./assets/memoryStore-K-4gA_kR.js","./assets/preload-helper-DUTjbZNf.js","./assets/provider-3rCZzT9g.js","./assets/react-dom-CLsTT7i9.js","./assets/speech-DCn178lW.js","./assets/te-Db2bLtMP.js","./assets/three.core-BiwwC5pZ.js","./assets/three.module-mQp61J6s.js","./assets/todayTimeline-BpE3PmxN.js","./assets/translate-CT6Yuyf5.js","./assets/useObjectUrl-Czv6EpEt.js","./assets/xrHands-B331jiML.js","./assets/xrMode-Iqr53BCE.js","./favicon.svg","./icons.svg","./manifest.webmanifest","./media/spoken/index.json","./movie/CREDITS.txt","./movie/fonts/LICENSE.txt","./movie/fonts/cormorant-garamond-latin-500-italic.woff2","./movie/fonts/cormorant-garamond-latin-600-normal.woff2","./movie/poster.jpg"]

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
