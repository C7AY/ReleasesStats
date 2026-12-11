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
    latestRelease: 'Latest Release',
    mostPopular: 'Most Popular',
    latestLabel: 'Latest',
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
    latestRelease: 'Последний релиз',
    mostPopular: 'Популярный релиз',
    latestLabel: 'Актуальный',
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
        releases.push(rel);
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
      for (const rel of item.releases) {
        allReleases.push(rel);
      }
    }
  }

  return { error: null, releases: allReleases };
}

function computeStats(releases) {
  let totalDownloads = 0;
  let latestRelease = null;
  let latestTimestamp = -1;
  let topRelease = null;
  let topDownloads = -1;

  for (const rel of releases) {
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    let relDownloads = 0;
    for (const asset of assets) {
      relDownloads += Number(asset.download_count || 0);
    }
    totalDownloads += relDownloads;

    const ts = Date.parse(rel.published_at || rel.created_at || '') || 0;
    if (ts > latestTimestamp || latestRelease === null) {
      latestTimestamp = ts;
      latestRelease = {
        tag: rel.tag_name || rel.name || '—',
        downloads: relDownloads
      };
    }

    if (relDownloads > topDownloads || topRelease === null) {
      topDownloads = relDownloads;
      topRelease = {
        tag: rel.tag_name || rel.name || '—',
        downloads: relDownloads
      };
    }
  }

  const totalReleases = releases.length;
  const latestPct = totalDownloads > 0 && latestRelease
    ? Math.min(100, Math.max(0, Math.round((latestRelease.downloads / totalDownloads) * 100)))
    : 0;

  return {
    totalDownloads,
    totalReleases,
    latestRelease: latestRelease || { tag: '—', downloads: 0 },
    topRelease: topRelease || { tag: '—', downloads: 0 },
    latestPct
  };
}

function renderCardSvg({ title, stats, theme, labels }) {
  const radius = 38;
  const cx = 418;
  const cy = 94;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - stats.latestPct / 100);

  const latestValue = stats.totalReleases > 0
    ? `${truncate(stats.latestRelease.tag, 12)} (${formatCompact(stats.latestRelease.downloads)})`
    : '—';

  const topValue = stats.totalReleases > 0
    ? `${truncate(stats.topRelease.tag, 12)} (${formatCompact(stats.topRelease.downloads)})`
    : '—';

  const rows = [
    {
      y: 72,
      label: labels.totalDownloads,
      value: formatCompact(stats.totalDownloads),
      icon: 'M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z M7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z'
    },
    {
      y: 102,
      label: labels.totalReleases,
      value: String(stats.totalReleases),
      icon: 'M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z'
    },
    {
      y: 132,
      label: labels.latestRelease,
      value: latestValue,
      icon: 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z'
    },
    {
      y: 162,
      label: labels.mostPopular,
      value: topValue,
      icon: 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z'
    }
  ];

  const rowsMarkup = rows
    .map((row) => `
    <g transform="translate(25, ${row.y})">
      <svg x="0" y="-12" width="16" height="16" viewBox="0 0 16 16" fill="${theme.icon}">
        <path d="${row.icon}" />
      </svg>
      <text x="24" y="0" class="label">${escapeXml(row.label)}:</text>
      <text x="316" y="0" text-anchor="end" class="value">${escapeXml(row.value)}</text>
    </g>`)
    .join('');

  return `<svg width="495" height="195" viewBox="0 0 495 195" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <style>
    .title {
      font: 700 17px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.title};
    }
    .label {
      font: 600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
    .value {
      font: 700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
    .ring-pct {
      font: 700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
    .ring-caption {
      font: 600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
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
  <text x="25" y="36" class="title">${escapeXml(truncate(title, 36))}</text>
  ${rowsMarkup}
  <g>
    <circle cx="${cx}" cy="${cy}" r="${radius}" stroke="${theme.ringTrack}" stroke-width="7" fill="none" />
    <circle
      cx="${cx}"
      cy="${cy}"
      r="${radius}"
      stroke="${theme.ringProgress}"
      stroke-width="7"
      stroke-linecap="round"
      fill="none"
      transform="rotate(-90 ${cx} ${cy})"
      class="ring-arc"
    />
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="ring-pct">${stats.latestPct}%</text>
    <text x="${cx}" y="156" text-anchor="middle" class="ring-caption">${escapeXml(labels.latestLabel)}</text>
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
    const result = repo
      ? await fetchRepoReleases(user, repo)
      : await fetchAllUserReleases(user);

    if (result.error) {
      const { status, data } = result.error;
      if (status === 404) {
        const msg = repo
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
    const title = repo
      ? labels.titleRepo.replace('{name}', repo)
      : labels.titleUser.replace('{name}', user);

    const svg = renderCardSvg({
      title,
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
