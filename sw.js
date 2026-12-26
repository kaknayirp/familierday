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

const BUILD = "21265abc979a"
const PRECACHE = ["./","./app-icons/apple-touch-icon.png","./app-icons/icon-192.png","./app-icons/icon-512.png","./app-icons/icon.svg","./assets/AiCompanion-10bNGtfw.css","./assets/AiCompanion-Ba7TwNXS.js","./assets/App-CpTo34MD.css","./assets/App-iUMryE7r.js","./assets/Caregiver-BaPmRrP-.css","./assets/CaregiverDashboard-Bg0ag07g.js","./assets/CharacterViewer-CZetSJTR.css","./assets/CharacterViewer-pD5J9-XS.js","./assets/Family-7yr7jsfG.css","./assets/FamilyApp-BA685TJT.js","./assets/FindPage-OsAFN3HH.js","./assets/GLTFLoader-C5TmvrX5.js","./assets/LabelAr-BZvtiitJ.js","./assets/LabelAr-CyD04rvi.css","./assets/LabelsTab-DfXvxP4D.js","./assets/MemoPortrait-B_2f5sTQ.js","./assets/Memories-CDvVwvG6.css","./assets/Memories-VMEkoX-l.js","./assets/MemoriesPage-B0FMJPAn.js","./assets/MemoryFilmPlayer-Cuw9jX1o.js","./assets/MemoryFilmsTab-BZ1AvAwJ.js","./assets/MemoryTraining-CT5Wlh2j.js","./assets/MemoryTraining-vqTuXrK4.css","./assets/Mood-UJpyjinr.css","./assets/MoodTab-Cfs_TNDt.js","./assets/People-B0BqaBWY.css","./assets/People-Ds-e5FwN.js","./assets/PeoplePage-vcEYUGE9.js","./assets/PeopleTab-CPpGqV15.js","./assets/PersonPhoto-DGhl7LtS.js","./assets/RoomEnvironment-DV4NHCI2.js","./assets/SettingsPanel-BJX1AVt9.js","./assets/SharingTab-BxZd-uhd.js","./assets/Songs-CAt8oCeB.css","./assets/SongsPage-ByVXa7wx.js","./assets/SongsTab-Bfn8nIPG.js","./assets/VoiceRecorder-Apq2QWq9.js","./assets/VoiceRecorder-DWQlzfed.css","./assets/WavingMemo-ByhhSm9_.js","./assets/activities-CfCKksRL.js","./assets/alertText-C72qw47d.js","./assets/answerMatcher-B5CfaXxm.js","./assets/caregiverStorage-DBfCdr4D.js","./assets/characterLoader-C-mwvPd3.js","./assets/dayContext-DLUm3KfP.js","./assets/exampleFilms-Bz2vLqG3.js","./assets/firebaseProvider-BcXKnilL.js","./assets/gameStorage-CoM4l2nu.js","./assets/headset-tsosKe9n.js","./assets/homeProvider-Bv0hYn3m.js","./assets/index-B-7leLGj.css","./assets/index-DD8YoSWW.js","./assets/installableApp-Cxvsucnn.css","./assets/installableApp-D9qIrEg3.js","./assets/jsx-runtime-Cmabhpq6.js","./assets/kn-rPPurjuK.js","./assets/labelNames-CzYFqbHC.css","./assets/labelNames-uJmQOyZI.js","./assets/labelSession-D6-mgVR3.js","./assets/memoryStore-K-4gA_kR.js","./assets/preload-helper-DUTjbZNf.js","./assets/provider-3rCZzT9g.js","./assets/react-dom-B0I9B3hN.js","./assets/speech-BM2c4-gm.js","./assets/te-CjGwFF3x.js","./assets/three.core-BKctvW-2.js","./assets/three.module-Cjc0kur6.js","./assets/todayTimeline-DagjLCqi.js","./assets/useObjectUrl-C2N8ySgs.js","./assets/xrMode-DukOXs3H.js","./favicon.svg","./icons.svg","./manifest.webmanifest"]

const SHELL_CACHE = `fd-shell-${BUILD}`
const ASSET_CACHE = 'fd-assets' // hashed build files: never change, safe to keep
const MEDIA_CACHE = 'fd-media' // 3D models, textures, sky map

// The app may live in a folder of its host: paths are compared without it.
const BASE = new URL('./', self.location).pathname
const inApp = (url) => `/${url.pathname.slice(BASE.length)}`
const isMedia = (path) => /^\/(models|textures|hdri|media\/places)\//.test(path)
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
