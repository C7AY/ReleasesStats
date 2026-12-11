const dns = require('dns');
const net = require('net');

const API_BASE = 'https://api.github.com';
const WEB_BASE = 'https://github.com';
const MAX_ICON_BYTES = 180 * 1024;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 120;
const SUCCESS_CACHE_CONTROL = 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400';
const GITHUB_USER_RE = /^[a-zA-Z0-9-]{1,39}$/;
const GITHUB_REPO_RE = /^[a-zA-Z0-9._-]{1,100}$/;

const responseCache = new Map();
const inFlightCache = new Map();

function getCachedValue(key) {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCachedValue(key, value, ttlMs = CACHE_TTL_MS) {
  if (responseCache.size >= MAX_CACHE_ENTRIES && !responseCache.has(key)) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
}

function cachedDedupe(key, ttlMs, loader, shouldCache = (val) => val != null) {
  const cached = getCachedValue(key);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }
  const existing = inFlightCache.get(key);
  if (existing) {
    return existing;
  }
  const promise = Promise.resolve()
    .then(loader)
    .then((result) => {
      if (shouldCache(result)) {
        setCachedValue(key, result, ttlMs);
      }
      return result;
    })
    .finally(() => {
      inFlightCache.delete(key);
    });
  inFlightCache.set(key, promise);
  return promise;
}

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
  },
  dimmed: {
    bg: '#22272e',
    border: '#444c56',
    title: '#f47067',
    text: '#adbac7',
    textStrong: '#cdd9e5',
    muted: '#768390',
    icon: '#539bf5',
    ringTrack: '#2d333b',
    ringProgress: '#f47067',
    error: '#e5534b'
  }
};

const ACCENT_PRESETS = {
  dark: {
    pink: '#fe428e',
    blue: '#58a6ff',
    green: '#3fb950',
    purple: '#bc8cff',
    orange: '#ffa657',
    red: '#ff7b72',
    cyan: '#39c5cf',
    gold: '#e3b341'
  },
  light: {
    pink: '#bf3989',
    blue: '#0969da',
    green: '#1a7f37',
    purple: '#8250df',
    orange: '#bc4c00',
    red: '#cf222e',
    cyan: '#0550ae',
    gold: '#9a6700'
  },
  dimmed: {
    pink: '#ec6cb9',
    blue: '#539bf5',
    green: '#57ab5a',
    purple: '#b083f0',
    orange: '#e0823d',
    red: '#f47067',
    cyan: '#39c5cf',
    gold: '#c69026'
  }
};

const LANGUAGE_COLORS = {
  'C#': '#178600',
  'C++': '#f34b7d',
  'C': '#555555',
  'Python': '#3572A5',
  'JavaScript': '#f1e05a',
  'TypeScript': '#3178c6',
  'Kotlin': '#A97BFF',
  'Java': '#b07219',
  'Go': '#00ADD8',
  'Rust': '#dea584',
  'HTML': '#e34c26',
  'CSS': '#663399',
  'SCSS': '#c6538c',
  'Vue': '#41b883',
  'Svelte': '#ff3e00',
  'Swift': '#F05138',
  'Dart': '#00B4AB',
  'PHP': '#4F5D95',
  'Ruby': '#701516',
  'Shell': '#89e051',
  'PowerShell': '#012456',
  'Batchfile': '#C1F12E',
  'Lua': '#000080',
  'Jupyter Notebook': '#DA5B0B',
  'Dockerfile': '#384d54',
  'Zig': '#ec915c',
  'Elixir': '#6e4a7e',
  'Haskell': '#5e5086',
  'Scala': '#c22d40',
  'R': '#198CE7',
  'Objective-C': '#438eff',
  'CMake': '#DA3434',
  'Makefile': '#427819',
  'Astro': '#ff5a03'
};

const ICON_CANDIDATES = [
  'icon.png',
  'logo.png',
  'icon.svg',
  'logo.svg',
  'app.png',
  'assets/icon.png',
  'assets/logo.png',
  'assets/icon.svg',
  'assets/logo.svg',
  'public/icon.png',
  'public/logo.png',
  'public/favicon.ico',
  'resources/icon.png',
  'images/icon.png',
  'img/icon.png',
  'icon.ico',
  'app.ico',
  'favicon.ico',
  'assets/icon.ico',
  'assets/app.ico'
];

const VALID_FIELDS = ['downloads', 'releases', 'top_repo', 'latest', 'popular'];

const Y_LAYOUTS = {
  0: [],
  1: [114],
  2: [92, 134],
  3: [78, 114, 150],
  4: [72, 102, 132, 162],
  5: [65, 91, 117, 143, 169]
};

const I18N = {
  en: {
    titleRepo: 'Release Stats • {name}',
    titleUser: 'Releases • {name}',
    totalDownloads: 'Total Downloads',
    totalReleases: 'Total Releases',
    reposWord: 'repos',
    topRepo: 'Top Repository',
    latestRelease: 'Latest Release',
    mostPopular: 'Most Popular',
    ringTopRepo: 'Top Repo',
    ringLatestShare: 'Latest Share',
    ringPopularShare: 'Popular Share',
    miniLatest: 'LATEST RELEASE',
    miniPopular: 'MOST POPULAR',
    miniTopRank: 'TOP #{rank} REPO',
    miniRepo: 'REPOSITORY',
    miniEmpty: 'No repository at rank #{rank}',
    pinPublic: 'Public',
    pinFork: 'Fork',
    pinNoDesc: 'No description provided.',
    pinDownloadsWord: 'downloads',
    errorTitle: 'Unable to load release stats',
    missingUser: 'Missing required "user" query parameter.',
    invalidUser: 'Invalid GitHub username format.',
    invalidRepo: 'Invalid GitHub repository name format.',
    missingRepoForPin: 'Specify "repo" (or "pick=top1") for pin view.',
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
    reposWord: 'репо',
    topRepo: 'Топ репозиторий',
    latestRelease: 'Последний релиз',
    mostPopular: 'Популярный релиз',
    ringTopRepo: 'Топ-репо',
    ringLatestShare: 'Доля нового',
    ringPopularShare: 'Топ релиз',
    miniLatest: 'ПОСЛЕДНИЙ РЕЛИЗ',
    miniPopular: 'ПОПУЛЯРНЫЙ РЕЛИЗ',
    miniTopRank: 'ТОП #{rank} РЕПО',
    miniRepo: 'РЕПОЗИТОРИЙ',
    miniEmpty: 'Нет репозитория на позиции #{rank}',
    pinPublic: 'Public',
    pinFork: 'Fork',
    pinNoDesc: 'Описание отсутствует.',
    pinDownloadsWord: 'скач.',
    errorTitle: 'Не удалось загрузить статистику',
    missingUser: 'Не указан обязательный параметр "user".',
    invalidUser: 'Некорректный формат имени пользователя GitHub.',
    invalidRepo: 'Некорректный формат названия репозитория GitHub.',
    missingRepoForPin: 'Укажите "repo" (или "pick=top1") для пин-карточки.',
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

function wrapTextLines(text, maxChars, maxLines) {
  const clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (!current) {
      current = word.length > maxChars ? truncate(word, maxChars) : word;
      continue;
    }

    if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      if (lines.length >= maxLines) {
        lines[lines.length - 1] = truncate(lines[lines.length - 1], maxChars - 1) + (lines[lines.length - 1].endsWith('…') ? '' : '…');
        return lines;
      }
      current = word.length > maxChars ? truncate(word, maxChars) : word;
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      lines[lines.length - 1] = truncate(lines[lines.length - 1], maxChars - 1) + '…';
    }
  }

  return lines;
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

function formatStatNumber(num, numFormat, langKey) {
  const n = Number(num || 0);
  if (numFormat === 'full') {
    return n.toLocaleString(langKey === 'ru' ? 'ru-RU' : 'en-US');
  }
  return formatCompact(n);
}

function pluralRu(n, one, few, many) {
  const abs = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

function formatDownloadsLabel(count, langKey, numFormat) {
  const formatted = formatStatNumber(count, numFormat, langKey);
  if (langKey === 'ru') {
    return `${formatted} скач.`;
  }
  return Number(count) === 1 ? '1 download' : `${formatted} downloads`;
}

function formatReleasesLabel(count, langKey) {
  const n = Number(count || 0);
  if (langKey === 'ru') {
    return `${n} ${pluralRu(n, 'релиз', 'релиза', 'релизов')}`;
  }
  return n === 1 ? '1 release' : `${n} releases`;
}

function isFalseFlag(val) {
  const str = String(val == null ? '' : val).trim().toLowerCase();
  return str === '0' || str === 'false' || str === 'no';
}

function isTrueFlag(val) {
  const str = String(val == null ? '' : val).trim().toLowerCase();
  return str === '1' || str === 'true' || str === 'yes';
}

function parseColor(raw, themeKey, allowNone) {
  if (!raw) return null;
  const cleaned = String(raw).trim().toLowerCase();
  if (allowNone && (cleaned === 'none' || cleaned === 'transparent')) {
    return 'none';
  }
  const presets = ACCENT_PRESETS[themeKey] || ACCENT_PRESETS.dark;
  if (presets[cleaned]) {
    return presets[cleaned];
  }
  const hex = cleaned.startsWith('#') ? cleaned.slice(1) : cleaned;
  if (/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(hex)) {
    return `#${hex}`;
  }
  return null;
}

function parseRadius(raw) {
  if (raw == null || raw === '') return 8;
  const n = Number(raw);
  if (!Number.isFinite(n)) return 8;
  return Math.max(0, Math.min(24, Math.round(n)));
}

function parseWidth(raw, defaultWidth, minW, maxW) {
  if (raw == null || raw === '') return defaultWidth;
  const n = Number(raw);
  if (!Number.isFinite(n)) return defaultWidth;
  return Math.max(minW, Math.min(maxW, Math.round(n)));
}

function resolveTheme(query) {
  const rawTheme = String(query.theme || 'dark').toLowerCase();
  const themeKey = THEMES[rawTheme] ? rawTheme : 'dark';
  const theme = { ...THEMES[themeKey] };

  const customAccent = parseColor(query.accent || query.color, themeKey, false);
  if (customAccent) {
    theme.title = customAccent;
    theme.ringProgress = customAccent;
    theme.icon = customAccent;
  }

  const customTitle = parseColor(query.title_color, themeKey, false);
  if (customTitle) {
    theme.title = customTitle;
  }

  const customIcon = parseColor(query.icon || query.icon_color, themeKey, false);
  if (customIcon) {
    theme.icon = customIcon;
  }

  const customText = parseColor(query.text_color, themeKey, false);
  if (customText) {
    theme.text = customText;
  }

  const customValue = parseColor(query.value_color, themeKey, false);
  if (customValue) {
    theme.textStrong = customValue;
  }

  const customMuted = parseColor(query.muted_color, themeKey, false);
  if (customMuted) {
    theme.muted = customMuted;
  }

  const customRing = parseColor(query.ring_color, themeKey, false);
  if (customRing) {
    theme.ringProgress = customRing;
  }

  const customRingTrack = parseColor(query.ring_track, themeKey, false);
  if (customRingTrack) {
    theme.ringTrack = customRingTrack;
  }

  const customBg = parseColor(query.bg, themeKey, true);
  if (customBg) {
    theme.bg = customBg;
  }

  const customBorder = parseColor(query.border, themeKey, true);
  if (customBorder) {
    theme.border = customBorder;
  }

  if (isTrueFlag(query.hide_border) || isFalseFlag(query.border)) {
    theme.border = 'none';
  }

  return theme;
}

function parseFields(rawFields, isRepoMode) {
  const defaultFields = isRepoMode
    ? ['downloads', 'releases', 'latest', 'popular']
    : ['downloads', 'releases', 'top_repo', 'latest', 'popular'];

  if (rawFields === undefined) {
    return defaultFields;
  }

  const str = String(rawFields).trim().toLowerCase();
  if (!str || str === 'none') {
    return [];
  }

  const seen = new Set();
  const result = [];
  const parts = str.split(',');

  for (const part of parts) {
    const key = part.trim();
    if (!VALID_FIELDS.includes(key)) continue;
    if (isRepoMode && key === 'top_repo') continue;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }

  return result;
}

function formatRepoTagCount(repoName, tag, count, maxLen, numFormat, langKey) {
  const suffix = ` (${formatStatNumber(count, numFormat, langKey)})`;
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

function formatRepoCount(repoName, count, maxLen, numFormat, langKey) {
  const suffix = ` (${formatStatNumber(count, numFormat, langKey)})`;
  const budget = Math.max(4, maxLen - suffix.length);
  return `${truncate(repoName, budget)}${suffix}`;
}

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ReleasesStats-SVG-Card/1.0'
  };
  const rawToken = String(process.env.GITHUB_TOKEN || '').trim().replace(/^["']|["']$/g, '').trim();
  if (rawToken) {
    headers.Authorization = `Bearer ${rawToken}`;
  }
  return headers;
}

function firstQueryValue(val) {
  if (Array.isArray(val)) return String(val[0] == null ? '' : val[0]);
  return String(val == null ? '' : val);
}

function isValidGithubUser(user) {
  return GITHUB_USER_RE.test(user) && !user.startsWith('-') && !user.endsWith('-');
}

function isValidGithubRepo(repo) {
  return GITHUB_REPO_RE.test(repo) && repo !== '.' && repo !== '..';
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: getHeaders(),
    signal: AbortSignal.timeout(8000)
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

async function fetchRepoDetails(user, repo) {
  const cacheKey = `repo-details:${user.toLowerCase()}/${repo.toLowerCase()}`;
  return cachedDedupe(
    cacheKey,
    CACHE_TTL_MS,
    () => fetchJson(`${API_BASE}/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}`),
    (res) => Boolean(res && res.ok && res.data)
  );
}

async function fetchRepoReleases(user, repo, maxPages = 5) {
  const cacheKey = `repo-releases:${user.toLowerCase()}/${repo.toLowerCase()}:${maxPages}`;
  return cachedDedupe(
    cacheKey,
    CACHE_TTL_MS,
    async () => {
      const releases = [];
      let page = 1;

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
    },
    (res) => Boolean(res && !res.error)
  );
}

async function fetchAllUserReleases(user) {
  const cacheKey = `all-releases:${user.toLowerCase()}`;
  return cachedDedupe(
    cacheKey,
    CACHE_TTL_MS,
    async () => {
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
          batch.map((r) => fetchRepoReleases(user, r.name, 3))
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
    },
    (res) => Boolean(res && !res.error)
  );
}

function guessMimeFromUrl(url, contentType) {
  const ct = String(contentType || '').toLowerCase().split(';')[0].trim();
  if (ct.startsWith('image/')) return ct;
  const cleanUrl = String(url || '').toLowerCase().split('?')[0];
  if (cleanUrl.endsWith('.svg')) return 'image/svg+xml';
  if (cleanUrl.endsWith('.png')) return 'image/png';
  if (cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg')) return 'image/jpeg';
  if (cleanUrl.endsWith('.webp')) return 'image/webp';
  if (cleanUrl.endsWith('.gif')) return 'image/gif';
  if (cleanUrl.endsWith('.ico')) return 'image/x-icon';
  return '';
}

function isPrivateOrReservedIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIp(rawIp) {
  const ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  const ver = net.isIP(ip);
  if (ver === 4) {
    return isPrivateOrReservedIpv4(ip);
  }
  if (ver === 6) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice(7);
      if (net.isIP(mapped) === 4) {
        return isPrivateOrReservedIpv4(mapped);
      }
      const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped);
      if (hexMatch) {
        const hi = parseInt(hexMatch[1], 16);
        const lo = parseInt(hexMatch[2], 16);
        const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
        return isPrivateOrReservedIpv4(ipv4);
      }
      return true;
    }
    if (/^f[cd][0-9a-f]{0,2}:/.test(ip)) return true;
    if (/^fe[89ab][0-9a-f]?:/.test(ip)) return true;
    if (/^ff[0-9a-f]{0,2}:/.test(ip)) return true;
    if (/^0+:0+:0+:0+:0+:0+:0+:[01]$/.test(ip)) return true;
    return false;
  }
  return true;
}

function parseSafeHttpsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
      return null;
    }
    if (net.isIP(host) !== 0 && isPrivateOrReservedIp(host)) {
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

async function readResponseBytesWithLimit(res, maxBytes) {
  const lenHeader = Number(res.headers.get('content-length') || 0);
  if (Number.isFinite(lenHeader) && lenHeader > maxBytes) {
    return null;
  }
  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength) {
          total += value.byteLength;
          if (total > maxBytes) {
            await reader.cancel().catch(() => {});
            return null;
          }
          chunks.push(Buffer.from(value));
        }
      }
    } catch (e) {
      await reader.cancel().catch(() => {});
      return null;
    }
    return total > 0 ? Buffer.concat(chunks, total) : null;
  }
  const arr = await res.arrayBuffer();
  if (!arr || arr.byteLength === 0 || arr.byteLength > maxBytes) {
    return null;
  }
  return Buffer.from(arr);
}

async function fetchImageDataUri(url, timeoutMs = 2000) {
  const parsed = parseSafeHttpsUrl(url);
  if (!parsed) return null;
  try {
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (net.isIP(host) === 0) {
      const records = await dns.promises.lookup(host, { all: true });
      if (!Array.isArray(records) || records.length === 0) return null;
      if (records.some((rec) => isPrivateOrReservedIp(rec.address))) return null;
    }
    const res = await fetch(parsed.href, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': 'ReleasesStats-SVG-Card/1.0' }
    });
    if (!res.ok) return null;
    const mime = guessMimeFromUrl(url, res.headers.get('content-type'));
    if (!mime) return null;
    const buf = await readResponseBytesWithLimit(res, MAX_ICON_BYTES);
    if (!buf) return null;
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch (e) {
    return null;
  }
}

function buildRawRepoFileUrl(user, repo, branch, filePath) {
  const cleanPath = String(filePath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const segments = cleanPath.split('/').filter(Boolean);
  if (segments.length === 0 || segments.some((seg) => seg === '.' || seg === '..')) {
    return null;
  }
  const encodedPath = segments.map((seg) => encodeURIComponent(seg)).join('/');
  const ref = encodeURIComponent(branch || 'HEAD');
  return `https://raw.githubusercontent.com/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/${ref}/${encodedPath}`;
}

async function resolveRepoIconUncached({ user, repo, defaultBranch, repoIconMode, iconPath, iconUrl }) {
  if (iconUrl && String(iconUrl).trim()) {
    return fetchImageDataUri(String(iconUrl).trim(), 2200);
  }

  if (iconPath && String(iconPath).trim()) {
    const rawUrl = buildRawRepoFileUrl(user, repo, defaultBranch || 'HEAD', String(iconPath).trim());
    if (!rawUrl) return null;
    return fetchImageDataUri(rawUrl, 2200);
  }

  if (repoIconMode === 'auto' || repoIconMode === '1' || repoIconMode === 'true') {
    const branch = defaultBranch || 'HEAD';
    const probes = ICON_CANDIDATES.map((candidate) => {
      const rawUrl = buildRawRepoFileUrl(user, repo, branch, candidate);
      return rawUrl ? fetchImageDataUri(rawUrl, 1400) : Promise.resolve(null);
    });
    const results = await Promise.all(probes);
    for (const uri of results) {
      if (uri) return uri;
    }

    // Fallback: inspect repository file tree once to locate nested icon/logo assets
    const treeRes = await fetchJson(
      `${API_BASE}/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`
    );
    if (treeRes.ok && treeRes.data && Array.isArray(treeRes.data.tree)) {
      const match = treeRes.data.tree.find((item) =>
        item.type === 'blob' &&
        /(^|\/)(icon|appicon|logo|favicon|app)[^/]*\.(png|svg|ico|webp)$/i.test(item.path)
      );
      if (match) {
        const matchUrl = buildRawRepoFileUrl(user, repo, branch, match.path);
        if (matchUrl) {
          return fetchImageDataUri(matchUrl, 1800);
        }
      }
    }
  }

  return null;
}

async function resolveRepoIcon(opts) {
  const key = `icon:${String(opts.user || '').toLowerCase()}/${String(opts.repo || '').toLowerCase()}:${opts.defaultBranch || 'HEAD'}:${opts.repoIconMode || ''}:${opts.iconPath || ''}:${opts.iconUrl || ''}`;
  return cachedDedupe(key, CACHE_TTL_MS, () => resolveRepoIconUncached(opts), () => true);
}

function computeStats(entries) {
  let totalDownloads = 0;
  let latestRelease = null;
  let latestTimestamp = -1;
  let topRelease = null;
  let topDownloads = -1;
  const repoMap = new Map();

  for (const entry of entries) {
    const repoName = entry.repo;
    const rel = entry.release;
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    let relDownloads = 0;

    for (const asset of assets) {
      relDownloads += Number(asset.download_count || 0);
    }

    totalDownloads += relDownloads;

    const existing = repoMap.get(repoName) || {
      name: repoName,
      downloads: 0,
      releasesCount: 0,
      latestTag: rel.tag_name || rel.name || '—',
      latestTs: -1
    };
    existing.downloads += relDownloads;
    existing.releasesCount += 1;

    const ts = Date.parse(rel.published_at || rel.created_at || '') || 0;
    if (ts > existing.latestTs) {
      existing.latestTs = ts;
      existing.latestTag = rel.tag_name || rel.name || '—';
    }
    repoMap.set(repoName, existing);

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

  const rankedRepos = Array.from(repoMap.values()).sort((a, b) => {
    if (b.downloads !== a.downloads) return b.downloads - a.downloads;
    return b.latestTs - a.latestTs;
  });

  const topRepo = rankedRepos[0] || { name: '—', downloads: 0, releasesCount: 0 };
  const totalReleases = entries.length;

  const latestPct = totalDownloads > 0 && latestRelease
    ? Math.min(100, Math.max(0, Math.round((latestRelease.downloads / totalDownloads) * 100)))
    : 0;
  const popularPct = totalDownloads > 0 && topRelease
    ? Math.min(100, Math.max(0, Math.round((topRelease.downloads / totalDownloads) * 100)))
    : 0;
  const topRepoPct = totalDownloads > 0 && topRepo.downloads > 0
    ? Math.min(100, Math.max(0, Math.round((topRepo.downloads / totalDownloads) * 100)))
    : 0;

  return {
    totalDownloads,
    totalReleases,
    reposCount: repoMap.size,
    rankedRepos,
    topRepo,
    topRepoPct,
    latestRelease: latestRelease || { repo: '—', tag: '—', downloads: 0 },
    topRelease: topRelease || { repo: '—', tag: '—', downloads: 0 },
    latestPct,
    popularPct
  };
}

const ICONS = {
  download: 'M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z M7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z',
  tag: 'M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z',
  repo: 'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z',
  fork: 'M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z',
  clock: 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z',
  star: 'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z',
  arrowUpRight: 'M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z'
};

function resolvePick({ user, repo, pick, stats, labels, langKey, numFormat, customKicker }) {
  const safeUser = encodeURIComponent(user);
  const overrideKicker = customKicker ? String(customKicker).trim().slice(0, 26) : '';

  if (repo) {
    return {
      kicker: overrideKicker || labels.miniRepo,
      icon: ICONS.repo,
      repoName: repo,
      rightTop: formatDownloadsLabel(stats.totalDownloads, langKey, numFormat),
      rightBottom: formatReleasesLabel(stats.totalReleases, langKey),
      url: `${WEB_BASE}/${safeUser}/${encodeURIComponent(repo)}/releases`,
      empty: false
    };
  }

  if (pick === 'latest') {
    if (stats.totalReleases === 0) {
      return {
        kicker: overrideKicker || labels.miniLatest,
        icon: ICONS.clock,
        repoName: '—',
        rightTop: '0',
        rightBottom: '—',
        url: `${WEB_BASE}/${safeUser}?tab=repositories`,
        empty: true
      };
    }
    const r = stats.latestRelease;
    return {
      kicker: overrideKicker || labels.miniLatest,
      icon: ICONS.clock,
      repoName: r.repo,
      rightTop: `${truncate(r.tag, 12)}`,
      rightBottom: formatDownloadsLabel(r.downloads, langKey, numFormat),
      url: `${WEB_BASE}/${safeUser}/${encodeURIComponent(r.repo)}/releases/tag/${encodeURIComponent(r.tag)}`,
      empty: false
    };
  }

  if (pick === 'popular') {
    if (stats.totalReleases === 0) {
      return {
        kicker: overrideKicker || labels.miniPopular,
        icon: ICONS.star,
        repoName: '—',
        rightTop: '0',
        rightBottom: '—',
        url: `${WEB_BASE}/${safeUser}?tab=repositories`,
        empty: true
      };
    }
    const r = stats.topRelease;
    return {
      kicker: overrideKicker || labels.miniPopular,
      icon: ICONS.star,
      repoName: r.repo,
      rightTop: `${truncate(r.tag, 12)}`,
      rightBottom: formatDownloadsLabel(r.downloads, langKey, numFormat),
      url: `${WEB_BASE}/${safeUser}/${encodeURIComponent(r.repo)}/releases/tag/${encodeURIComponent(r.tag)}`,
      empty: false
    };
  }

  const rankMatch = /^top(\d+)$/.exec(pick || 'top1');
  const rank = rankMatch ? Math.max(1, parseInt(rankMatch[1], 10)) : 1;
  const item = stats.rankedRepos[rank - 1];

  if (!item) {
    return {
      kicker: overrideKicker || labels.miniTopRank.replace('{rank}', String(rank)),
      icon: ICONS.repo,
      repoName: labels.miniEmpty.replace('{rank}', String(rank)),
      rightTop: '—',
      rightBottom: '—',
      url: `${WEB_BASE}/${safeUser}?tab=repositories`,
      empty: true
    };
  }

  return {
    kicker: overrideKicker || labels.miniTopRank.replace('{rank}', String(rank)),
    icon: ICONS.repo,
    repoName: item.name,
    rightTop: formatDownloadsLabel(item.downloads, langKey, numFormat),
    rightBottom: formatReleasesLabel(item.releasesCount, langKey),
    url: `${WEB_BASE}/${safeUser}/${encodeURIComponent(item.name)}/releases`,
    empty: false
  };
}

function renderMiniCardSvg({ data, theme, radius, showIcons, showArrow, width, customIconUri }) {
  const cardW = width || 315;
  const titleColor = data.empty ? theme.muted : theme.title;
  const strokeAttr = theme.border === 'none' ? 'stroke="none"' : `stroke="${theme.border}"`;
  const hasCustomIcon = Boolean(showIcons && customIconUri);
  const kickerX = showIcons ? (hasCustomIcon ? 42 : 34) : 16;
  const titleX = hasCustomIcon ? 42 : 16;
  const rightX = showArrow ? cardW - 36 : cardW - 16;
  const titleMaxLen = Math.max(14, Math.floor((cardW - (hasCustomIcon ? 150 : 124)) / 8));

  const iconMarkup = !showIcons
    ? ''
    : hasCustomIcon
      ? `<defs><clipPath id="miniIconClip"><rect x="16" y="13" width="20" height="20" rx="4" /></clipPath></defs>
         <image x="16" y="13" width="20" height="20" href="${escapeXml(customIconUri)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#miniIconClip)" />`
      : `<svg x="16" y="13" width="13" height="13" viewBox="0 0 16 16" fill="${theme.icon}"><path d="${data.icon}" /></svg>`;

  return `<svg width="${cardW}" height="61" viewBox="0 0 ${cardW} 61" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(data.repoName)}">
  <style>
    .mini-kicker {
      font: 700 10px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      letter-spacing: 0.04em;
      fill: ${theme.muted};
    }
    .mini-title {
      font: 700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${titleColor};
    }
    .mini-stat {
      font: 700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
    .mini-sub {
      font: 500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
      font-variant-numeric: tabular-nums;
    }
  </style>
  <rect x="0.5" y="0.5" width="${cardW - 1}" height="60" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  ${iconMarkup}
  <text x="${kickerX}" y="23" class="mini-kicker">${escapeXml(data.kicker)}</text>
  <text x="${titleX}" y="45" class="mini-title">${escapeXml(truncate(data.repoName, titleMaxLen))}</text>
  <text x="${rightX}" y="23" text-anchor="end" class="mini-stat">${escapeXml(data.rightTop)}</text>
  <text x="${rightX}" y="44" text-anchor="end" class="mini-sub">${escapeXml(data.rightBottom)}</text>
  ${showArrow ? `<svg x="${cardW - 27}" y="13" width="12" height="12" viewBox="0 0 16 16" fill="${theme.muted}">
    <path d="${ICONS.arrowUpRight}" />
  </svg>` : ''}
</svg>`;
}

function renderPinCardSvg({
  repoName,
  description,
  language,
  stars,
  forks,
  isFork,
  downloads,
  latestTag,
  customTitle,
  customBadge,
  customIconUri,
  theme,
  labels,
  langKey,
  radius,
  width,
  showIcons,
  showDesc,
  showLang,
  showStars,
  showForks,
  showDownloads,
  showBadge,
  numFormat
}) {
  const cardW = width || 405;
  const cardH = showDesc ? 126 : 90;
  const strokeAttr = theme.border === 'none' ? 'stroke="none"' : `stroke="${theme.border}"`;
  const displayName = customTitle || repoName;

  const badgeText = customBadge
    ? truncate(customBadge, 14)
    : latestTag
      ? truncate(latestTag, 14)
      : isFork
        ? labels.pinFork
        : labels.pinPublic;

  const badgeWidth = showBadge ? Math.max(46, badgeText.length * 6.8 + 16) : 0;
  const badgeX = cardW - 18 - badgeWidth;
  const titleX = showIcons ? (customIconUri ? 44 : 40) : 18;
  const maxTitleChars = Math.max(14, Math.floor(((showBadge ? badgeX - 10 : cardW - 18) - titleX) / 7.8));

  const iconMarkup = !showIcons
    ? ''
    : customIconUri
      ? `<defs><clipPath id="pinIconClip"><rect x="18" y="15" width="19" height="19" rx="4" /></clipPath></defs>
         <image x="18" y="15" width="19" height="19" href="${escapeXml(customIconUri)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#pinIconClip)" />`
      : `<svg x="18" y="16" width="16" height="16" viewBox="0 0 16 16" fill="${theme.icon}">
           <path d="${isFork ? ICONS.fork : ICONS.repo}" />
         </svg>`;

  const badgeMarkup = showBadge
    ? `<rect x="${badgeX}" y="15" width="${badgeWidth}" height="20" rx="10" fill="none" stroke="${theme.border === 'none' ? theme.muted : theme.border}" />
       <text x="${badgeX + badgeWidth / 2}" y="28.5" text-anchor="middle" class="pin-badge">${escapeXml(badgeText)}</text>`
    : '';

  const descMaxChars = Math.max(32, Math.floor((cardW - 36) / 6.7));
  const descLines = showDesc
    ? wrapTextLines(description || labels.pinNoDesc, descMaxChars, 2)
    : [];
  const isMutedDesc = !description;
  const descMarkup = descLines
    .map((line, i) => `<text x="18" y="${52 + i * 18}" class="${isMutedDesc ? 'pin-desc-muted' : 'pin-desc'}">${escapeXml(line)}</text>`)
    .join('');

  const footerY = showDesc ? 105 : 69;
  let cursorX = 18;
  const footerParts = [];

  if (showLang && language) {
    const langColor = LANGUAGE_COLORS[language] || theme.icon;
    footerParts.push(
      `<circle cx="${cursorX + 5}" cy="${footerY - 4}" r="5" fill="${langColor}" />`,
      `<text x="${cursorX + 15}" y="${footerY}" class="pin-meta">${escapeXml(truncate(language, 16))}</text>`
    );
    cursorX += 15 + Math.min(16, language.length) * 6.8 + 14;
  }

  if (showStars) {
    const starsStr = formatStatNumber(stars, numFormat, langKey);
    footerParts.push(
      `<svg x="${cursorX}" y="${footerY - 11.5}" width="13" height="13" viewBox="0 0 16 16" fill="${theme.muted}"><path d="${ICONS.star}" /></svg>`,
      `<text x="${cursorX + 17}" y="${footerY}" class="pin-meta">${escapeXml(starsStr)}</text>`
    );
    cursorX += 17 + starsStr.length * 6.8 + 14;
  }

  if (showForks && forks > 0) {
    const forksStr = formatStatNumber(forks, numFormat, langKey);
    footerParts.push(
      `<svg x="${cursorX}" y="${footerY - 11.5}" width="13" height="13" viewBox="0 0 16 16" fill="${theme.muted}"><path d="${ICONS.fork}" /></svg>`,
      `<text x="${cursorX + 17}" y="${footerY}" class="pin-meta">${escapeXml(forksStr)}</text>`
    );
  }

  if (showDownloads) {
    const dlStr = formatStatNumber(downloads, numFormat, langKey);
    const dlText = `${dlStr} ${labels.pinDownloadsWord}`;
    const textWidth = dlText.length * 6.3;
    const dlIconX = cardW - 18 - textWidth - 16;
    footerParts.push(
      `<svg x="${dlIconX}" y="${footerY - 11}" width="13" height="13" viewBox="0 0 16 16" fill="${theme.icon}"><path d="${ICONS.download}" /></svg>`,
      `<text x="${cardW - 18}" y="${footerY}" text-anchor="end" class="pin-dl">${escapeXml(dlText)}</text>`
    );
  }

  return `<svg width="${cardW}" height="${cardH}" viewBox="0 0 ${cardW} ${cardH}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(displayName)}">
  <style>
    .pin-title {
      font: 700 14.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.title};
    }
    .pin-badge {
      font: 600 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
    }
    .pin-desc {
      font: 400 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
    .pin-desc-muted {
      font: 400 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
    }
    .pin-meta {
      font: 500 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.muted};
      font-variant-numeric: tabular-nums;
    }
    .pin-dl {
      font: 700 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.textStrong};
      font-variant-numeric: tabular-nums;
    }
  </style>
  <rect x="0.5" y="0.5" width="${cardW - 1}" height="${cardH - 1}" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  ${iconMarkup}
  <text x="${titleX}" y="29" class="pin-title">${escapeXml(truncate(displayName, maxTitleChars))}</text>
  ${badgeMarkup}
  ${descMarkup}
  ${footerParts.join('\n  ')}
</svg>`;
}

function resolveRingConfig({ ringParam, isRepoMode, stats, labels }) {
  if (ringParam === 'none' || ringParam === '0' || ringParam === 'off') {
    return { show: false };
  }

  let effective = ringParam;
  if (!effective || effective === 'auto') {
    effective = isRepoMode ? 'latest' : 'top_repo';
  }
  if (isRepoMode && effective === 'top_repo') {
    effective = 'latest';
  }

  if (effective === 'popular') {
    const caption2 = stats.totalReleases > 0
      ? (isRepoMode ? truncate(stats.topRelease.tag, 14) : truncate(`${stats.topRelease.repo} · ${stats.topRelease.tag}`, 16))
      : '—';
    return {
      show: true,
      pct: stats.popularPct,
      caption1: labels.ringPopularShare,
      caption2
    };
  }

  if (effective === 'latest') {
    const caption2 = stats.totalReleases > 0
      ? (isRepoMode ? truncate(stats.latestRelease.tag, 14) : truncate(`${stats.latestRelease.repo} · ${stats.latestRelease.tag}`, 16))
      : '—';
    return {
      show: true,
      pct: stats.latestPct,
      caption1: labels.ringLatestShare,
      caption2
    };
  }

  return {
    show: true,
    pct: stats.topRepoPct,
    caption1: labels.ringTopRepo,
    caption2: stats.totalReleases > 0 ? truncate(stats.topRepo.name, 14) : '—'
  };
}

function renderCardSvg({ title, isRepoMode, stats, theme, labels, langKey, fields, ringParam, radius, showIcons, animate, numFormat }) {
  const ring = resolveRingConfig({ ringParam, isRepoMode, stats, labels });
  const radiusRing = 36;
  const cx = 424;
  const cy = 87;
  const circumference = 2 * Math.PI * radiusRing;
  const dashOffset = ring.show ? circumference * (1 - ring.pct / 100) : 0;

  const valueX = ring.show ? 332 : 447;
  const labelX = showIcons ? 23 : 0;
  const maxRepoLen = ring.show ? 24 : 38;
  const maxRepoTagLen = ring.show ? 25 : 40;
  const maxTagLen = ring.show ? 14 : 26;

  const fieldDefinitions = {
    downloads: () => ({
      label: labels.totalDownloads,
      value: formatStatNumber(stats.totalDownloads, numFormat, langKey),
      icon: ICONS.download
    }),
    releases: () => ({
      label: labels.totalReleases,
      value: isRepoMode
        ? formatStatNumber(stats.totalReleases, numFormat, langKey)
        : `${formatStatNumber(stats.totalReleases, numFormat, langKey)} (${stats.reposCount} ${labels.reposWord})`,
      icon: ICONS.tag
    }),
    top_repo: () => ({
      label: labels.topRepo,
      value: stats.totalReleases > 0
        ? formatRepoCount(stats.topRepo.name, stats.topRepo.downloads, maxRepoLen, numFormat, langKey)
        : '—',
      icon: ICONS.repo
    }),
    latest: () => ({
      label: labels.latestRelease,
      value: stats.totalReleases > 0
        ? (isRepoMode
          ? `${truncate(stats.latestRelease.tag, maxTagLen)} (${formatStatNumber(stats.latestRelease.downloads, numFormat, langKey)})`
          : formatRepoTagCount(stats.latestRelease.repo, stats.latestRelease.tag, stats.latestRelease.downloads, maxRepoTagLen, numFormat, langKey))
        : '—',
      icon: ICONS.clock
    }),
    popular: () => ({
      label: labels.mostPopular,
      value: stats.totalReleases > 0
        ? (isRepoMode
          ? `${truncate(stats.topRelease.tag, maxTagLen)} (${formatStatNumber(stats.topRelease.downloads, numFormat, langKey)})`
          : formatRepoTagCount(stats.topRelease.repo, stats.topRelease.tag, stats.topRelease.downloads, maxRepoTagLen, numFormat, langKey))
        : '—',
      icon: ICONS.star
    })
  };

  const activeFields = fields.filter((key) => Boolean(fieldDefinitions[key])).slice(0, 5);
  const yPositions = Y_LAYOUTS[activeFields.length] || Y_LAYOUTS[5];

  const rowsMarkup = activeFields
    .map((key, idx) => {
      const row = fieldDefinitions[key]();
      const y = yPositions[idx];
      return `
    <g transform="translate(24, ${y})">
      ${showIcons ? `<svg x="0" y="-12" width="15" height="15" viewBox="0 0 16 16" fill="${theme.icon}">
        <path d="${row.icon}" />
      </svg>` : ''}
      <text x="${labelX}" y="0" class="label">${escapeXml(row.label)}:</text>
      <text x="${valueX}" y="0" text-anchor="end" class="value">${escapeXml(row.value)}</text>
    </g>`;
    })
    .join('');

  const strokeAttr = theme.border === 'none' ? 'stroke="none"' : `stroke="${theme.border}"`;
  const ringMarkup = ring.show ? `
  <g>
    <circle cx="${cx}" cy="${cy}" r="${radiusRing}" stroke="${theme.ringTrack}" stroke-width="6.5" fill="none" />
    <circle
      cx="${cx}"
      cy="${cy}"
      r="${radiusRing}"
      stroke="${theme.ringProgress}"
      stroke-width="6.5"
      stroke-linecap="round"
      fill="none"
      transform="rotate(-90 ${cx} ${cy})"
      class="ring-arc"
    />
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="ring-pct">${ring.pct}%</text>
    <text x="${cx}" y="149" text-anchor="middle" class="ring-caption">${escapeXml(ring.caption1)}</text>
    <text x="${cx}" y="165" text-anchor="middle" class="ring-sub">${escapeXml(ring.caption2)}</text>
  </g>` : '';

  const ringStyles = ring.show ? `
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
      stroke-dashoffset: ${dashOffset.toFixed(2)};${animate ? `
      animation: ringAnim 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;` : ''}
    }${animate ? `
    @keyframes ringAnim {
      from { stroke-dashoffset: ${circumference.toFixed(2)}; }
      to { stroke-dashoffset: ${dashOffset.toFixed(2)}; }
    }
    @media (prefers-reduced-motion: reduce) {
      .ring-arc { animation: none; }
    }` : ''}` : '';

  return `<svg width="495" height="196" viewBox="0 0 495 196" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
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
    }${ringStyles}
  </style>
  <rect x="0.5" y="0.5" width="494" height="195" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  <text x="24" y="34" class="title">${escapeXml(truncate(title, 44))}</text>
  ${rowsMarkup}
  ${ringMarkup}
</svg>`;
}

function renderErrorSvg({ title, message, theme, radius, view = 'card', width }) {
  const safeMsg = String(message || '');
  const strokeAttr = theme.border === 'none' ? 'stroke="none"' : `stroke="${theme.border}"`;

  if (view === 'mini') {
    const cardW = parseWidth(width, 315, 250, 500);
    const maxChars = Math.max(24, Math.floor((cardW - 28) / 6.3));
    return `<svg width="${cardW}" height="61" viewBox="0 0 ${cardW} 61" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <style>
    .err-title {
      font: 700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.error};
    }
    .err-msg {
      font: 500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
  </style>
  <rect x="0.5" y="0.5" width="${cardW - 1}" height="60" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  <svg x="14" y="12" width="14" height="14" viewBox="0 0 16 16" fill="${theme.error}">
    <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
  </svg>
  <text x="34" y="23" class="err-title">${escapeXml(truncate(title, maxChars))}</text>
  <text x="14" y="44" class="err-msg">${escapeXml(truncate(safeMsg, maxChars))}</text>
</svg>`;
  }

  if (view === 'pin') {
    const cardW = parseWidth(width, 411, 280, 600);
    const maxChars = Math.max(28, Math.floor((cardW - 36) / 6.8));
    const line1 = safeMsg.slice(0, maxChars);
    const line2 = safeMsg.slice(maxChars, maxChars * 2);
    return `<svg width="${cardW}" height="126" viewBox="0 0 ${cardW} 126" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <style>
    .err-title {
      font: 700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.error};
    }
    .err-msg {
      font: 500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      fill: ${theme.text};
    }
  </style>
  <rect x="0.5" y="0.5" width="${cardW - 1}" height="125" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  <svg x="18" y="20" width="16" height="16" viewBox="0 0 16 16" fill="${theme.error}">
    <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
  </svg>
  <text x="41" y="33" class="err-title">${escapeXml(truncate(title, maxChars))}</text>
  <text x="18" y="66" class="err-msg">${escapeXml(line1)}</text>
  ${line2 ? `<text x="18" y="86" class="err-msg">${escapeXml(truncate(line2, maxChars))}</text>` : ''}
</svg>`;
  }

  const line1 = safeMsg.slice(0, 56);
  const line2 = safeMsg.slice(56, 112);

  return `<svg width="495" height="196" viewBox="0 0 495 196" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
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
  <rect x="0.5" y="0.5" width="494" height="195" rx="${radius}" fill="${theme.bg}" ${strokeAttr} />
  <svg x="25" y="34" width="20" height="20" viewBox="0 0 16 16" fill="${theme.error}">
    <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
  </svg>
  <text x="53" y="50" class="err-title">${escapeXml(title)}</text>
  <text x="25" y="92" class="err-msg">${escapeXml(line1)}</text>
  ${line2 ? `<text x="25" y="114" class="err-msg">${escapeXml(truncate(line2, 56))}</text>` : ''}
</svg>`;
}

function sendSvg(res, svg, cacheControl) {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; img-src data:; style-src 'unsafe-inline'");
  return res.status(200).send(svg);
}

function sendError(res, theme, labels, message, radius, view = 'card', width) {
  const svg = renderErrorSvg({
    title: labels.errorTitle,
    message,
    theme,
    radius,
    view,
    width
  });
  return sendSvg(res, svg, 'no-cache, no-store, must-revalidate');
}

async function handlePinView({ req, res, query, user, repo, pick, theme, labels, langKey, radius, showIcons, numFormat, isRedirect }) {
  let targetRepo = repo;
  const pinWidth = parseWidth(query.w || query.width, 411, 280, 600);

  if (!targetRepo) {
    if (query.pick) {
      const allRes = await fetchAllUserReleases(user);
      if (allRes.error) {
        if (isRedirect) return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}`);
        const { status, data } = allRes.error;
        if (status === 404) return sendError(res, theme, labels, labels.notFoundUser.replace('{user}', user), radius, 'pin', pinWidth);
        if (status === 403 || status === 429) return sendError(res, theme, labels, labels.rateLimit, radius, 'pin', pinWidth);
        return sendError(res, theme, labels, labels.apiError.replace('{status}', String(status)).replace('{message}', data?.message || 'Unknown error'), radius, 'pin', pinWidth);
      }
      const stats = computeStats(allRes.releases);
      const picked = resolvePick({ user, repo: '', pick, stats, labels, langKey, numFormat });
      if (picked.empty) {
        if (isRedirect) return res.redirect(302, picked.url);
        return sendError(res, theme, labels, picked.repoName, radius, 'pin', pinWidth);
      }
      targetRepo = picked.repoName;
    } else {
      if (isRedirect) return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}?tab=repositories`);
      return sendError(res, theme, labels, labels.missingRepoForPin, radius, 'pin', pinWidth);
    }
  }

  if (isRedirect) {
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}/${encodeURIComponent(targetRepo)}`);
  }

  const showDownloads = !isFalseFlag(query.show_downloads);
  const [repoRes, relRes] = await Promise.all([
    fetchRepoDetails(user, targetRepo),
    showDownloads ? fetchRepoReleases(user, targetRepo, 3) : Promise.resolve({ error: null, releases: [] })
  ]);

  if (!repoRes.ok || !repoRes.data) {
    const status = repoRes.status;
    if (status === 404) {
      return sendError(res, theme, labels, labels.notFoundRepo.replace('{user}', user).replace('{repo}', targetRepo), radius, 'pin', pinWidth);
    }
    if (status === 403 || status === 429) {
      return sendError(res, theme, labels, labels.rateLimit, radius, 'pin', pinWidth);
    }
    const apiMsg = repoRes.data && repoRes.data.message ? repoRes.data.message : 'Unknown error';
    return sendError(res, theme, labels, labels.apiError.replace('{status}', String(status)).replace('{message}', apiMsg), radius, 'pin', pinWidth);
  }

  const repoData = repoRes.data;
  const relStats = computeStats(relRes.releases || []);

  const customIconUri = showIcons
    ? await resolveRepoIcon({
      user,
      repo: targetRepo,
      defaultBranch: repoData.default_branch,
      repoIconMode: String(query.repo_icon || '').toLowerCase(),
      iconPath: query.icon_path,
      iconUrl: query.icon_url
    })
    : null;

  const svg = renderPinCardSvg({
    repoName: repoData.name || targetRepo,
    description: query.desc !== undefined ? String(query.desc).trim() : (repoData.description || ''),
    language: repoData.language || '',
    stars: Number(repoData.stargazers_count || 0),
    forks: Number(repoData.forks_count || 0),
    isFork: Boolean(repoData.fork),
    downloads: relStats.totalDownloads,
    latestTag: relStats.totalReleases > 0 ? relStats.latestRelease.tag : '',
    customTitle: query.title ? String(query.title).trim() : '',
    customBadge: query.badge ? String(query.badge).trim() : '',
    customIconUri,
    theme,
    labels,
    langKey,
    radius,
    width: pinWidth,
    showIcons,
    showDesc: !isFalseFlag(query.show_desc),
    showLang: !isFalseFlag(query.show_lang),
    showStars: !isFalseFlag(query.show_stars),
    showForks: !isFalseFlag(query.show_forks),
    showDownloads,
    showBadge: !isFalseFlag(query.show_badge),
    numFormat
  });

  return sendSvg(res, svg, SUCCESS_CACHE_CONTROL);
}

module.exports = async function handler(req, res) {
  const query = req.query || {};
  const user = firstQueryValue(query.user).trim();
  const repo = firstQueryValue(query.repo).trim();
  const rawView = firstQueryValue(query.view || 'card').toLowerCase();
  const view = rawView === 'mini' ? 'mini' : rawView === 'pin' ? 'pin' : 'card';
  const pick = firstQueryValue(query.pick || 'top1').toLowerCase();
  const isRedirect = isTrueFlag(query.go);
  const langKey = firstQueryValue(query.lang || 'en').toLowerCase() === 'ru' ? 'ru' : 'en';
  const numFormat = firstQueryValue(query.num_format || 'compact').toLowerCase() === 'full' ? 'full' : 'compact';
  const radius = parseRadius(query.radius);
  const showIcons = !(isFalseFlag(query.icons) || isTrueFlag(query.hide_icons));
  const showArrow = !(isFalseFlag(query.arrow) || isTrueFlag(query.hide_arrow));
  const animate = !isFalseFlag(query.animate);
  const ringParam = isTrueFlag(query.hide_ring) ? 'none' : firstQueryValue(query.ring || 'auto').toLowerCase();
  const customTitle = query.title ? firstQueryValue(query.title).trim() : '';
  const customKicker = query.kicker ? firstQueryValue(query.kicker).trim() : '';

  const theme = resolveTheme(query);
  const labels = I18N[langKey];
  const requestedWidth = query.w || query.width;

  if (!user) {
    if (isRedirect) return res.redirect(302, WEB_BASE);
    return sendError(res, theme, labels, labels.missingUser, radius, view, requestedWidth);
  }
  if (!isValidGithubUser(user)) {
    if (isRedirect) return res.redirect(302, WEB_BASE);
    return sendError(res, theme, labels, labels.invalidUser, radius, view, requestedWidth);
  }
  if (repo && !isValidGithubRepo(repo)) {
    if (isRedirect) return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}`);
    return sendError(res, theme, labels, labels.invalidRepo, radius, view, requestedWidth);
  }

  try {
    if (view === 'pin') {
      return await handlePinView({
        req,
        res,
        query,
        user,
        repo,
        pick,
        theme,
        labels,
        langKey,
        radius,
        showIcons,
        numFormat,
        isRedirect
      });
    }

    const isRepoMode = Boolean(repo);
    const result = isRepoMode
      ? await fetchRepoReleases(user, repo)
      : await fetchAllUserReleases(user);

    if (result.error) {
      if (isRedirect) {
        return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}`);
      }
      const { status, data } = result.error;
      if (status === 404) {
        const msg = isRepoMode
          ? labels.notFoundRepo.replace('{user}', user).replace('{repo}', repo)
          : labels.notFoundUser.replace('{user}', user);
        return sendError(res, theme, labels, msg, radius, view, requestedWidth);
      }
      if (status === 403 || status === 429) {
        return sendError(res, theme, labels, labels.rateLimit, radius, view, requestedWidth);
      }
      const apiMsg = data && data.message ? data.message : 'Unknown error';
      return sendError(
        res,
        theme,
        labels,
        labels.apiError.replace('{status}', String(status)).replace('{message}', apiMsg),
        radius,
        view,
        requestedWidth
      );
    }

    const stats = computeStats(result.releases);

    if (isRedirect) {
      const picked = resolvePick({ user, repo, pick, stats, labels, langKey, numFormat, customKicker });
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
      return res.redirect(302, picked.url);
    }

    if (view === 'mini') {
      const picked = resolvePick({ user, repo, pick, stats, labels, langKey, numFormat, customKicker });
      const miniWidth = parseWidth(requestedWidth, 315, 250, 500);
      let customIconUri = null;
      if (showIcons && !picked.empty && picked.repoName && picked.repoName !== '—') {
        const iconMode = String(query.repo_icon || '').toLowerCase();
        if (iconMode === 'auto' || iconMode === '1' || iconMode === 'true' || query.icon_path || query.icon_url) {
          customIconUri = await resolveRepoIcon({
            user,
            repo: picked.repoName,
            defaultBranch: 'HEAD',
            repoIconMode: iconMode,
            iconPath: query.icon_path,
            iconUrl: query.icon_url
          });
        }
      }
      const svg = renderMiniCardSvg({
        data: picked,
        theme,
        radius,
        showIcons,
        showArrow,
        width: miniWidth,
        customIconUri
      });
      return sendSvg(res, svg, SUCCESS_CACHE_CONTROL);
    }

    const defaultTitle = isRepoMode
      ? labels.titleRepo.replace('{name}', repo)
      : labels.titleUser.replace('{name}', user);
    const title = customTitle || defaultTitle;
    const fields = parseFields(query.fields, isRepoMode);

    const svg = renderCardSvg({
      title,
      isRepoMode,
      stats,
      theme,
      labels,
      langKey,
      fields,
      ringParam,
      radius,
      showIcons,
      animate,
      numFormat
    });

    return sendSvg(res, svg, SUCCESS_CACHE_CONTROL);
  } catch (err) {
    if (isRedirect) {
      return res.redirect(302, `${WEB_BASE}/${encodeURIComponent(user)}`);
    }
    return sendError(res, theme, labels, err && err.message ? err.message : 'Unexpected server error', radius, view, requestedWidth);
  }
};
