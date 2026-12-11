# 📊 GitHub Releases Dashboard & SVG Stats Card

[English](#english) | [Русский](#русский)

---

## English

A lightweight, dependency-free web dashboard and dynamic SVG card generator for tracking GitHub release download statistics across public repositories.

🔗 **Live Web Dashboard:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)

### ✨ Web Dashboard Features

*   **Username Search:** Enter any GitHub username to browse all public repositories in a responsive card grid (`Name`, stars `⭐`, last updated date).
*   **Detailed Release Breakdown:** Click any repository card to inspect all releases in a clean table (`Release Date`, `Tag`, `Name`, line-by-line `Asset` list, per-file `Downloads`, and `Total Downloads`) with `tabular-nums` alignment and an all-time download counter.
*   **Quick Navigation:** Direct links to the repository page, `/releases` tab, and individual tag pages on GitHub.
*   **Bilingual Interface (RU / EN):** Automatically detects browser language on first visit and switches all labels, table headers, and date formats instantaneously using cached data without extra API requests (preference saved in `localStorage`).
*   **Dark & Light Themes:** Styled after GitHub Primer with automatic OS theme detection (`prefers-color-scheme`) and a manual toggle in the top-right corner (saved in `localStorage`).
*   **URL Auto-Load (`?user=`):** Open the dashboard preloaded for a specific profile via `?user=username` (e.g. `https://c7ay.github.io/ReleasesStats/?user=c7ay`).
*   **Single-File Autonomy:** Built as a single standalone `index.html` (HTML + CSS + Vanilla JS) with zero external libraries or build steps.

### 🖼️ Dynamic SVG Card for README (Vercel)

Embed live release download stats directly into your GitHub profile or repository `README.md` using the Vercel serverless endpoint (`/api/card`).

#### URL Parameters

| Parameter | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `user` | **Yes** | — | GitHub username or organization login. |
| `repo` | No | — | Repository name. If omitted, aggregates release stats across all public repositories of `user`. |
| `theme` | No | `dark` | Color theme: `dark` (Primer / Radical accent) or `light` (GitHub Light). |
| `lang` | No | `en` | Card language: `en` (English) or `ru` (Russian). |

#### Markdown Examples

**1. Specific repository card (Dark theme, English):**
```markdown
[![Release Stats](https://your-project.vercel.app/api/card?user=c7ay&repo=ReleasesStats&theme=dark&lang=en)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

**2. All public repositories summary (Light theme, Russian):**
```markdown
[![Статистика релизов](https://your-project.vercel.app/api/card?user=c7ay&theme=light&lang=ru)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

> **Note:** Replace `your-project.vercel.app` with your actual Vercel deployment domain. Unauthenticated GitHub REST API requests are limited to **60 requests/hour** per IP; add a `GITHUB_TOKEN` environment variable in Vercel to raise the limit to **5,000 requests/hour**.

### 🛠️ Local Usage

The web dashboard requires no installation or build tools:

```bash
git clone https://github.com/c7ay/ReleasesStats.git
cd ReleasesStats
```

Open `index.html` directly in any modern browser.

---

## Русский

Лёгкий однофайловый веб-дашборд и генератор динамических SVG-карточек для просмотра статистики скачиваний релизов по любым публичным репозиториям на GitHub.

🔗 **Открыть веб-дашборд:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)

### ✨ Возможности веб-дашборда

*   **Поиск по никнейму:** введите любой логин GitHub, чтобы увидеть адаптивную сетку карточек всех публичных проектов (`Название`, количество звёзд `⭐`, дата обновления).
*   **Подробная статистика релизов:** при клике на карточку проекта открывается чистая таблица со всеми версиями (`Release Date`, `Tag`, `Name`, построчный список файлов `Asset`, скачивания каждого файла `Downloads` и сумма `Total Downloads`) с табличным выравниванием чисел (`tabular-nums`) и общей суммой за всё время.
*   **Быстрая навигация:** кнопки перехода на страницу проекта, в раздел релизов и напрямую к нужному тегу на GitHub.
*   **Двуязычность (RU / EN):** автоматическое определение языка браузера при первом открытии и мгновенное переключение интерфейса, заголовков таблицы и формата дат из кэша в памяти без повторных запросов к API (сохраняется в `localStorage`).
*   **Тёмная и светлая темы (Dark / Light):** палитра в стиле GitHub Primer с автоопределением системной темы ОС (`prefers-color-scheme`) и ручным переключателем в правом верхнем углу (сохраняется в `localStorage`).
*   **Автозагрузка по URL (`?user=`):** можно передать ник в адресной строке (например: `https://c7ay.github.io/ReleasesStats/?user=c7ay`), и репозитории загрузятся автоматически.
*   **Полная автономность:** весь фронтенд находится в одном файле `index.html` (HTML + CSS + Vanilla JS) без внешних библиотек, сборки и бэкенда.

### 🖼️ Динамическая SVG-карточка для README (Vercel)

Встраивайте актуальную статистику скачиваний релизов прямо в `README.md` вашего профиля или репозитория с помощью serverless-функции на Vercel (`/api/card`).

#### Параметры URL

| Параметр | Обязательный | По умолчанию | Описание |
| :--- | :--- | :--- | :--- |
| `user` | **Да** | — | Логин пользователя или организации на GitHub. |
| `repo` | Нет | — | Название репозитория. Если не указано, собирается суммарная статистика по всем публичным репозиториям пользователя. |
| `theme` | Нет | `dark` | Тема оформления: `dark` (тёмная с ярким акцентом) или `light` (светлая GitHub Primer). |
| `lang` | Нет | `en` | Язык подписей на карточке: `en` (английский) или `ru` (русский). |

#### Примеры Markdown-кода для вставки

**1. Карточка конкретного репозитория (тёмная тема, русский язык):**
```markdown
[![Статистика релизов](https://your-project.vercel.app/api/card?user=c7ay&repo=ReleasesStats&theme=dark&lang=ru)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

**2. Общая статистика по всем репозиториям профиля (светлая тема, английский язык):**
```markdown
[![Release Stats](https://your-project.vercel.app/api/card?user=c7ay&theme=light&lang=en)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

> **Примечание:** замените `your-project.vercel.app` на домен вашего проекта в Vercel. При запросах к GitHub REST API без авторизации действует лимит **60 запросов в час**; чтобы увеличить его до **5 000 запросов в час**, добавьте переменную окружения `GITHUB_TOKEN` в настройках проекта на Vercel.

### 🛠️ Локальный запуск

Веб-дашборд не требует сборки и установки зависимостей:

```bash
git clone https://github.com/c7ay/ReleasesStats.git
cd ReleasesStats
```

Просто откройте файл `index.html` в любом современном браузере.
