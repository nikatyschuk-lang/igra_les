// ============ ЛЕСНАЯ ТРОПА - SERVICE WORKER v3.0 ============
// Этот файл обеспечивает кэширование и работу приложения без интернета

const CACHE_NAME = 'forest-trail-v3.0-pwa';
const RUNTIME_CACHE = 'forest-trail-runtime-v3.0';

// Файлы для предварительного кэширования при установке
const URLS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// ============ СОБЫТИЕ УСТАНОВКИ ============
// Выполняется при первой установке Service Worker
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ Service Worker: Cache opened');
        return cache.addAll(URLS_TO_CACHE).catch((err) => {
          console.warn('⚠️ Some files could not be cached:', err);
          // Продолжаем даже если некоторые файлы не кэшируются
          return Promise.resolve();
        });
      })
      .catch((err) => {
        console.error('❌ Service Worker: Cache installation failed:', err);
      })
  );
  
  // Сразу активируем новый Service Worker
  self.skipWaiting();
});

// ============ СОБЫТИЕ АКТИВАЦИИ ============
// Выполняется когда Service Worker становится активным
self.addEventListener('activate', (event) => {
  console.log('🚀 Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Удаляем старые версии кэша
          if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
            console.log('🗑️ Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Берём управление над всеми клиентами
  return self.clients.claim();
});

// ============ СОБЫТИЕ ПЕРЕХВАТА ЗАПРОСОВ ============
// Реализует стратегию "Cache First, Network Fallback"
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // Пропускаем не-GET запросы
  if (request.method !== 'GET') {
    return;
  }
  
  // Игнорируем запросы к браузерным расширениям
  if (request.url.startsWith('chrome-extension://') || 
      request.url.startsWith('moz-extension://')) {
    return;
  }

  event.respondWith(
    caches.match(request).then((response) => {
      // Если есть в кэше - возвращаем из кэша
      if (response) {
        console.log('📦 Cache hit:', request.url);
        return response;
      }

      // Если нет в кэше - пробуем получить из сети
      return fetch(request).then((response) => {
        // Проверяем валидность ответа
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        // Клонируем ответ для сохранения в кэше
        const responseToCache = response.clone();

        // Асинхронно сохраняем в runtime кэше
        caches.open(RUNTIME_CACHE)
          .then((cache) => {
            cache.put(request, responseToCache).catch(() => {
              console.warn('⚠️ Failed to cache response:', request.url);
            });
          })
          .catch(() => {
            console.warn('⚠️ Failed to open runtime cache');
          });

        console.log('🌐 Network fetch:', request.url);
        return response;
      }).catch(() => {
        // Если нет сети и нет в кэше
        console.warn('❌ Network failed for:', request.url);
        
        // Пробуем вернуть что-то из кэша (даже если старое)
        return caches.match(request).catch(() => {
          // Возвращаем пустой ответ
          return new Response('Offline - no cached version available', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
              'Content-Type': 'text/plain'
            })
          });
        });
      });
    })
  );
});

// ============ СООБЩЕНИЯ ОТ КЛИЕНТА ============
// Позволяет странице отправлять команды Service Worker
self.addEventListener('message', (event) => {
  const { type, payload } = event.data;

  console.log('📨 Message received from client:', type);

  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (type === 'CLEAR_CACHE') {
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log('🗑️ Clearing cache:', cacheName);
          return caches.delete(cacheName);
        })
      );
    });
  } else if (type === 'CACHE_URLS') {
    const urls = payload.urls || [];
    caches.open(RUNTIME_CACHE).then((cache) => {
      urls.forEach((url) => {
        cache.add(url).catch(() => {
          console.warn('⚠️ Failed to cache:', url);
        });
      });
    });
  }
});

// ============ ПЕРИОДИЧЕСКАЯ СИНХРОНИЗАЦИЯ (опционально) ============
// Для будущих обновлений, если нужна фоновая синхронизация
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync event:', event.tag);
  
  if (event.tag === 'sync-game-data') {
    event.waitUntil(
      // Здесь можно добавить логику синхронизации
      Promise.resolve()
    );
  }
});

// ============ PUSH УВЕДОМЛЕНИЯ (опционально) ============
self.addEventListener('push', (event) => {
  console.log('📢 Push notification received');
  
  const options = {
    body: 'Вернись играть в Лесную Тропу! 🌳',
    icon: 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270%200%20192%20192%27%3E%3Crect fill=%27%2332CD32%27 width=%27192%27 height=%27192%27 rx=%2745%27/%3E%3Ctext x=%2796%27 y=%27120%27 font-size=%2798%27 text-anchor=%27middle%27%3E🌳%3C/text%3E%3C/svg%3E',
    badge: 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270%200%20192%20192%27%3E%3Crect fill=%27%2332CD32%27 width=%27192%27 height=%27192%27 rx=%2745%27/%3E%3Ctext x=%2796%27 y=%27120%27 font-size=%2798%27 text-anchor=%27middle%27%3E🌳%3C/text%3E%3C/svg%3E'
  };

  event.waitUntil(
    self.registration.showNotification('🌳 Лесная Тропа', options)
  );
});

// ============ КЛИК НА УВЕДОМЛЕНИЕ ============
self.addEventListener('notificationclick', (event) => {
  console.log('👆 Notification clicked');
  
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Если окно уже открыто - фокусируем его
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === './' && 'focus' in client) {
          return client.focus();
        }
      }
      // Иначе открываем новое окно
      if (clients.openWindow) {
        return clients.openWindow('./');
      }
    })
  );
});

console.log('✅ Service Worker loaded and ready!');
