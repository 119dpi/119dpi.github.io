// 앱 설치용 서비스 워커: 캐시하지 않고 항상 최신 파일을 받는다 (베타가 자주 바뀌므로)
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request))})
