(function () {
  const $ = (id) => document.getElementById(id);

  // Rounded favicon from YT Music.png
  function setRoundedFavicon(src, radius = 35) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.beginPath();
      ctx.moveTo(radius, 0);
      ctx.lineTo(size - radius, 0);
      ctx.quadraticCurveTo(size, 0, size, radius);
      ctx.lineTo(size, size - radius);
      ctx.quadraticCurveTo(size, size, size - radius, size);
      ctx.lineTo(radius, size);
      ctx.quadraticCurveTo(0, size, 0, size - radius);
      ctx.lineTo(0, radius);
      ctx.quadraticCurveTo(0, 0, radius, 0);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 0, 0, size, size);

      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/png';
      link.href = canvas.toDataURL('image/png');
    };
    img.src = src;
  }

  setRoundedFavicon('./YT Music.png', 16);

  // Light / Dark theme toggle
  const THEME_KEY = 'youtube-audio-player:theme';
  const themeToggle = $('theme-toggle');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.checked = theme === 'light';
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  } catch (err) {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      const next = themeToggle.checked ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) {}
    });
  }

  // Warn if opened directly via file://
  if (location.protocol === 'file:') {
    const fileWarning = $('file-warning');
    if (fileWarning) fileWarning.style.display = 'block';
  }

  const STORAGE_KEY = 'youtube-audio-player:queue';
  let queue = [];
  try {
    queue = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (err) {
    queue = [];
  }

  let currentIndex = queue.length > 0 ? 0 : -1;
  let player = null;
  let isReady = false;
  let timer = null;

  function extractVideoId(input) {
    const str = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    try {
      const u = new URL(str);
      if (u.hostname.includes('youtu.be')) {
        return u.pathname.slice(1).split('/')[0];
      }
      if (u.searchParams.get('v')) {
        return u.searchParams.get('v');
      }
      const m = u.pathname.match(/\/(shorts|embed|live)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[2];
    } catch (err) {
      return null;
    }
    return null;
  }

  function fmt(sec) {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function setStatus(text, isError = false) {
    const el = $('status');
    el.textContent = text;
    el.className = isError ? 'status error' : 'status';
  }

  function saveQueue() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    } catch (err) {}
    renderQueue();
  }

  function updateNowPlaying(track) {
    if (!track) return;
    $('track-title').textContent = track.title;
    $('track-author').textContent = track.author;

    const img = $('cover-img');
    const ph = $('cover-placeholder');
    img.onload = () => {
      img.style.display = 'block';
      ph.style.display = 'none';
    };
    img.onerror = () => {
      img.style.display = 'none';
      ph.style.display = 'inline';
    };
    img.src = track.thumb;
  }

  function renderQueue() {
    $('q-count').textContent = String(queue.length);
    const list = $('queue-list');
    list.textContent = '';

    queue.forEach((t, i) => {
      const row = document.createElement('div');
      row.className = 'queue-item' + (i === currentIndex ? ' active' : '');

      const img = document.createElement('img');
      img.src = t.thumb;
      img.alt = `${t.title} thumbnail`;

      const info = document.createElement('div');
      info.className = 'info';

      const qTitle = document.createElement('div');
      qTitle.className = 'q-title';
      qTitle.textContent = t.title;

      const qAuthor = document.createElement('div');
      qAuthor.className = 'q-author';
      qAuthor.textContent = t.author;

      info.appendChild(qTitle);
      info.appendChild(qAuthor);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ghost';
      delBtn.textContent = 'X';
      delBtn.setAttribute('aria-label', `Remove ${t.title} from queue`);
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        queue.splice(i, 1);
        if (currentIndex >= queue.length) currentIndex = queue.length - 1;
        saveQueue();
      });

      row.appendChild(img);
      row.appendChild(info);
      row.appendChild(delBtn);

      row.addEventListener('click', () => playIndex(i));
      list.appendChild(row);
    });
  }

  async function fetchMeta(id) {
    const fallback = {
      id,
      title: `YouTube Track (${id})`,
      author: 'YouTube',
      thumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg`
    };
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`
      );
      if (!res.ok) return fallback;
      const data = await res.json();
      return {
        id,
        title: data.title || fallback.title,
        author: data.author_name || fallback.author,
        thumb: fallback.thumb
      };
    } catch (err) {
      return fallback;
    }
  }

  function playIndex(idx) {
    if (idx < 0 || idx >= queue.length) return;
    currentIndex = idx;
    const track = queue[idx];
    updateNowPlaying(track);
    renderQueue();
    setStatus('Loading...');
    if (isReady && player) {
      player.loadVideoById(track.id);
    }
  }

  function startProgressLoop() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!player || !isReady || typeof player.getDuration !== 'function') return;
      const dur = player.getDuration() || 0;
      const cur = player.getCurrentTime() || 0;
      if (dur > 0) {
        $('seek').value = String((cur / dur) * 100);
        $('cur-time').textContent = fmt(cur);
        $('dur-time').textContent = fmt(dur);
      }
    }, 400);
  }

  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('yt-player', {
      height: '180',
      width: '320',
      videoId: currentIndex >= 0 ? queue[currentIndex].id : '',
      playerVars: { autoplay: 0, controls: 0, playsinline: 1 },
      events: {
        onReady: () => {
          isReady = true;
          player.setVolume(Number($('volume').value));
          startProgressLoop();
          if (currentIndex >= 0) updateNowPlaying(queue[currentIndex]);
          setStatus('Ready');
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) {
            setStatus('Playing');
            $('play-btn').textContent = '⏸';
          } else if (e.data === YT.PlayerState.PAUSED) {
            setStatus('Paused');
            $('play-btn').textContent = '▶';
          } else if (e.data === YT.PlayerState.BUFFERING) {
            setStatus('Buffering...');
          } else if (e.data === YT.PlayerState.ENDED) {
            if (currentIndex + 1 < queue.length) {
              playIndex(currentIndex + 1);
            } else {
              setStatus('Ended');
              $('play-btn').textContent = '▶';
            }
          }
        },
        onError: (e) => {
          const msgs = {
            2: 'Error 2: Invalid video ID',
            100: 'Error 100: Video not found or private',
            101: 'Error 101: Embedding disabled by owner',
            150: 'Error 150: Embedding disabled by owner',
            153: 'Error 153: Blocked (use http://localhost, not file://)'
          };
          setStatus(msgs[e.data] || `Unavailable (Error ${e.data})`, true);
          $('play-btn').textContent = '▶';
        }
      }
    });
  };

  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);

  $('url-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = extractVideoId($('url-input').value);
    if (!id) {
      setStatus('Invalid YouTube URL or ID', true);
      return;
    }
    $('url-input').value = '';
    setStatus('Fetching info...');
    const track = await fetchMeta(id);
    queue.push(track);
    currentIndex = queue.length - 1;
    saveQueue();
    playIndex(currentIndex);
  });

  $('play-btn').addEventListener('click', () => {
    if (!isReady || !player) return;
    const st = player.getPlayerState();
    if (st === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  });

  $('prev-btn').addEventListener('click', () => {
    if (currentIndex > 0) playIndex(currentIndex - 1);
  });

  $('next-btn').addEventListener('click', () => {
    if (currentIndex + 1 < queue.length) playIndex(currentIndex + 1);
  });

  $('back-btn').addEventListener('click', () => {
    if (isReady && player) player.seekTo(Math.max(0, player.getCurrentTime() - 10), true);
  });

  $('fwd-btn').addEventListener('click', () => {
    if (isReady && player) player.seekTo(player.getCurrentTime() + 10, true);
  });

  $('seek').addEventListener('input', (e) => {
    if (!isReady || !player) return;
    const dur = player.getDuration() || 0;
    if (dur > 0) player.seekTo((Number(e.target.value) / 100) * dur, true);
  });

  $('volume').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    $('vol-label').textContent = `${v}%`;
    if (isReady && player) player.setVolume(v);
  });

  $('clear-btn').addEventListener('click', () => {
    queue = [];
    currentIndex = -1;
    saveQueue();
    if (isReady && player) player.stopVideo();
    $('cover-img').style.display = 'none';
    $('cover-placeholder').style.display = 'inline';
    $('track-title').textContent = 'Paste a YouTube link above to start';
    $('track-author').textContent = 'AuraAudio Player';
    setStatus('Ready');
  });

  renderQueue();
})();