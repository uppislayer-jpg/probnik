# LumiSync CMS — Email/Password Admin (Next.js + Firebase)

## Функції
- Каталог з Firestore
- /admin: логін по email+password, CRUD товарів, завантаження фото у Firebase Storage
- Обмеження доступу: NEXT_PUBLIC_ALLOWED_ADMINS (список e-mail)

## Стандартний логін (створити в Firebase вручну)
Email: **admin@lumisync.com**
Пароль: **12345678**

Створи такого користувача у Firebase Console → Authentication → Users → Add user.

## Firebase підготовка
1) Enable: **Authentication (Email/Password)**, **Firestore**, **Storage**.
2) Authentication → Settings → **Authorized domains**: додай `localhost` та твій `*.vercel.app` домен.
3) Firestore Rules (читання всім, запис лише авторизованим):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{docId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```
4) Project Settings → Web app → скопіюй значення у Vercel env:
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=lumisyncshop.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=lumisyncshop
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=lumisyncshop.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=...
NEXT_PUBLIC_ALLOWED_ADMINS=admin@lumisync.com
```

## Деплой на Vercel (GitHub)
1) Завантаж цей код у GitHub репозиторій.
2) У Vercel: Import Project → обери репозиторій → додай env → Deploy.
3) Відкрий `/admin`, увійди емайлом/паролем, керуй товарами.
