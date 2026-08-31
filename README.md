# N81 NEXT — Working MVP SPA

Запуск:

```bash
python -m http.server 8080
```

Откройте `http://localhost:8080`.

## Работает
- `index.html` как единая SPA-точка входа.
- Модули: Dashboard, Поставщики, Товары, Telegram, Автоматизация, Настройки.
- Десктопный collapsible burger/sidebar.
- Мобильный Liquid Glass bottom tab bar.
- Добавление/редактирование поставщиков.
- Добавление/редактирование товаров.
- Публикация и архивирование товаров.
- Telegram catalog preview и demo sync.
- localStorage для сохранения демо-состояния.
- Страницы в `/pages` зарезервированы под последующее расширение; SPA не перезагружает их.

## Важно
Это frontend MVP. Реальные Telegram Bot API, backend, Google Sheets, PostgreSQL и n8n ещё не подключены. Для production следующий шаг — добавить Node.js API и реальные адаптеры.
