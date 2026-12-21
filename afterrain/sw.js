// 앱 설치용 서비스 워커: 요청을 가로채지 않는다 (아이폰 홈 화면 아이콘이 안 뜨던 문제, 2026-12-21). 캐시 없음
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
