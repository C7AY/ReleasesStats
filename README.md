# 📊 GitHub Releases Dashboard & SVG Card Builder

[English](#english) | [Русский](#русский)

---

## English

A lightweight, dependency-free web dashboard, interactive **SVG Card Builder**, and dynamic SVG endpoint for tracking GitHub release downloads and showcasing pinned repositories in your `README.md`.

🔗 **Live Dashboard & Card Builder:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)  
🖼️ **Live SVG API:** `https://releasesstatsc7ay.vercel.app/api/card`

### ✨ What's Included

*   **Web Dashboard (`index.html`):** Enter any GitHub username (or pass `?user=username`) to browse public repositories, inspect per-asset release download counts, switch between **RU / EN** and **Dark / Light** themes, and load stats straight from your browser with zero external dependencies.
*   **Interactive SVG Card Builder:** Click **Card Builder** in the top toolbar to visually design your `README.md` cards with **zero GitHub API calls** during editing:
    *   Customize profile or single-repo summary cards (`theme`, palettes, custom HEX colors, transparent background, borderless mode, corner radius, row order, ring metric, number format).
    *   Add **unlimited clickable mini-cards** (`view=mini`) — the first 3 align neatly beside the main card, while additional slots wrap below in a 2-column grid.
    *   Add **unlimited Pinned Repository cards** (`view=pin`) in GitHub Pinned style with live download counters and automatic repository app icons (`repo_icon=auto`, custom path, or URL) — without GitHub's 6-repo pin limit.
    *   Copy ready-to-paste **HTML** (recommended for aligned multi-block profile layouts) or **Markdown**.

### 🎨 What You Can Build (Examples)

> 💡 **Tip:** You don't need to edit URL parameters manually — open the **[Card Builder](https://c7ay.github.io/ReleasesStats/)**, configure everything visually, and copy the generated **HTML** snippet for your `README.md`.

#### 1. Full Profile Layout: Main Card + 3 Right Mini-Cards + Pinned Repos with App Icons

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Releases • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Top #1 Repo" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Latest Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top2&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Top #2 Repo" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=KeyBoopWin&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="KeyBoopWin" /></a>
  <a href="https://github.com/c7ay/LuminaPhoto"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=LuminaPhoto&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="LuminaPhoto" /></a><br/>
  <a href="https://github.com/c7ay/Muzeon"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Muzeon&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="Muzeon" /></a>
  <a href="https://github.com/c7ay/Fianho"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Fianho&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="Fianho" /></a>
</p>

<details>
<summary>Show HTML snippet</summary>

```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Releases • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Top #1 Repo" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Latest Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top2&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&accent=f5a448&value_color=a4a6a8&lang=en" alt="Top #2 Repo" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=KeyBoopWin&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="KeyBoopWin" /></a>
  <a href="https://github.com/c7ay/LuminaPhoto"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=LuminaPhoto&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="LuminaPhoto" /></a><br/>
  <a href="https://github.com/c7ay/Muzeon"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Muzeon&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="Muzeon" /></a>
  <a href="https://github.com/c7ay/Fianho"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Fianho&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=en" alt="Fianho" /></a>
</p>
```

</details>

#### 2. Mixed Contrast & Single-Repo Cards

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=en" alt="Releases • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=popular&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=en" alt="Most Popular Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=en" alt="Latest Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=en" alt="Top #1 Repo" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dark&bg=1a1b27&border=2f334d&title_color=70a5fd&icon=bf91f3&ring_color=70a5fd&text_color=a9b1d6&value_color=c0caf5&muted_color=565f89&ring_track=292e42&lang=en" alt="KeyBoopWin Tokyo Night" /></a>
</p>

<details>
<summary>Show HTML / Markdown snippet</summary>

```html
<!-- Mixed Dark Blue + Light Green mini-cards -->
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=en" alt="Releases • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=popular&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=en" alt="Most Popular Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=en" alt="Latest Release" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=en" alt="Top #1 Repo" /></a>
</p>
<br clear="left"/>
```

```markdown
<!-- Single repository card (Tokyo Night palette) -->
[![KeyBoopWin](https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dark&bg=1a1b27&border=2f334d&title_color=70a5fd&icon=bf91f3&ring_color=70a5fd&text_color=a9b1d6&value_color=c0caf5&muted_color=565f89&ring_track=292e42&lang=en)](https://github.com/c7ay/KeyBoopWin/releases)
```

</details>

### ☁️ Self-Hosting on Vercel (Optional)

1. Fork this repository and import it on [vercel.com](https://vercel.com) (**Framework Preset: Other**, leave Build & Output settings empty).
2. Add a `GITHUB_TOKEN` environment variable in **Project Settings → Environment Variables** (read-only access to public repos) to raise the GitHub API rate limit from **60** to **5,000 requests/hour**, then redeploy.
3. Paste your own Vercel domain into the **Vercel Domain** field inside the Card Builder.

---

## Русский

Лёгкий однофайловый веб-дашборд, встроенный **Конструктор SVG-карточек** и serverless-сервис для отслеживания скачиваний релизов и красивого оформления профиля в `README.md`.

🔗 **Веб-дашборд и Конструктор карточек:** [https://c7ay.github.io/ReleasesStats/](https://c7ay.github.io/ReleasesStats/)  
🖼️ **API генерации SVG:** `https://releasesstatsc7ay.vercel.app/api/card`

### ✨ Возможности проекта

*   **Веб-дашборд (`index.html`):** введите любой логин GitHub (или передайте `?user=никнейм`), чтобы посмотреть все публичные репозитории и детальную таблицу скачиваний по каждому файлу и релизу. Поддерживает **RU / EN**, **Тёмную / Светлую** темы и работает полностью автономно из одного HTML-файла.
*   **Интерактивный Конструктор карточек:** нажмите кнопку **Конструктор карточек** в шапке сайта, чтобы собрать дизайн под свой `README.md` **без единого запроса к GitHub API** во время настройки:
    *   Настраивайте главную карточку профиля или отдельного репозитория (темы, быстрые палитры, любые HEX-цвета, прозрачный фон, скрытие рамки, скругление, порядок строк, кольцевая диаграмма, формат чисел).
    *   Добавляйте **сколько угодно кликабельных мини-плашек** (`view=mini`): первые 3 встают справа от главной карточки, остальные переносятся ниже в 2 столбца.
    *   Добавляйте **сколько угодно карточек репозиториев** (`view=pin`) в стиле GitHub Pinned со счётчиком скачиваний и иконками приложений (`repo_icon=auto`, путь в репо или прямая ссылка) — без ограничения GitHub в 6 репозиториев.
    *   Копируйте готовый **HTML** (рекомендуется для ровной многоколоночной вёрстки) или **Markdown**.

### 🎨 Примеры того, что можно собрать

> 💡 **Совет:** не нужно подбирать параметры URL вручную — откройте **[Конструктор карточек](https://c7ay.github.io/ReleasesStats/)**, настройте всё визуально в реальном времени и скопируйте готовый **HTML-код** в ваш `README.md`.

#### 1. Полный профиль: главная карточка + 3 мини-плашки справа + пины репозиториев с иконками

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Релизы • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Топ #1 репо" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Последний релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top2&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Топ #2 репо" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=KeyBoopWin&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="KeyBoopWin" /></a>
  <a href="https://github.com/c7ay/LuminaPhoto"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=LuminaPhoto&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="LuminaPhoto" /></a><br/>
  <a href="https://github.com/c7ay/Muzeon"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Muzeon&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="Muzeon" /></a>
  <a href="https://github.com/c7ay/Fianho"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Fianho&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="Fianho" /></a>
</p>

<details>
<summary>Показать HTML-код</summary>

```html
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Релизы • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Топ #1 репо" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Последний релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top2&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top2&theme=dark&accent=f5a448&value_color=a4a6a8&lang=ru" alt="Топ #2 репо" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=KeyBoopWin&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="KeyBoopWin" /></a>
  <a href="https://github.com/c7ay/LuminaPhoto"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=LuminaPhoto&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="LuminaPhoto" /></a><br/>
  <a href="https://github.com/c7ay/Muzeon"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Muzeon&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="Muzeon" /></a>
  <a href="https://github.com/c7ay/Fianho"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=pin&repo=Fianho&theme=dark&accent=f5a448&value_color=a4a6a8&repo_icon=auto&lang=ru" alt="Fianho" /></a>
</p>
```

</details>

#### 2. Контрастная комбинация (Dark + Light) и карточка отдельного репозитория

<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=ru" alt="Релизы • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=popular&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=ru" alt="Популярный релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=ru" alt="Последний релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=ru" alt="Топ #1 репо" /></a>
</p>

<p align="left">
  <a href="https://github.com/c7ay/KeyBoopWin/releases"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dark&bg=1a1b27&border=2f334d&title_color=70a5fd&icon=bf91f3&ring_color=70a5fd&text_color=a9b1d6&value_color=c0caf5&muted_color=565f89&ring_track=292e42&lang=ru" alt="KeyBoopWin Tokyo Night" /></a>
</p>

<details>
<summary>Показать HTML / Markdown-код</summary>

```html
<!-- Тёмная карточка с синим акцентом + светлые зелёные мини-плашки -->
<p align="left">
  <a href="https://c7ay.github.io/ReleasesStats/?user=c7ay"><img align="left" src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&theme=dark&accent=blue&lang=ru" alt="Релизы • c7ay" /></a>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=popular&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=popular&theme=light&accent=green&lang=ru" alt="Популярный релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=latest&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=latest&theme=light&accent=green&lang=ru" alt="Последний релиз" /></a><br/>
  <a href="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&pick=top1&go=1"><img src="https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&view=mini&pick=top1&theme=light&accent=green&lang=ru" alt="Топ #1 репо" /></a>
</p>
<br clear="left"/>
```

```markdown
<!-- Карточка отдельного репозитория (палитра Tokyo Night) -->
[![KeyBoopWin](https://releasesstatsc7ay.vercel.app/api/card?user=c7ay&repo=KeyBoopWin&theme=dark&bg=1a1b27&border=2f334d&title_color=70a5fd&icon=bf91f3&ring_color=70a5fd&text_color=a9b1d6&value_color=c0caf5&muted_color=565f89&ring_track=292e42&lang=ru)](https://github.com/c7ay/KeyBoopWin/releases)
```

</details>

### ☁️ Собственный деплой на Vercel (опционально)

1. Сделайте форк репозитория и импортируйте его на [vercel.com](https://vercel.com) (**Framework Preset: Other**, поля Build & Output оставьте пустыми).
2. В разделе **Project Settings → Environment Variables** добавьте переменную `GITHUB_TOKEN` (токен с правами чтения публичных репозиториев), чтобы увеличить лимит GitHub API с **60** до **5 000 запросов в час**, затем выполните **Redeploy**.
3. Укажите свой домен Vercel в поле **Домен Vercel (API)** внутри Конструктора карточек.
