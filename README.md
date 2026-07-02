# Shopify + Higgsfield + Claude Desktop Integration

Интеграция для создания рекламного контента с помощью Shopify магазина, Higgsfield и Claude Desktop.

## 📋 Оглавление

1. [Установка](#установка)
2. [Настройка API ключей](#настройка-api-ключей)
3. [Запуск проекта](#запуск-проекта)
4. [Обучение Claude](#обучение-claude)
5. [Использование](#использование)

## 🚀 Установка

### Требования
- Node.js 16+ (установлен ✅)
- Git (установлен)
- npm или yarn

### Шаг 1: Клонирование репозитория

```bash
git clone https://github.com/sergey520160986-collab/shopify-higgsfield-ads.git
cd shopify-higgsfield-ads
```

### Шаг 2: Установка зависимостей

```bash
npm install
```

## 🔑 Настройка API ключей

### Шаг 1: Создайте файл `.env`

В корневой папке проекта создайте файл `.env` и добавьте ваши ключи:

```env
# Shopify
SHOPIFY_STORE_NAME=ваш-магазин.myshopify.com
SHOPIFY_API_KEY=ваш_api_ключ
SHOPIFY_API_PASSWORD=ваш_api_пароль
SHOPIFY_API_VERSION=2024-01

# Higgsfield
HIGGSFIELD_API_KEY=ваш_higgsfield_ключ
HIGGSFIELD_API_URL=https://api.higgsfield.com

# Claude (опционально)
CLAUDE_API_KEY=ваш_claude_ключ

# Server
PORT=3000
NODE_ENV=development
```

**⚠️ ВАЖНО:** Никогда не коммитьте `.env` файл в Git!

## 📖 Как получить API ключи

### Shopify API ключи

1. Откройте ваш Shopify магазин
2. Перейдите в **Settings** → **Apps and integrations** → **App and integration settings**
3. Нажмите **Develop apps**
4. Создайте новое приложение или выберите существующее
5. В разделе **Admin API access scopes** включите:
   - `read_products`
   - `write_products`
   - `read_product_listings`
6. Скопируйте **API credentials** (API Key и API Password)

### Higgsfield API ключи

1. Войдите в панель управления Higgsfield
2. Перейдите в **Settings** → **API Keys**
3. Нажмите **Generate New Key**
4. Скопируйте API ключ

## ▶️ Запуск проекта

### Стартовый режим разработки

```bash
npm run dev
```

Сервер запустится на `http://localhost:3000`

### Проверка подключений

```bash
npm run test:connections
```

## 🤖 Обучение Claude

### Что такое MCP (Model Context Protocol)?

MCP позволяет Claude Desktop взаимодействовать с вашим локальным сервером через специальные инструменты.

### Шаг 1: Конфигурация MCP

1. Откройте папку конфигурации:
   - **Windows**: `%APPDATA%\Claude\`
   - **Mac**: `~/Library/Application Support/Claude/`
   - **Linux**: `~/.config/Claude/`

2. Откройте (или создайте) файл `claude_desktop_config.json`

3. Добавьте конфигурацию:

```json
{
  "mcpServers": {
    "shopify-higgsfield": {
      "command": "node",
      "args": ["C:\\Users\\YourUsername\\path\\to\\shopify-higgsfield-ads\\mcp-server.js"],
      "env": {
        "SHOPIFY_API_KEY": "ваш_api_ключ",
        "SHOPIFY_API_PASSWORD": "ваш_api_пароль",
        "SHOPIFY_STORE_NAME": "ваш-магазин.myshopify.com",
        "HIGGSFIELD_API_KEY": "ваш_higgsfield_ключ",
        "HIGGSFIELD_API_URL": "https://api.higgsfield.com"
      }
    }
  }
}
```

**Замените пути на ваши!**

### Шаг 2: Перезагрузите Claude Desktop

1. Закройте Claude Desktop полностью
2. Откройте Claude Desktop снова
3. В нижней части чата вы должны увидеть ✅ подключение к серверу

## 💡 Использование

### Пример 1: Получение информации о товарах

В Claude Desktop напишите:

```
Получи информацию о всех товарах в моем Shopify магазине
```

Claude автоматически использует инструмент `getShopifyProducts` и вернет вам список товаров.

### Пример 2: Создание рекламного контента

```
Создай рекламный контент для топ-5 товаров из моего Shopify магазина. 
Описания должны быть привлекательными для покупателей.
```

### Пример 3: Загрузка контента в Higgsfield

```
Загрузи созданный рекламный контент в Higgsfield кампанию "Summer Sale"
```

## 📁 Структура проекта

```
shopify-higgsfield-ads/
├── mcp-server.js           # MCP сервер для Claude Desktop
├── server.js               # REST API сервер
├── .env                    # Ваши API ключи (НЕ коммитить!)
├── .env.example            # Пример файла .env
├── .gitignore              # Игнорируемые файлы
├── package.json            # Зависимости проекта
├── src/
│   ├── shopify/
│   │   ├── client.js       # Shopify API клиент
│   │   └── products.js     # Работа с товарами
│   ├── higgsfield/
│   │   ├── client.js       # Higgsfield API клиент
│   │   └── campaigns.js    # Работа с кампаниями
│   ├── claude/
│   │   └── tools.js        # Инструменты для Claude
│   └── utils/
│       └── helpers.js      # Вспомогательные функции
├── docs/
│   ├── SETUP.md            # Подробная настройка
│   ├── API.md              # Документация API
│   └── TROUBLESHOOTING.md  # Решение проблем
└── tests/
    └── connections.test.js # Тесты подключений
```

## 🆘 Решение проблем

### Claude не видит инструменты

1. Проверьте, запущен ли MCP сервер: `npm run dev`
2. Перезагрузите Claude Desktop (полное закрытие и открытие)
3. Проверьте конфигурацию `claude_desktop_config.json`

### Ошибка подключения к Shopify

```
Error: Invalid API credentials
```

Решение:
1. Проверьте правильность API ключей в `.env`
2. Убедитесь, что приложение включено в Shopify

### Ошибка подключения к Higgsfield

```
Error: Unauthorized
```

Решение:
1. Проверьте срок действия API ключа Higgsfield
2. Проверьте, что ключ имеет необходимые права доступа

Подробнее см. [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

## 📚 Дополнительная информация

- [Shopify API документация](https://shopify.dev/docs/api)
- [Claude MCP документация](https://modelcontextprotocol.io)
- [Наша документация](docs/)

## 📝 Лицензия

MIT License

## 👨‍💻 Автор

Sergey (sergey520160986)

---

**Начните с:** [Подробная инструкция по настройке](docs/SETUP.md)