# 📊 GitHub Releases Dashboard & SVG Stats Card

[English](#english) | [Русский](#русский)

---

## English

A lightweight, dependency-free web dashboard and dynamic SVG card generator for tracking GitHub release download statistics across public repositories.

🔗 **Live Web Dashboard:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)  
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
| `view` | No | `card` | Card layout: `card` (`495x196` summary card) or `mini` (`315x61` compact clickable card). |
| `pick` | No | `top1` | Target for `view=mini` or `go=1`: `top1`, `top2`, `top3` (top repos by downloads), `latest` (newest release), or `popular` (most downloaded release). |
| `go` | No | `0` | Pass `go=1` in `<a href="...">` to dynamically redirect (`302`) to the resolved GitHub repository or release tag page. |

#### Customization Gallery & Examples

**1. Profile layout — Dark theme with default Pink accent + 3 clickable mini-cards:**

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

**2. Mixed contrast — Dark Blue main card + Light Green mini-cards (`popular`, `latest`, `top1`):**

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=en" alt="Releases • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=popular&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=en" alt="Most Popular Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=en" alt="Latest Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=en" alt="Top #1 Repo" />
  </a>
</p>
<br clear="left"/>

```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=en" alt="Releases • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=popular&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=en" alt="Most Popular Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=en" alt="Latest Release" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=en" alt="Top #1 Repo" />
  </a>
</p>
<br clear="left"/>
```

**3. Single Repository Cards & Custom Themes (`dimmed`, `light`, custom HEX `bg`/`border`/`accent`/`icon`):**

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dimmed&accent=purple&lang=en" alt="KeyBoopWin Dimmed Purple" />
  </a>
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=light&accent=orange&lang=en" alt="KeyBoopWin Light Orange" />
  </a>
</p>
<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&bg=161b22&border=388bfd&accent=39c5cf&icon=58a6ff&lang=en" alt="KeyBoopWin Custom HEX" />
  </a>
</p>

```markdown
<!-- Dark Dimmed + Purple accent -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dimmed&accent=purple&lang=en)](https://github.com/c7ay/KeyBoopWin/releases)

<!-- Light + Orange accent -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=light&accent=orange&lang=en)](https://github.com/c7ay/KeyBoopWin/releases)

<!-- Custom HEX colors (bg, border, accent, icon) -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&bg=161b22&border=388bfd&accent=39c5cf&icon=58a6ff&lang=en)](https://github.com/c7ay/KeyBoopWin/releases)
```

### ☁️ Self-Hosting on Vercel (Optional)

If you want to deploy your own instance of the SVG card endpoint:
1. Fork this repository and import it on [vercel.com](https://vercel.com) (**Framework Preset: Other**, leave Build & Output settings empty).
2. Add a `GITHUB_TOKEN` environment variable in **Project Settings → Environment Variables** (a Personal Access Token with read-only access to public repositories) to raise the GitHub API limit from **60** to **5,000 requests/hour**, then redeploy.
3. Replace `releasesstats.vercel.app` in the snippets above with your Vercel domain.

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
| `view` | Нет | `card` | Формат карточки: `card` (основная `495x196`) или `mini` (компактная кликабельная мини-карточка `315x61`). |
| `pick` | Нет | `top1` | Выбор цели для `view=mini` или `go=1`: `top1`, `top2`, `top3` (топ репозиториев по скачиваниям), `latest` (самый свежий релиз), `popular` (самый популярный релиз). |
| `go` | Нет | `0` | Передайте `go=1` в ссылке `<a href="...">`, чтобы автоматически перенаправлять пользователя (`302`) на страницу нужного репозитория или тега релиза на GitHub. |

#### Галерея кастомизации и готовые примеры

**1. Для профиля — тёмная тема по умолчанию + 3 кликабельные мини-карточки справа:**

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

**2. Контрастный вариант — тёмная карточка с синим акцентом + светлые мини-плашки с зелёным акцентом (`popular`, `latest`, `top1`):**

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=ru" alt="Релизы • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=popular&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=ru" alt="Популярный релиз" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=ru" alt="Последний релиз" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=ru" alt="Топ #1 репо" />
  </a>
</p>
<br clear="left"/>

```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay">
    <img align="left" src="https://releasesstats.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=ru" alt="Релизы • c7ay" />
  </a>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=popular&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=ru" alt="Популярный релиз" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=latest&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=ru" alt="Последний релиз" />
  </a><br/>
  <a href="https://releasesstats.vercel.app/api/card?user=c7ay&pick=top1&go=1">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=ru" alt="Топ #1 репо" />
  </a>
</p>
<br clear="left"/>
```

**3. Карточки отдельных репозиториев и гибкая настройка цветов (`dimmed`, `light`, произвольные HEX `bg`/`border`/`accent`/`icon`):**

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dimmed&accent=purple&lang=ru" alt="KeyBoopWin Dimmed Purple" />
  </a>
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=light&accent=orange&lang=ru" alt="KeyBoopWin Light Orange" />
  </a>
</p>
<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases">
    <img src="https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&bg=161b22&border=388bfd&accent=39c5cf&icon=58a6ff&lang=ru" alt="KeyBoopWin Custom HEX" />
  </a>
</p>

```markdown
<!-- Тема Dark Dimmed + фиолетовый акцент -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dimmed&accent=purple&lang=ru)](https://github.com/c7ay/KeyBoopWin/releases)

<!-- Светлая тема + оранжевый акцент -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=light&accent=orange&lang=ru)](https://github.com/c7ay/KeyBoopWin/releases)

<!-- Произвольные HEX-цвета (bg, border, accent, icon) -->
[![KeyBoopWin](https://releasesstats.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&bg=161b22&border=388bfd&accent=39c5cf&icon=58a6ff&lang=ru)](https://github.com/c7ay/KeyBoopWin/releases)
```

### ☁️ Собственный деплой на Vercel (опционально)

Если вы хотите развернуть собственную копию API на Vercel:
1. Сделайте форк репозитория и импортируйте его на [vercel.com](https://vercel.com) (**Framework Preset: Other**, поля Build & Output оставьте пустыми).
2. В разделе **Project Settings → Environment Variables** добавьте переменную `GITHUB_TOKEN` (Personal Access Token с правами чтения публичных репозиториев), чтобы увеличить лимит GitHub API с **60** до **5 000 запросов в час**, затем выполните **Redeploy**.
3. Замените `releasesstats.vercel.app` в примерах выше на ваш домен Vercel.

### 🛠️ Локальный запуск

Веб-дашборд не требует сборки и установки зависимостей:

```bash
git clone https://github.com/c7ay/ReleasesStats.git
cd ReleasesStats
```

Просто откройте файл `index.html` в любом современном браузере.
