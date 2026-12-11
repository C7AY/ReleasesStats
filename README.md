# 📊 GitHub Releases Dashboard & SVG Stats Card

[English](#english) | [Русский](#русский)

---

## English

A lightweight, dependency-free web dashboard and dynamic SVG card generator for tracking GitHub release download statistics across public repositories.

🔗 **Live Web Dashboard:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)
🔗 **Live Web Dashboard:** [https://releasesstats.vercel.app](https://releasesstats.vercel.app) 
🖼️ **Live SVG API:** `https://releasesstats.vercel.app/api/card`

### ✨ Web Dashboard Features

*   **Username Search:** Enter any GitHub username to browse all public repositories in a responsive card grid (`Name`, stars `⭐`, last updated date).
*   **Detailed Release Breakdown:** Click any repository card to inspect all releases in a clean table (`Release Date`, `Tag`, `Name`, line-by-line `Asset` list, per-file `Downloads`, and `Total Downloads`) with `tabular-nums` alignment and an all-time download counter.
*   **Quick Navigation:** Direct links to the repository page, `/releases` tab, and individual tag pages on GitHub.
*   **Bilingual Interface (RU / EN):** Automatically detects browser language on first visit and switches all labels, table headers, and date formats instantaneously using cached data without extra API requests (preference saved in `localStorage`).
*   **Dark & Light Themes:** Styled after GitHub Primer with automatic OS theme detection (`prefers-color-scheme`) and a manual toggle in the top-right corner (saved in `localStorage`).
*   **URL Auto-Load (`?user=`):** Open the dashboard preloaded for a specific profile via `?user=username` (e.g. `https://c7ay.github.io/ReleasesStats/?user=c7ay`).
*   **Single-File Autonomy:** Built as a single standalone `index.html` (HTML + CSS + Vanilla JS) with zero external libraries or build steps.

### 🖼️ Dynamic SVG Cards for README (Vercel)

Embed live release download stats directly into your GitHub profile or repository `README.md` using the Vercel serverless endpoint (`/api/card`). Because GitHub disables links inside `<img>` SVGs, you can place stacked clickable mini-cards (`view=mini` + `go=1`) next to the main summary card.

#### Live Example

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&lang=en" alt="Releases • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&lang=en" alt="Top #1 Repo" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&lang=en" alt="Latest Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top2&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&lang=en" alt="Top #2 Repo" />
  </a>
</p>
<br clear="left"/>

#### URL Parameters

| Parameter | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `user` | **Yes** | — | GitHub username or organization login. |
| `repo` | No | — | Repository name. If omitted, aggregates release stats across all public repositories of `user`. |
| `theme` | No | `dark` | Color theme: `dark` (GitHub Dark), `light` (GitHub Light), or `dimmed` (GitHub Dark Dimmed). |
| `accent` | No | — | Accent color for title, icons, and progress ring: preset (`pink`, `blue`, `green`, `purple`, `orange`, `red`, `cyan`, `gold`) or HEX without `#` (e.g. `3fb950`). |
| `icon` | No | — | Custom icon color (preset or HEX without `#`). |
| `bg` | No | — | Custom background HEX without `#` (e.g. `161b22`). |
| `border` | No | — | Custom border HEX without `#` (e.g. `30363d`). |
| `lang` | No | `en` | Card language: `en` (English) or `ru` (Russian). |
| `view` | No | `card` | Card layout: `card` (`495x195` summary card) or `mini` (`315x62` compact clickable card). |
| `pick` | No | `top1` | Target for `view=mini` or `go=1`: `top1`, `top2`, `top3` (top repos by downloads), `latest` (newest release), or `popular` (most downloaded release). |
| `go` | No | `0` | Pass `go=1` in `<a href="...">` to dynamically redirect (`302`) to the resolved GitHub repository or release tag page. |

#### Ready-to-Use Snippets

**1. Profile layout: main summary card + 3 clickable mini-cards on the right (replace `c7ay` with your username):**
```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&lang=en" alt="Releases • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&lang=en" alt="Top #1 Repo" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&lang=en" alt="Latest Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top2&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&lang=en" alt="Top #2 Repo" />
  </a>
</p>
<br clear="left"/>
```

**2. Single repository card (Dark or Light theme):**
```markdown
[![Release Stats](https://releasesstats.vercel.app/api/card?user=c7ay&repo=ReleasesStats&theme=dark&lang=en)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

### ☁️ Self-Hosting on Vercel (Optional)

If you want to deploy your own instance of the SVG card endpoint:
1. Fork this repository and import it on [vercel.com](https://vercel.com) (**Framework Preset: Other**, leave Build & Output settings empty).
2. Add a `GITHUB_TOKEN` environment variable in **Project Settings → Environment Variables** (a Personal Access Token with read-only access to public repositories) to raise the GitHub API limit from **60** to **5,000 requests/hour**, then redeploy.
3. Replace `releasesstats.vercel.app` in the snippets above with your Vercel domain.


---

## Русский

Лёгкий однофайловый веб-дашборд и генератор динамических SVG-карточек для просмотра статистики скачиваний релизов по любым публичным репозиториям на GitHub.

🔗 **Открыть веб-дашборд:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)
🔗 **Открыть веб-дашборд:** [https://releasesstats.vercel.app](https://releasesstats.vercel.app) 
🖼️ **Сервис SVG-карточек:** `https://releasesstats.vercel.app/api/card`

### ✨ Возможности веб-дашборда

*   **Поиск по никнейму:** введите любой логин GitHub, чтобы увидеть адаптивную сетку карточек всех публичных проектов (`Название`, количество звёзд `⭐`, дата обновления).
*   **Подробная статистика релизов:** при клике на карточку проекта открывается чистая таблица со всеми версиями (`Release Date`, `Tag`, `Name`, построчный список файлов `Asset`, скачивания каждого файла `Downloads` и сумма `Total Downloads`) с табличным выравниванием чисел (`tabular-nums`) и общей суммой за всё время.
*   **Быстрая навигация:** кнопки перехода на страницу проекта, в раздел релизов и напрямую к нужному тегу на GitHub.
*   **Двуязычность (RU / EN):** автоматическое определение языка браузера при первом открытии и мгновенное переключение интерфейса, заголовков таблицы и формата дат из кэша в памяти без повторных запросов к API (сохраняется в `localStorage`).
*   **Тёмная и светлая темы (Dark / Light):** палитра в стиле GitHub Primer с автоопределением системной темы ОС (`prefers-color-scheme`) и ручным переключателем в правом верхнем углу (сохраняется в `localStorage`).
*   **Автозагрузка по URL (`?user=`):** можно передать ник в адресной строке (например: `https://c7ay.github.io/ReleasesStats/?user=c7ay`), и репозитории загрузятся автоматически.
*   **Полная автономность:** весь фронтенд находится в одном файле `index.html` (HTML + CSS + Vanilla JS) без внешних библиотек, сборки и бэкенда.

### 🖼️ Динамические SVG-карточки для README (Vercel)

Встраивайте актуальную статистику скачиваний релизов прямо в `README.md` вашего профиля или репозитория с помощью serverless-функции на Vercel (`/api/card`). Поскольку GitHub блокирует ссылки внутри одного SVG-файла (`<img>`), справа от основной карточки можно разместить 3 отдельные кликабельные мини-карточки (`view=mini` + `go=1`), ведущие на конкретные репозитории и релизы.

#### Пример

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&lang=en" alt="Releases • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&lang=en" alt="Top #1 Repo" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&lang=en" alt="Latest Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top2&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&lang=en" alt="Top #2 Repo" />
  </a>
</p>
<br clear="left"/>


#### Параметры URL

| Параметр | Обязательный | По умолчанию | Описание |
| :--- | :--- | :--- | :--- |
| `user` | **Да** | — | Логин пользователя или организации на GitHub. |
| `repo` | Нет | — | Название репозитория. Если не указано, собирается суммарная статистика по всем публичным репозиториям пользователя. |
| `theme` | Нет | `dark` | Тема оформления: `dark` (тёмная GitHub Dark), `light` (светлая GitHub Light) или `dimmed` (GitHub Dark Dimmed). |
| `accent` | Нет | — | Акцентный цвет заголовка, иконок и кольца: пресет (`pink`, `blue`, `green`, `purple`, `orange`, `red`, `cyan`, `gold`) или HEX без `#` (например, `3fb950`). |
| `icon` | Нет | — | Отдельный цвет иконок (пресет или HEX без `#`). |
| `bg` | Нет | — | Свой цвет фона в HEX без `#` (например, `161b22`). |
| `border` | Нет | — | Свой цвет рамки в HEX без `#` (например, `30363d`). |
| `lang` | Нет | `en` | Язык подписей на карточке: `en` (английский) или `ru` (русский). |
| `view` | Нет | `card` | Формат карточки: `card` (основная `495x195`) или `mini` (компактная кликабельная мини-карточка `315x62`). |
| `pick` | Нет | `top1` | Выбор цели для `view=mini` или `go=1`: `top1`, `top2`, `top3` (топ репозиториев по скачиваниям), `latest` (самый свежий релиз), `popular` (самый популярный релиз). |
| `go` | Нет | `0` | Передайте `go=1` в ссылке `<a href="...">`, чтобы автоматически перенаправлять пользователя (`302`) на страницу нужного репозитория или тега релиза на GitHub. |

#### Готовые примеры для вставки в `README.md`

**1. Для профиля: основная карточка + 3 кликабельные мини-карточки справа (замените `c7ay` на ваш логин):**
```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&lang=ru" alt="Релизы • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&lang=ru" alt="Топ #1 репо" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&lang=ru" alt="Последний релиз" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top2&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&lang=ru" alt="Топ #2 репо" />
  </a>
</p>
<br clear="left"/>
```

**2. Карточка конкретного репозитория (светлая или тёмная тема):**
```markdown
[![Статистика релизов](https://releasesstats.vercel.app/api/card?user=c7ay&repo=ReleasesStats&theme=dark&lang=ru)](https://c7ay.github.io/ReleasesStats/?user=c7ay)
```

### ☁️ Собственный деплой на Vercel (опционально)

Если вы хотите развернуть собственную копию API на Vercel:
1. Сделайте форк репозитория и импортируйте его на [vercel.com](https://vercel.com) (**Framework Preset: Other**, поля Build & Output оставьте пустыми).
2. В разделе **Project Settings → Environment Variables** добавьте переменную `GITHUB_TOKEN` (Personal Access Token с правами чтения публичных репозиториев), чтобы увеличить лимит GitHub API с **60** до **5 000 запросов в час**, затем выполните **Redeploy**.
3. Замените `releasesstats.vercel.app` в примерах выше на ваш домен Vercel.

