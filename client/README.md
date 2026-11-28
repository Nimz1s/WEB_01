# TableBook — Frontend

Frontend частина системи онлайн-бронювання столиків у ресторанах.

## Технології

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Axios
- ESLint
- Prettier

## Функціональність

- Головна сторінка та сторінка «Про нас».
- Навігація між сторінками за допомогою React Router.
- Сторінка 404 для невідомих маршрутів.
- Адаптивний інтерфейс.
- Перемикання світлої та темної теми.
- Повторно використовувані UI-компоненти: Button, Input, Card, Badge, Loading.
- Axios-сервіс для взаємодії з backend.
- TypeScript-типи для користувачів, ресторанів і бронювань.
- Error Boundary для обробки помилок React.

## Встановлення

```bash
npm install
```

## Налаштування середовища

Створи файл `.env` на основі `.env.example`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=TableBook
```

## Запуск у режимі розробки

```bash
npm run dev
```

Frontend буде доступний за адресою `http://localhost:5173`.

## Перевірка коду

```bash
npm run lint
npm run format
npm run build
```

## Структура проєкту

```text
src/
├── components/
│   ├── common/
│   └── layout/
├── pages/
├── services/
├── types/
├── utils/
├── hooks/
├── constants/
├── App.tsx
├── main.tsx
└── index.css
```

## Backend

Backend API: `http://localhost:3000/api`

Swagger документація: `http://localhost:3000/api-docs`

## Авторство

Навчальний проєкт TableBook.
