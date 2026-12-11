const API_BASE = 'https://api.github.com';

const THEMES = {
  dark: {
    bg: '#0d1117',
    border: '#30363d',
    title: '#fe428e',
    text: '#c9d1d9',
    textStrong: '#f0f6fc',
    muted: '#8b949e',
    icon: '#58a6ff',
    ringTrack: '#21262d',
    ringProgress: '#fe428e',
    error: '#f85149'
  },
  light: {
    bg: '#ffffff',
    border: '#d0d7de',
    title: '#0969da',
    text: '#1f2328',
    textStrong: '#1f2328',
    muted: '#656d76',
    icon: '#0969da',
    ringTrack: '#eaeef2',
    ringProgress: '#0969da',
    error: '#cf222e'
  }
};

const I18N = {
  en: {
    titleRepo: 'Release Stats • {name}',
    titleUser: 'Releases • {name}',
    totalDownloads: 'Total Downloads',
    totalReleases: 'Total Releases',
    reposWithReleases: 'Repos w/ Releases',
    topRepo: 'Top Repository',
    latestRelease: 'Latest Release',
    mostPopular: 'Most Popular',
    ringTopRepo: 'Top Repo',
    ringLatestShare: 'Latest Share',
    errorTitle: 'Unable to load release stats',
    missingUser: 'Missing required "user" query parameter.',
    notFoundUser: 'GitHub user "{user}" was not found.',
    notFoundRepo: 'Repository "{user}/{repo}" was not found.',
    rateLimit: 'GitHub API rate limit exceeded. Configure GITHUB_TOKEN or try later.',
    apiError: 'GitHub API error ({status}): {message}'
  },
  ru: {
    titleRepo: 'Статистика релизов • {name}',
    titleUser: 'Релизы • {name}',
    totalDownloads: 'Всего скачиваний',
    totalReleases: 'Всего релизов',
    reposWithReleases: 'Репо с релизами',
    topRepo: 'Топ репозиторий',
    latestRelease: 'Последний релиз',
    mostPopular: 'Популярный релиз',
    ringTopRepo: 'Топ-репо',
    ringLatestShare: 'Доля нового',
    errorTitle: 'Не удалось загрузить статистику',
    missingUser: 'Не указан обязательный параметр "user".',
    notFoundUser: 'Пользователь GitHub "{user}" не найден.',
    notFoundRepo: 'Репозиторий "{user}/{repo}" не найден.',
    rateLimit: 'Превышен лимит GitHub API. Добавьте GITHUB_TOKEN или повторите позже.',
    apiError: 'Ошибка GitHub API ({status}): {message}'
  }
};

function escapeXml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncate(text, maxLen) {
  const str = String(text == null ? '' : text);
  if (str.length <= maxLen) return str;
  return str.slice(0, Math.max(1, maxLen - 1)) + '…';
}

function formatCompact(num) {
  const n = Number(num || 0);
  if (n >= 1000000) {
    const val = Math.floor((n / 1000000) * 10) / 10;
    return String(val).replace(/\.0$/, '') + 'M';
  }
  if (n >= 1000) {
    const val = Math.floor((n / 1000) * 10) / 10;
    return String(val).replace(/\.0$/, '') + 'k';
  }
  return String(n);
}

function formatRepoTagCount(repoName, tag, count, maxLen) {
  const suffix = ` (${formatCompact(count)})`;
  const sep = ' / ';
  const budget = maxLen - suffix.length - sep.length;
  let r = String(repoName || '');
  let t = String(tag || '');

  if (r.length + t.length > budget) {
    const minTag = Math.min(t.length, 6);
    const maxRepo = Math.max(4, Math.min(r.length, budget - minTag));
    const maxTag = Math.max(3, budget - maxRepo);
    r = truncate(r, maxRepo);
    t = truncate(t, maxTag);
  }

  return `${r}${sep}${t}${suffix}`;
}

function formatRepoCount(repoName, count, maxLen) {
  const suffix = ` (${formatCompact(count)})`;
  const budget = Math.max(4, maxLen - suffix.length);
  return `${truncate(repoName, budget)}${suffix}`;
}

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ReleasesStats-SVG-Card/1.0'
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: getHeaders() });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

async function fetchRepoReleases(user, repo) {
  const releases = [];
  let page = 1;
  const maxPages = 5;

  while (page <= maxPages) {
    const url = `${API_BASE}/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/releases?per_page=100&page=${page}`;
    const result = await fetchJson(url);

    if (!result.ok) {
      return { error: result, releases: [] };
    }

    if (!Array.isArray(result.data) || result.data.length === 0) {
      break;
    }

    for (const rel of result.data) {
      if (!rel.draft) {
        releases.push({ repo, release: rel });
      }
    }

    if (result.data.length < 100) {
      break;
    }
    page++;
  }

  return { error: null, releases };
}

async function fetchAllUserReleases(user) {
  const reposUrl = `${API_BASE}/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`;
  const reposRes = await fetchJson(reposUrl);

  if (!reposRes.ok) {
    return { error: reposRes, releases: [] };
  }

  if (!Array.isArray(reposRes.data) || reposRes.data.length === 0) {
    return { error: null, releases: [] };
  }

  const repos = reposRes.data.filter((r) => !r.fork || r.stargazers_count > 0);
  const allReleases = [];
  const batchSize = 8;

  for (let i = 0; i < repos.length; i += batchSize) {
    const batch = repos.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((r) => fetchRepoReleases(user, r.name))
    );

    for (const item of results) {
      if (item.error) {
        if (item.error.status === 403 || item.error.status === 429) {
          return { error: item.error, releases: [] };
        }
        continue;
      }
      for (const entry of item.releases) {
        allReleases.push(entry);
      }
    }
  }

  return { error: null, releases: allReleases };
}

function computeStats(entries) {
  let totalDownloads = 0;
  let latestRelease = null;
  let latestTimestamp = -1;
  let topRelease = null;
  let topDownloads = -1;
  const repoTotals = new Map();

  for (const entry of entries) {
    const repoName = entry.repo;
    const rel = entry.release;
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    let relDownloads = 0;

    for (const asset of assets) {
      relDownloads += Number(asset.download_count || 0);
    }

    totalDownloads += relDownloads;
    repoTotals.set(repoName, (repoTotals.get(repoName) || 0) + relDownloads);

    const ts = Date.parse(rel.published_at || rel.created_at || '') || 0;
    if (ts > latestTimestamp || latestRelease === null) {
      latestTimestamp = ts;
      latestRelease = {
        repo: repoName,
        tag: rel.tag_name || rel.name || '—',
        downloads: relDownloads
      };
    }

    if (relDownloads > topDownloads || topRelease === null) {
      topDownloads = relDownloads;
      topRelease = {
        repo: repoName,
        tag: rel.tag_name || rel.name || '—',
        downloads: relDownloads
      };
    }
  }

  let topRepo = { name: '—', downloads: 0 };
  for (const [name, downloads] of repoTotals.entries()) {
    if (downloads > topRepo.downloads || topRepo.name === '—') {
      topRepo = { name, downloads };
    }
  }

  const totalReleases = entries.length;
  const latestPct = totalDownloads > 0 && latestRelease
    ? Math.min(100, Math.max(0, Math.round((latestRelease.downloads / totalDownloads) * 100)))
    : 0;
  const topRepoPct = totalDownloads > 0 && topRepo.downloads > 0
    ? Math.min(100, Math.max(0, Math.round((topRepo.downloads / totalDownloads) * 100)))
    : 0;

  return {
    totalDownloads,
    totalReleases,
    reposCount: repoTotals.size,
    topRepo,
    topRepoPct,
    latestRelease: latestRelease || { repo: '—', tag: '—', downloads: 0 },
    topRelease: topRelease || { repo: '—', tag: '—', downloads: 0 },
    latestPct
  };
}

const ICONS = {
  download: 'M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z M7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z',
  tag: 'M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z',
  repo: 'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z',
  clock: 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z',
  star: 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z'
};

function renderCardSvg({ title, isRepoMode, stats, theme, labels }) {
  const radius = 36;
  const cx = 424;
  const cy = 86;
  const circumference = 2 * Math.PI * radius;

  const ringPct = isRepoMode ? stats.latestPct : stats.topRepoPct;
  const dashOffset = circumference * (1 - ringPct / 100);
  const ringCaptionLine1 = isRepoMode ? labels.ringLatestShare : labels.ringTopRepo;
  const ringCaptionLine2 = isRepoMode
    ? (stats.totalReleases > 0 ? truncate(stats.latestRelease.tag, 14) : '—')
    : (stats.totalReleases > 0 ? truncate(stats.topRepo.name, 14) : '—');

  let rows;
  if (isRepoMode) {
    const latestVal = stats.totalReleases > 0
      ? `${truncate(stats.latestRelease.tag, 14)} (${formatCompact(stats.latestRelease.downloads)})`
      : '—';
    const topVal = stats.totalReleases > 0
      ? `${truncate(stats.topRelease.tag, 14)} (${formatCompact(stats.topRelease.downloads)})`
      : '—';

    rows = [
      { y: 72, label: labels.totalDownloads, value: formatCompact(stats.totalDownloads), icon: ICONS.download },
      { y: 102, label: labels.totalReleases, value: String(stats.totalReleases), icon: ICONS.tag },
      { y: 132, label: labels.latestRelease, value: latestVal, icon: ICONS.clock },
      { y: 162, label: labels.mostPopular, value: topVal, icon: ICONS.star }
    ];
  } else {
    const topRepoVal = stats.totalReleases > 0
      ? formatRepoCount(stats.topRepo.name, stats.topRepo.downloads, 24)
      : '—';
    const latestVal = stats.totalReleases > 0
      ? formatRepoTagCount(stats.latestRelease.repo, stats.latestRelease.tag, stats.latestRelease.downloads, 25)
      : '—';
    const topVal = stats.totalReleases > 0
      ? formatRepoTagCount(stats.topRelease.repo, stats.topRelease.tag, stats.topRelease.downloads, 25)
      : '—';

    rows = [
      { y: 65, label: labels.totalDownloads, value: formatCompact(stats.totalDownloads), icon: ICONS.download },
      { y: 91, label: labels.totalReleases, value: `${stats.totalReleases} (${stats.reposCount} ${labels.reposWithReleases === 'Репо с релизами' ? 'репо' : 'repos'})`, icon: ICONS.tag },
      { y: 117, label: labels.topRepo, value: topRepoVal, icon: ICONS.repo },
      { y: 143, label: labels.latestRelease, value: latestVal, icon: ICONS.clock },
      { y: 169, label: labels.mostPopular, value: topVal, icon: ICONS.star }
    ];
  }

  const rowsMarkup = rows
    .map((row) => `
    <g transform="translate(24, ${row.y})">
      <svg x="0" y="-12" width="15" height="15" viewBox="0 0 16 16" fill="${theme.icon}">
        <path d="${row.icon}" />
      </svg>
      <text x="23" y="0" class="label">${escapeXml(row.label)}:</text>
      <text x="332" y="0" text-anchor="end" class="value">${escapeXml(row.value)}</text>
    </g>`)
    .join('');

  return `<svg width="495" height="195" viewBox="0 0 495 195" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <style>
    .title {
      font: 700 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.title};
    }
    .label {
      font: 600 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
    .value {
      font: 700 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
    .ring-pct {
      font: 700 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
    .ring-caption {
      font: 600 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
    }
    .ring-sub {
      font: 600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
    .ring-arc {
      stroke-dasharray: ${circumference.toFixed(2)};
      stroke-dashoffset: ${dashOffset.toFixed(2)};
      animation: ringAnim 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes ringAnim {
      from { stroke-dashoffset: ${circumference.toFixed(2)}; }
      to { stroke-dashoffset: ${dashOffset.toFixed(2)}; }
    }
    @media (prefers-reduced-motion: reduce) {
      .ring-arc { animation: none; }
    }
  </style>
  <rect x="0.5" y="0.5" width="494" height="194" rx="8" fill="${theme.bg}" stroke="${theme.border}" />
  <text x="24" y="34" class="title">${escapeXml(truncate(title, 36))}</text>
  ${rowsMarkup}
  <g>
    <circle cx="${cx}" cy="${cy}" r="${radius}" stroke="${theme.ringTrack}" stroke-width="6.5" fill="none" />
    <circle
      cx="${cx}"
      cy="${cy}"
      r="${radius}"
      stroke="${theme.ringProgress}"
      stroke-width="6.5"
      stroke-linecap="round"
      fill="none"
      transform="rotate(-90 ${cx} ${cy})"
      class="ring-arc"
    />
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="ring-pct">${ringPct}%</text>
    <text x="${cx}" y="148" text-anchor="middle" class="ring-caption">${escapeXml(ringCaptionLine1)}</text>
    <text x="${cx}" y="164" text-anchor="middle" class="ring-sub">${escapeXml(ringCaptionLine2)}</text>
  </g>
</svg>`;
}

function renderErrorSvg({ title, message, theme }) {
  const safeMsg = String(message || '');
  const line1 = safeMsg.slice(0, 56);
  const line2 = safeMsg.slice(56, 112);

  return `<svg width="495" height="195" viewBox="0 0 495 195" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <style>
    .err-title {
      font: 700 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.error};
    }
    .err-msg {
      font: 500 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
  </style>
  <rect x="0.5" y="0.5" width="494" height="194" rx="8" fill="${theme.bg}" stroke="${theme.border}" />
  <svg x="25" y="34" width="20" height="20" viewBox="0 0 16 16" fill="${theme.error}">
    <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
  </svg>
  <text x="53" y="50" class="err-title">${escapeXml(title)}</text>
  <text x="25" y="92" class="err-msg">${escapeXml(line1)}</text>
  ${line2 ? `<text x="25" y="114" class="err-msg">${escapeXml(truncate(line2, 56))}</text>` : ''}
</svg>`;
}

function sendError(res, theme, labels, message) {
  const svg = renderErrorSvg({
    title: labels.errorTitle,
    message,
    theme
  });
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.status(200).send(svg);
}

module.exports = async function handler(req, res) {
  const query = req.query || {};
  const user = String(query.user || '').trim();
  const repo = String(query.repo || '').trim();
  const themeKey = String(query.theme || 'dark').toLowerCase() === 'light' ? 'light' : 'dark';
  const langKey = String(query.lang || 'en').toLowerCase() === 'ru' ? 'ru' : 'en';

  const theme = THEMES[themeKey];
  const labels = I18N[langKey];

  if (!user) {
    return sendError(res, theme, labels, labels.missingUser);
  }

  try {
    const isRepoMode = Boolean(repo);
    const result = isRepoMode
      ? await fetchRepoReleases(user, repo)
      : await fetchAllUserReleases(user);

    if (result.error) {
      const { status, data } = result.error;
      if (status === 404) {
        const msg = isRepoMode
          ? labels.notFoundRepo.replace('{user}', user).replace('{repo}', repo)
          : labels.notFoundUser.replace('{user}', user);
        return sendError(res, theme, labels, msg);
      }
      if (status === 403 || status === 429) {
        return sendError(res, theme, labels, labels.rateLimit);
      }
      const apiMsg = data && data.message ? data.message : 'Unknown error';
      return sendError(
        res,
        theme,
        labels,
        labels.apiError.replace('{status}', String(status)).replace('{message}', apiMsg)
      );
    }

    const stats = computeStats(result.releases);
    const title = isRepoMode
      ? labels.titleRepo.replace('{name}', repo)
      : labels.titleUser.replace('{name}', user);

    const svg = renderCardSvg({
      title,
      isRepoMode,
      stats,
      theme,
      labels
    });

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    return res.status(200).send(svg);
  } catch (err) {
    return sendError(res, theme, labels, err && err.message ? err.message : 'Unexpected server error');
  }
};
