# Лесная Тропа PWA - GitHub Pages Deployment Guide

## 📁 Структура проекта для GitHub Pages

```
your-repo/
├── index.html              ✅ Главный файл приложения
├── manifest.json           ✅ PWA манифест
├── service-worker.js       ✅ Service Worker для кэширования
├── README.md               📋 Документация
├── .gitignore             🚫 Игнорируемые файлы
└── .github/
    └── workflows/
        └── pages.yml       🚀 GitHub Actions для автоматического развёртывания
```

## 🚀 Быстрый старт (3 шага)

### Шаг 1: Загрузить файлы на GitHub

1. Создай новый репозиторий на GitHub
2. Загрузи следующие файлы в корень репозитория:
   - `index.html`
   - `manifest.json`
   - `service-worker.js`

### Шаг 2: Включить GitHub Pages

1. Открой **Settings** в репозитории
2. Перейди на **Pages** (слева)
3. Выбери **Source**: `Deploy from a branch`
4. Выбери ветку: `main` (или `master`)
5. Выбери папку: `/(root)`
6. Нажми **Save**

### Шаг 3: Готово! 🎉

Приложение будет доступно по адресу:
```
https://ваш-ник.github.io/имя-репозитория/
```

## 📱 Установка на разных устройствах

### iPhone / iPad (Safari)
1. Открой приложение в Safari: `https://ваш-ник.github.io/имя-репозитория/`
2. Нажми кнопку **Поделиться** (иконка со стрелкой)
3. Выбери **На экран Домой**
4. Нажми **Добавить**
5. ✅ Приложение установлено!

### Android (Chrome)
1. Открой приложение в Chrome
2. Нажми **меню** (три точки)
3. Выбери **Установить приложение**
4. ✅ Приложение установлено!

### Windows (Edge/Chrome)
1. Открой приложение в браузере
2. Нажми **иконку скачивания** в адресной строке
3. Выбери **Установить приложение**
4. ✅ Приложение установлено! Ищи иконку на Панели задач

## 🔧 Что происходит при установке?

1. **manifest.json** - браузер читает этот файл и узнаёт:
   - Название приложения
   - Описание
   - Иконку (SVG)
   - Цвета темы
   - Что приложение работает в режиме `standalone` (без адресной строки)

2. **service-worker.js** - обеспечивает:
   - Кэширование файлов при первом запуске
   - Работу без интернета (offline mode)
   - Обновление приложения при появлении новой версии
   - Перехват всех сетевых запросов

## 🌐 Как это работает на GitHub Pages?

| Компонент | Статус | Примечание |
|-----------|--------|-----------|
| **HTTPS** | ✅ | GitHub Pages автоматически предоставляет HTTPS |
| **manifest.json** | ✅ | Хранится в корне репозитория |
| **service-worker.js** | ✅ | Регистрируется из index.html |
| **Кэширование** | ✅ | Происходит автоматически браузером |
| **Offline режим** | ✅ | Работает после первого посещения |

## 📊 Проверка установки

### Отладка Service Worker

Открой **DevTools** (F12) → **Application** → **Service Workers**:
- ✅ Status: `activated and running` = Service Worker работает
- ✅ Cache Storage: видны закэшированные файлы

### Проверка манифеста

Открой **DevTools** → **Application** → **Manifest**:
- ✅ Видишь все иконки, названия и цвета = манифест правильный

## 🔐 Безопасность и требования PWA

✅ **HTTPS** - GitHub Pages предоставляет бесплатно
✅ **manifest.json** - есть в проекте
✅ **Service Worker** - есть в проекте
✅ **Иконка 192x192** - встроена в SVG
✅ **Responsive дизайн** - CSS Grid и clamp()
✅ **Standalone режим** - настроено в манифесте
✅ **Тёмная тема** - поддерживается

## 📝 Переменные окружения

Если нужно изменить что-то в приложении:

### Название приложения
В `manifest.json`:
```json
"name": "🌳 Лесная Тропа Светлячков",
"short_name": "Лесная Тропа"
```

### Цвет темы
В `manifest.json`:
```json
"theme_color": "#32CD32",
"background_color": "#FFF9F0"
```

### Версия Service Worker
В `service-worker.js`:
```javascript
const CACHE_NAME = 'forest-trail-v3.0-pwa';
```

## 🐛 Решение проблем

### Service Worker не зарегистрировался
```
❌ Failed to register Service Worker

Решение:
1. Проверь, что service-worker.js находится в корне репозитория
2. Очисти кэш браузера (Ctrl+Shift+Delete)
3. Перезагрузи страницу (Ctrl+F5)
```

### manifest.json не найден
```
❌ Failed to load manifest

Решение:
1. Проверь, что manifest.json находится в корне репозитория
2. Убедись, что href в index.html: href="./manifest.json"
3. Перезагрузи страницу
```

### Приложение не устанавливается
```
❌ Install button not showing

Решение:
1. Убедись, что используешь HTTPS (GitHub Pages предоставляет)
2. Дождись загрузки Service Worker (может занять минуту)
3. Попробуй открыть приложение в режиме инкогнито
4. Убедись, что браузер поддерживает PWA (Chrome, Edge, Safari, Firefox)
```

### Данные не сохраняются офлайн
```
❌ localStorage пуст

Решение:
1. Проверь, что Service Worker активен (DevTools → Application)
2. Убедись, что приложение было открыто хотя бы раз онлайн
3. Очисти кэш браузера и перезагрузи
```

## 🚀 Расширенная настройка (опционально)

### Добавить push-уведомления

В `service-worker.js` уже есть обработчик `push` события. Чтобы включить:

```javascript
// Запросить разрешение у пользователя
Notification.requestPermission().then(permission => {
  if (permission === 'granted') {
    // Отправить первое уведомление
    new Notification('🌳 Добро пожаловать!', {
      body: 'Нажми, чтобы открыть приложение',
      icon: '...'
    });
  }
});
```

### Добавить фоновую синхронизацию

В `service-worker.js` есть обработчик `sync` события для будущих расширений.

### Кастомные иконки

Вместо SVG можно добавить PNG иконки:

1. Создай папку `/icons` в репозитории
2. Добавь иконки разных размеров (192x192, 512x512)
3. Обнови `manifest.json`:

```json
"icons": [
  {
    "src": "/icons/icon-192x192.png",
    "sizes": "192x192",
    "type": "image/png"
  },
  {
    "src": "/icons/icon-512x512.png",
    "sizes": "512x512",
    "type": "image/png"
  }
]
```

## 📚 Дополнительные ресурсы

- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [PWA Checklist](https://www.pwachecklist.com/)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)
- [Web App Manifest Spec](https://www.w3.org/TR/appmanifest/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

## ✅ Финальный чеклист

- ✅ `index.html` загружен в корень репозитория
- ✅ `manifest.json` загружен в корень репозитория
- ✅ `service-worker.js` загружен в корень репозитория
- ✅ GitHub Pages включена в Settings → Pages
- ✅ Ветка: `main` (или `master`)
- ✅ Папка: `/(root)`
- ✅ HTTPS автоматически работает
- ✅ Приложение доступно по адресу: `https://ваш-ник.github.io/имя-репозитория/`
- ✅ Service Worker активен (DevTools → Application → Service Workers)
- ✅ Приложение можно установить на домашний экран

## 🎉 Готово!

Твоё PWA приложение **полностью готово** к развёртыванию на GitHub Pages!

Спасибо за доверие! Удачи! 🚀✨
