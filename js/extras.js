/* 食有时 · 厨房电台 / 打赏面板 / 点击特效
 * 无第三方依赖，读取 window.SHIYOU_MUSIC 与 window.SHIYOU_REWARD 两份配置。
 * 配置缺失时会退回内置示例，确保页面不会因为少一个文件就报错。
 */
(function () {
  'use strict';
  if (window.__shiyouExtras) return;
  window.__shiyouExtras = true;

  var RADIO_KEY = 'shiyou-radio-v1';
  var NOTE_KEY = 'shiyou-reward-notes-v1';
  var SEEN_KEY = 'shiyou-reward-seen-v1';

  var FALLBACK_MUSIC = {
    station: '厨房电台',
    autoplay: false,
    volume: 0.55,
    mode: 'list',
    tracks: [
      { title: '茶烟起', artist: '示范音轨 · 古琴小调', src: 'audio/demo-tea.mp3', cover: 'img/tea-table.jpg' },
      { title: '灶边慢火', artist: '示范音轨 · 木吉他', src: 'audio/demo-stove.mp3', cover: 'img/red-soup.jpg' },
      { title: '市集清晨', artist: '示范音轨 · 竹笛', src: 'audio/demo-market.mp3', cover: 'img/market.jpg' }
    ]
  };

  var FALLBACK_REWARD = {
    title: '请我喝一杯茶',
    subtitle: '如果这一桌菜合你的口味',
    prompt: '留一句你觉得很好的话给我吧~',
    wechat: { qr: 'img/reward-wechat.png', label: '微信扫码' },
    alipay: { qr: 'img/reward-alipay.png', label: '支付宝扫码' },
    wallTitle: '留在抽屉里的话',
    notes: ['菜要慢慢做，日子要慢慢过。'],
    webhook: ''
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var storage = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (error) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        /* 隐私模式下写不进去，就算了 */
      }
    }
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '--:--';
    var total = Math.floor(seconds);
    var mins = Math.floor(total / 60);
    var secs = total % 60;
    return (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  function svg(paths) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }

  function svgSolid(paths) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' + paths + '</svg>';
  }

  var ICONS = {
    prev: svgSolid('<path d="M6.6 4.8h2.3v14.4H6.6z"/><path d="M19.4 5.3v13.4L9.3 12z"/>'),
    next: svgSolid('<path d="M15.1 4.8h2.3v14.4h-2.3z"/><path d="M4.6 5.3v13.4L14.7 12z"/>'),
    play: svgSolid('<path d="M8.2 4.9v14.2L19.6 12z"/>'),
    pause: svgSolid('<path d="M7.2 4.8h3.6v14.4H7.2zM13.2 4.8h3.6v14.4h-3.6z"/>'),
    repeat: svg('<path d="M17 2.8l3.4 3.4L17 9.6"/><path d="M3.6 11.4V10a4.2 4.2 0 0 1 4.2-4.2H20.4"/><path d="M7 21.2l-3.4-3.4L7 14.4"/><path d="M20.4 12.6V14a4.2 4.2 0 0 1-4.2 4.2H3.6"/>'),
    single: svg('<path d="M17 2.8l3.4 3.4L17 9.6"/><path d="M3.6 11.4V10a4.2 4.2 0 0 1 4.2-4.2H20.4"/><path d="M7 21.2l-3.4-3.4L7 14.4"/><path d="M20.4 12.6V14a4.2 4.2 0 0 1-4.2 4.2H3.6"/><path d="M11 10.6l1.2-.9v4.6"/><path d="M10.4 14.8h3.2"/>'),
    shuffle: svg('<path d="M16 3.2h4.8V8"/><path d="M4 20L20.8 3.2"/><path d="M20.8 16v4.8H16"/><path d="M15 15l5.8 5.8"/><path d="M4 4l4.4 4.4"/>'),
    volume: svg('<path d="M11 5L6 9H2.6v6H6l5 4z"/><path d="M15.2 8.8a4.6 4.6 0 0 1 0 6.4"/>'),
    mute: svg('<path d="M11 5L6 9H2.6v6H6l5 4z"/><path d="M16 9.4l5 5.2"/><path d="M21 9.4l-5 5.2"/>'),
    list: svg('<path d="M4 6.4h11"/><path d="M4 11.4h11"/><path d="M4 16.4h7"/><path d="M17 13.6v6.8l5-3.4z" fill="currentColor" stroke="none"/>'),
    fold: svg('<path d="M9 5.5l6.5 6.5L9 18.5"/>')
  };

  var toastNode = null;
  var toastTimer = 0;

  function toast(message) {
    if (!document.body) return;
    if (!toastNode) {
      toastNode = document.createElement('div');
      toastNode.className = 'sy-toast';
      toastNode.setAttribute('role', 'status');
      toastNode.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastNode);
    }
    toastNode.textContent = message;
    window.requestAnimationFrame(function () {
      toastNode.classList.add('is-on');
    });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastNode.classList.remove('is-on');
    }, 4200);
  }

  /* ============================================================
   * 一、厨房电台
   * ============================================================ */
  function Radio(settings) {
    this.settings = settings;
    this.tracks = (Array.isArray(settings.tracks) ? settings.tracks : [])
      .filter(function (track) { return track && typeof track.src === 'string' && track.src; });
    this.saved = storage.get(RADIO_KEY, {}) || {};
    this.index = this.normalizeIndex(this.saved.index);
    this.mode = ['list', 'single', 'shuffle'].indexOf(this.saved.mode) > -1
      ? this.saved.mode
      : (['list', 'single', 'shuffle'].indexOf(settings.mode) > -1 ? settings.mode : 'list');
    this.volume = clamp(Number(this.saved.volume != null ? this.saved.volume : settings.volume), 0, 1);
    if (!isFinite(this.volume)) this.volume = 0.55;
    this.muted = this.volume === 0;
    this.expanded = typeof this.saved.expanded === 'boolean'
      ? this.saved.expanded
      : window.matchMedia('(min-width: 761px)').matches;
    this.seeking = false;
    this.broken = Object.create(null);
    this.failures = 0;
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.volume = this.volume;
    this.audio.muted = this.muted;
    this.build();
  }

  Radio.prototype.normalizeIndex = function (value) {
    var index = Number(value);
    if (!this.tracks.length) return 0;
    if (!isFinite(index)) return 0;
    return clamp(Math.floor(index), 0, this.tracks.length - 1);
  };

  Radio.prototype.build = function () {
    var station = this.settings.station || '厨房电台';
    var wrap = document.createElement('section');
    wrap.className = 'ym-radio';
    wrap.setAttribute('aria-label', station);
    wrap.innerHTML =
      '<button class="ym-disc" type="button" aria-label="展开' + station + '">' +
        '<img class="ym-disc-art" alt="" aria-hidden="true">' +
        '<span class="ym-disc-play" aria-hidden="true">' + ICONS.play + '</span>' +
      '</button>' +
      '<div class="ym-card">' +
        '<div class="ym-head">' +
          '<span class="ym-cover"><img class="ym-cover-img" alt="" aria-hidden="true"></span>' +
          '<span class="ym-meta"><b class="ym-title">—</b><span class="ym-artist">—</span></span>' +
          '<button class="ym-fold" type="button" aria-label="收起播放器">' + ICONS.fold + '</button>' +
        '</div>' +
        '<div class="ym-progress">' +
          '<span class="ym-time ym-now">00:00</span>' +
          '<div class="ym-bar" role="slider" tabindex="0" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0%">' +
            '<span class="ym-bar-track"><span class="ym-bar-fill"></span></span>' +
            '<span class="ym-dot" aria-hidden="true"></span>' +
          '</div>' +
          '<span class="ym-time ym-total">--:--</span>' +
        '</div>' +
        '<div class="ym-controls">' +
          '<button class="ym-btn ym-prev" type="button" aria-label="上一首">' + ICONS.prev + '</button>' +
          '<button class="ym-btn ym-play" type="button" aria-label="播放">' + ICONS.play + '</button>' +
          '<button class="ym-btn ym-next" type="button" aria-label="下一首">' + ICONS.next + '</button>' +
          '<button class="ym-btn ym-mode" type="button" aria-label="列表循环">' + ICONS.repeat + '</button>' +
          '<button class="ym-btn ym-mute" type="button" aria-label="静音">' + ICONS.volume + '</button>' +
          '<input class="ym-volume" type="range" min="0" max="1" step="0.01" aria-label="音量">' +
          '<button class="ym-btn ym-list-btn" type="button" aria-label="播放列表" aria-expanded="false">' + ICONS.list + '</button>' +
        '</div>' +
        '<div class="ym-playlist" hidden>' +
          '<p class="ym-playlist-head"><span>播放列表</span><span class="ym-count"></span></p>' +
          '<ol class="ym-tracks"></ol>' +
        '</div>' +
      '</div>';

    this.wrap = wrap;
    this.disc = wrap.querySelector('.ym-disc');
    this.discArt = wrap.querySelector('.ym-disc-art');
    this.discPlay = wrap.querySelector('.ym-disc-play');
    this.cover = wrap.querySelector('.ym-cover-img');
    this.titleNode = wrap.querySelector('.ym-title');
    this.artistNode = wrap.querySelector('.ym-artist');
    this.foldBtn = wrap.querySelector('.ym-fold');
    this.now = wrap.querySelector('.ym-now');
    this.total = wrap.querySelector('.ym-total');
    this.bar = wrap.querySelector('.ym-bar');
    this.fill = wrap.querySelector('.ym-bar-fill');
    this.dot = wrap.querySelector('.ym-dot');
    this.playBtn = wrap.querySelector('.ym-play');
    this.prevBtn = wrap.querySelector('.ym-prev');
    this.nextBtn = wrap.querySelector('.ym-next');
    this.modeBtn = wrap.querySelector('.ym-mode');
    this.muteBtn = wrap.querySelector('.ym-mute');
    this.volumeInput = wrap.querySelector('.ym-volume');
    this.listBtn = wrap.querySelector('.ym-list-btn');
    this.playlist = wrap.querySelector('.ym-playlist');
    this.trackList = wrap.querySelector('.ym-tracks');
    this.countNode = wrap.querySelector('.ym-count');

    wrap.appendChild(this.audio);
    wrap.classList.toggle('is-collapsed', !this.expanded);
    document.body.classList.toggle('radio-expanded', this.expanded);
    document.body.appendChild(wrap);

    this.bind();
    this.applyVolume(this.volume * 100);
    this.setMode(this.mode, true);

    if (!this.tracks.length) {
      wrap.classList.add('is-collapsed');
      this.titleNode.textContent = '歌单还空着';
      this.artistNode.textContent = '在 js/music-settings.js 里加一首';
      this.playlist.remove();
      return;
    }

    this.load(this.index, false);
    this.renderTracks();
    if (this.settings.autoplay) {
      var self = this;
      this.play().catch(function () {
        wrap.classList.add('is-hint');
      });
      window.setTimeout(function () { self.wrap.classList.remove('is-hint'); }, 9000);
    }
  };

  Radio.prototype.bind = function () {
    var self = this;

    this.playBtn.addEventListener('click', function () {
      if (self.audio.paused) {
        self.play();
      } else {
        self.audio.pause();
      }
    });
    this.prevBtn.addEventListener('click', function () { self.step(-1); });
    this.nextBtn.addEventListener('click', function () { self.step(1); });
    this.modeBtn.addEventListener('click', function () {
      var order = ['list', 'single', 'shuffle'];
      self.setMode(order[(order.indexOf(self.mode) + 1) % order.length]);
    });
    this.muteBtn.addEventListener('click', function () {
      self.muted = !self.muted;
      self.audio.muted = self.muted;
      self.updateMuteIcon();
      if (!self.muted && self.audio.volume === 0) self.setVolume(0.5);
      self.save();
    });
    this.volumeInput.addEventListener('input', function () {
      self.audio.muted = false;
      self.muted = false;
      self.setVolume(Number(this.value));
    });
    this.listBtn.addEventListener('click', function () { self.togglePlaylist(); });
    this.foldBtn.addEventListener('click', function () { self.setExpanded(false); });
    this.disc.addEventListener('click', function () { self.setExpanded(true); });

    this.audio.addEventListener('play', function () {
      self.wrap.classList.add('is-playing');
      self.wrap.classList.remove('is-hint');
      self.updatePlayButton(true);
      self.updateDiscIcon();
      self.renderTracks();
    });
    this.audio.addEventListener('pause', function () {
      self.wrap.classList.remove('is-playing');
      self.updatePlayButton(false);
      self.updateDiscIcon();
      self.renderTracks();
    });
    this.audio.addEventListener('playing', function () { self.failures = 0; });
    this.audio.addEventListener('timeupdate', function () { self.syncProgress(); });
    this.audio.addEventListener('durationchange', function () { self.syncDuration(); });
    this.audio.addEventListener('loadedmetadata', function () { self.syncDuration(); });
    this.audio.addEventListener('ended', function () {
      if (self.mode === 'single') return;
      self.step(1, true);
    });
    this.audio.addEventListener('error', function () { self.onError(); });

    var bar = this.bar;
    bar.addEventListener('pointerdown', function (event) {
      if (event.button != null && event.button !== 0) return;
      if (!isFinite(self.audio.duration) || !self.audio.duration) return;
      self.seeking = true;
      self.wrap.classList.add('is-seeking');
      try { bar.setPointerCapture(event.pointerId); } catch (e) {}
      self.seekTo(event.clientX);
    });
    bar.addEventListener('pointermove', function (event) {
      if (self.seeking) self.seekTo(event.clientX);
    });
    var stopSeek = function (event) {
      if (!self.seeking) return;
      self.seeking = false;
      self.wrap.classList.remove('is-seeking');
      try { bar.releasePointerCapture(event.pointerId); } catch (e) {}
      self.syncProgress();
    };
    bar.addEventListener('pointerup', stopSeek);
    bar.addEventListener('pointercancel', stopSeek);
    bar.addEventListener('keydown', function (event) {
      var duration = self.audio.duration;
      if (!isFinite(duration) || !duration) return;
      var next = null;
      if (event.key === 'ArrowLeft') next = Math.max(0, self.audio.currentTime - 5);
      if (event.key === 'ArrowRight') next = Math.min(duration - 0.2, self.audio.currentTime + 5);
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = duration - 0.2;
      if (next === null) return;
      event.preventDefault();
      self.audio.currentTime = next;
      self.syncProgress();
    });

    document.addEventListener('pointerdown', function (event) {
      if (self.playlist.hidden) return;
      if (!self.wrap.contains(event.target)) self.closePlaylist();
    });

    if ('mediaSession' in navigator) {
      var handlers = {
        play: function () { self.play(); },
        pause: function () { self.audio.pause(); },
        previoustrack: function () { self.step(-1); },
        nexttrack: function () { self.step(1); }
      };
      Object.keys(handlers).forEach(function (name) {
        try { navigator.mediaSession.setActionHandler(name, handlers[name]); } catch (e) {}
      });
    }
  };

  Radio.prototype.currentTrack = function () {
    return this.tracks[this.index] || { title: '待播', artist: this.settings.station || '厨房电台' };
  };

  Radio.prototype.load = function (index, autoplay) {
    if (!this.tracks.length) return;
    this.index = this.normalizeIndex(index);
    var track = this.currentTrack();
    this.audio.src = track.src;
    this.audio.load();
    this.applyMeta();
    this.renderTracks();
    this.syncDuration();
    this.now.textContent = '00:00';
    this.total.textContent = '--:--';
    this.fill.style.width = '0%';
    this.dot.style.left = '0%';
    this.save();
    if (autoplay) this.play();
  };

  Radio.prototype.applyMeta = function () {
    var track = this.currentTrack();
    var station = this.settings.station || '厨房电台';
    this.titleNode.textContent = track.title || '待播';
    this.titleNode.title = track.title || '';
    this.artistNode.textContent = track.artist || station;
    this.artistNode.title = track.artist || '';
    var cover = track.cover || '';
    [this.cover, this.discArt].forEach(function (img) {
      img.onerror = function () { img.removeAttribute('src'); };
      if (cover) img.src = cover; else img.removeAttribute('src');
    });
    this.updatePlayButton(!this.audio.paused);
    this.updateDiscIcon();

    if ('mediaSession' in navigator && window.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title || '待播',
          artist: track.artist || station,
          album: station,
          artwork: cover ? [{ src: new URL(cover, location.href).href, sizes: '512x512', type: 'image/jpeg' }] : []
        });
      } catch (e) {}
    }
  };

  Radio.prototype.play = function () {
    if (!this.tracks.length) return Promise.resolve();
    var self = this;
    this.wrap.classList.remove('is-hint');
    return this.audio.play().then(function () {
      self.updatePlayButton(true);
    }).catch(function (error) {
      self.updatePlayButton(false);
      if (error && error.name === 'AbortError') return;
      if (error && error.name === 'NotAllowedError') {
        self.wrap.classList.add('is-hint');
        toast('浏览器把自动播放拦下了，点一下播放键就行。');
        return;
      }
      self.wrap.classList.add('is-hint');
      if (!/^(https?|file):/.test(location.protocol)) {
        toast('预览窗口不支持音频，用浏览器打开本页就能听。');
      } else {
        toast('这一段没能播放：' + self.currentTrack().src + '（检查文件是否存在）');
      }
    });
  };

  Radio.prototype.step = function (direction, autoplay) {
    if (direction < 0 && this.audio.currentTime > 3) {
      this.audio.currentTime = 0;
      this.syncProgress();
      return;
    }
    if (this.tracks.length < 2) {
      if (autoplay) this.play();
      return;
    }
    var index = this.index;
    if (this.mode === 'shuffle') {
      do {
        index = Math.floor(Math.random() * this.tracks.length);
      } while (index === this.index);
    } else {
      index = (index + direction + this.tracks.length) % this.tracks.length;
    }
    this.load(index, autoplay !== false);
  };

  Radio.prototype.seekTo = function (clientX) {
    var rect = this.bar.getBoundingClientRect();
    var ratio = clamp((clientX - rect.left) / (rect.width || 1), 0, 1);
    var duration = this.audio.duration;
    if (!isFinite(duration) || !duration) return;
    this.audio.currentTime = ratio * duration;
    this.paint(ratio * 100, ratio * duration);
  };

  Radio.prototype.paint = function (percent, seconds) {
    this.fill.style.width = percent.toFixed(2) + '%';
    this.dot.style.left = percent.toFixed(2) + '%';
    this.now.textContent = formatTime(seconds);
    this.bar.setAttribute('aria-valuenow', String(Math.round(percent)));
    this.bar.setAttribute('aria-valuetext', formatTime(seconds) + ' / ' + formatTime(this.audio.duration));
  };

  Radio.prototype.syncProgress = function () {
    if (this.seeking) return;
    var duration = this.audio.duration;
    var now = this.audio.currentTime || 0;
    var percent = isFinite(duration) && duration ? (now / duration) * 100 : 0;
    this.paint(percent, now);
  };

  Radio.prototype.syncDuration = function () {
    var duration = this.audio.duration;
    if (isFinite(duration) && duration) this.total.textContent = formatTime(duration);
  };

  Radio.prototype.updatePlayButton = function (playing) {
    this.playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    this.playBtn.setAttribute('aria-label', playing ? '暂停' : '播放');
    this.playBtn.title = playing ? '暂停' : '播放';
  };

  Radio.prototype.updateDiscIcon = function () {
    this.discPlay.innerHTML = this.audio.paused ? ICONS.play : ICONS.pause;
  };

  Radio.prototype.updateMuteIcon = function () {
    this.muteBtn.innerHTML = this.muted || this.audio.volume === 0 ? ICONS.mute : ICONS.volume;
    this.muteBtn.setAttribute('aria-label', this.muted ? '取消静音' : '静音');
    this.muteBtn.title = this.muted ? '取消静音' : '静音';
  };

  Radio.prototype.setVolume = function (value) {
    this.volume = clamp(value, 0, 1);
    this.audio.volume = this.volume;
    this.muted = this.audio.muted;
    this.volumeInput.value = String(this.volume);
    this.applyVolume(this.volume * 100);
    this.updateMuteIcon();
    this.save();
  };

  Radio.prototype.applyVolume = function (percent) {
    this.volumeInput.style.setProperty('--vol', percent.toFixed(1) + '%');
    this.volumeInput.setAttribute('aria-valuetext', Math.round(percent) + '%');
  };

  Radio.prototype.setMode = function (mode, silent) {
    this.mode = mode;
    this.audio.loop = mode === 'single';
    var labels = { list: '列表循环', single: '单曲循环', shuffle: '随机播放' };
    var icons = { list: ICONS.repeat, single: ICONS.single, shuffle: ICONS.shuffle };
    this.modeBtn.innerHTML = icons[mode];
    this.modeBtn.setAttribute('aria-label', labels[mode] + '，点击切换');
    this.modeBtn.title = labels[mode];
    if (!silent) toast('播放方式：' + labels[mode]);
    this.save();
  };

  Radio.prototype.setExpanded = function (expanded) {
    this.expanded = expanded;
    this.wrap.classList.toggle('is-collapsed', !expanded);
    document.body.classList.toggle('radio-expanded', expanded);
    if (!expanded) this.closePlaylist();
    this.discPlay.innerHTML = this.audio.paused ? ICONS.play : ICONS.pause;
    this.save();
  };

  Radio.prototype.togglePlaylist = function () {
    var open = this.playlist.hidden;
    this.playlist.hidden = !open;
    this.listBtn.setAttribute('aria-expanded', String(open));
    this.listBtn.classList.toggle('is-open', open);
  };

  Radio.prototype.closePlaylist = function () {
    if (this.playlist.hidden) return;
    this.playlist.hidden = true;
    this.listBtn.setAttribute('aria-expanded', 'false');
    this.listBtn.classList.remove('is-open');
  };

  Radio.prototype.renderTracks = function () {
    if (!this.trackList) return;
    var self = this;
    this.trackList.textContent = '';
    this.countNode.textContent = this.tracks.length + ' 首';
    this.tracks.forEach(function (track, index) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'ym-track';
      button.dataset.index = String(index);
      if (index === self.index) {
        button.classList.add('is-active');
        button.setAttribute('aria-current', 'true');
      }
      if (self.broken[track.src]) {
        button.classList.add('is-broken');
        button.title = '这条音轨没能加载';
      }
      var no = document.createElement('span');
      no.className = 'ym-no';
      if (index === self.index) {
        no.innerHTML = '<span class="ym-eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      } else {
        no.textContent = String(index + 1);
      }
      var name = document.createElement('span');
      name.className = 'ym-name';
      name.textContent = track.title || ('第 ' + (index + 1) + ' 首');
      button.appendChild(no);
      button.appendChild(name);
      button.addEventListener('click', function () {
        if (index === self.index) {
          if (self.audio.paused) self.play(); else self.audio.pause();
          return;
        }
        self.load(index, true);
      });
      item.appendChild(button);
      self.trackList.appendChild(item);
    });
  };

  Radio.prototype.onError = function () {
    var track = this.currentTrack();
    if (!track || !track.src) return;
    this.broken[track.src] = true;
    this.renderTracks();
    toast('音频没能加载：' + track.src + '（确认文件存在，或到 js/music-settings.js 换一条）');
    this.failures += 1;
    if (this.failures >= this.tracks.length) {
      this.wrap.classList.remove('is-playing');
      this.titleNode.textContent = '这盘带子空了';
      this.artistNode.textContent = '歌单里的音频都打不开';
      this.failures = 0;
      return;
    }
    if (this.tracks.length > 1) {
      var self = this;
      window.setTimeout(function () { self.step(1, true); }, 1500);
    }
  };

  Radio.prototype.save = function () {
    storage.set(RADIO_KEY, {
      index: this.index,
      volume: this.volume,
      mode: this.mode,
      expanded: this.expanded
    });
  };

  /* ============================================================
   * 二、点击特效
   * ============================================================ */
  function initClickFX() {
    if (reduceMotion.matches) return;
    if (!Element.prototype.animate) return;
    var layer = document.createElement('div');
    layer.className = 'click-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);

    var words = ['食', '鲜', '香', '暖', '甜', '茶', '慢', '好味', '一盅两件', '再来一碗', '火候正好', '慢慢食','色香味','富强','民主','文明','和谐','美丽'];
    var colors = ['#a13e2b', '#455840', '#80623a', '#773023'];
    var last = 0;
    var alive = 0;
    var maxAlive = 22;

    function spawn(x, y) {
      alive += 1;
      var group = [];

      var ring = document.createElement('span');
      ring.className = 'click-fx-ring';
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      ring.style.color = colors[Math.random() * colors.length | 0];
      ring.style.transform = 'translate(-50%, -50%)';
      ring.style.opacity = '.55';
      layer.appendChild(ring);
      group.push(ring);

      var word = document.createElement('span');
      word.className = 'click-fx-word';
      word.textContent = words[Math.random() * words.length | 0];
      word.style.left = (x + (Math.random() * 16 - 8)) + 'px';
      word.style.top = (y - 18) + 'px';
      word.style.color = colors[Math.random() * colors.length | 0];
      word.style.fontSize = (15 + Math.random() * 7).toFixed(1) + 'px';
      layer.appendChild(word);
      group.push(word);

      var dots = 4 + (Math.random() * 3 | 0);
      for (var i = 0; i < dots; i += 1) {
        var dot = document.createElement('span');
        dot.className = 'click-fx-dot';
        dot.style.left = x + 'px';
        dot.style.top = y + 'px';
        dot.style.background = colors[Math.random() * colors.length | 0];
        dot.style.width = dot.style.height = (3 + Math.random() * 2.4).toFixed(1) + 'px';
        layer.appendChild(dot);
        group.push(dot);
      }

      ring.animate([
        { width: '10px', height: '10px', opacity: .55 },
        { width: '54px', height: '54px', opacity: 0 }
      ], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' });

      var wordAnimation = word.animate([
        { transform: 'translateY(0) scale(.86)', opacity: 0 },
        { transform: 'translateY(-14px) scale(1)', opacity: 1, offset: .22 },
        { transform: 'translateY(-' + (62 + Math.random() * 34).toFixed(0) + 'px) scale(1.02) rotate(' + (Math.random() * 8 - 4).toFixed(1) + 'deg)', opacity: 0 }
      ], { duration: 1150 + Math.random() * 380, easing: 'ease-out' });

      group.slice(2).forEach(function (dot) {
        var angle = Math.random() * Math.PI * 2;
        var distance = 16 + Math.random() * 30;
        dot.animate([
          { transform: 'translate(-50%, -50%) scale(1)', opacity: .95 },
          { transform: 'translate(calc(-50% + ' + (Math.cos(angle) * distance).toFixed(1) + 'px), calc(-50% + ' + (Math.sin(angle) * distance - 12).toFixed(1) + 'px)) scale(.2)', opacity: 0 }
        ], { duration: 480 + Math.random() * 320, easing: 'cubic-bezier(.2,.7,.4,1)' });
      });

      var done = false;
      var cleanup = function () {
        if (done) return;
        done = true;
        alive -= 1;
        group.forEach(function (node) {
          if (node.parentNode) node.parentNode.removeChild(node);
        });
      };
      if (wordAnimation) {
        wordAnimation.onfinish = cleanup;
        window.setTimeout(cleanup, 2200);
      } else {
        window.setTimeout(cleanup, 1500);
      }
    }

    document.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      var target = event.target;
      if (target.closest && target.closest('input, textarea, select, [contenteditable="true"], .ym-radio, .reward-dock, .sy-toast, dialog')) return;
      var now = performance.now();
      if (now - last < 70 || alive >= maxAlive) return;
      last = now;
      spawn(event.clientX, event.clientY);
    }, { passive: true });
  }

  /* ============================================================
   * 三、打赏面板
   * ============================================================ */
  function initReward(config) {
    var dock = document.createElement('aside');
    dock.className = 'reward-dock';
    dock.innerHTML =
      '<button class="reward-trigger" type="button" aria-expanded="false" aria-controls="reward-panel" aria-label="打开打赏面板">' +
        '<span aria-hidden="true">赏</span>' +
        '<span class="reward-trigger-hint" aria-hidden="true">请我喝杯茶</span>' +
      '</button>' +
      '<div class="reward-panel" id="reward-panel" role="dialog" aria-modal="false" aria-labelledby="reward-title" aria-hidden="true">' +
        '<div class="reward-head">' +
          '<p class="reward-kicker">打赏 · 灶火钱</p>' +
          '<h2 id="reward-title"></h2>' +
          '<button class="reward-close" type="button" aria-label="收起打赏面板">×</button>' +
        '</div>' +
        '<div class="reward-qrs">' +
          '<figure class="reward-qr is-wechat"><img alt="微信收款二维码"><figcaption></figcaption></figure>' +
          '<figure class="reward-qr is-alipay"><img alt="支付宝收款二维码"><figcaption></figcaption></figure>' +
        '</div>' +
        '<p class="reward-note" id="reward-note"></p>' +
        '<form class="reward-form" novalidate>' +
          '<label class="sr" for="reward-message">留一句话给站长</label>' +
          '<input id="reward-message" type="text" maxlength="60" autocomplete="off" placeholder="留一句你觉得很好的话给我吧~">' +
          '<button type="submit">GO</button>' +
        '</form>' +
        '<p class="reward-thanks" role="status" aria-live="polite"></p>' +
        '<div class="reward-wall"><p class="reward-wall-title"></p><ul></ul></div>' +
      '</div>';
    document.body.appendChild(dock);

    var trigger = dock.querySelector('.reward-trigger');
    var panel = dock.querySelector('.reward-panel');
    var closeBtn = dock.querySelector('.reward-close');
    var form = dock.querySelector('.reward-form');
    var input = dock.querySelector('#reward-message');
    var thanks = dock.querySelector('.reward-thanks');
    var wall = dock.querySelector('.reward-wall');
    var wallList = wall.querySelector('ul');
    var wechatFig = dock.querySelector('.is-wechat');
    var alipayFig = dock.querySelector('.is-alipay');
    var noteNode = dock.querySelector('#reward-note');
    var isOpen = false;

    var title = config.title || '请我喝一杯茶';
    dock.querySelector('#reward-title').textContent = title;
    if (config.subtitle) {
      var small = document.createElement('small');
      small.textContent = config.subtitle;
      dock.querySelector('#reward-title').appendChild(small);
    }
    noteNode.textContent = '扫码随意，几块钱就够添一把青菜。';

    [[wechatFig, config.wechat], [alipayFig, config.alipay]].forEach(function (pair) {
      var fig = pair[0];
      var data = pair[1] || {};
      var img = fig.querySelector('img');
      var caption = fig.querySelector('figcaption');
      caption.textContent = data.label || '扫码';
      if (data.qr) {
        img.src = data.qr;
        img.addEventListener('error', function () {
          fig.classList.add('is-missing');
          caption.textContent = '二维码未配置';
        });
      } else {
        fig.classList.add('is-missing');
        caption.textContent = '二维码未配置';
      }
    });

    panel.inert = true;

    function open() {
      isOpen = true;
      panel.inert = false;
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      storage.set(SEEN_KEY, true);
      dock.classList.add('is-seen');
      window.setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
      window.setTimeout(function () {
        if (!isOpen) panel.inert = true;
      }, 220);
      trigger.focus({ preventScroll: true });
    }

    trigger.addEventListener('click', function () {
      if (isOpen) close(); else open();
    });
    closeBtn.addEventListener('click', close);

    document.addEventListener('pointerdown', function (event) {
      if (isOpen && !dock.contains(event.target)) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) close();
    });

    function readNotes() {
      var saved = storage.get(NOTE_KEY, []);
      return Array.isArray(saved) ? saved.filter(function (item) { return item && item.text; }) : [];
    }

    function renderWall() {
      var saved = readNotes();
      var seeded = Array.isArray(config.notes) ? config.notes : [];
      var all = saved.concat(seeded.map(function (text) { return { text: text }; }));
      wallList.textContent = '';
      all.slice(0, 4).forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item.text;
        wallList.appendChild(li);
      });
      wall.querySelector('.reward-wall-title').textContent =
        (config.wallTitle || '留在抽屉里的话') + ' · ' + all.length + ' 句';
      wall.hidden = all.length === 0;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = input.value.trim();
      if (!value) {
        form.classList.remove('is-shake');
        void form.offsetWidth;
        form.classList.add('is-shake');
        thanks.textContent = '写一句再走呀，抽屉还空着。';
        input.focus();
        return;
      }
      var saved = readNotes();
      saved.unshift({ text: value, at: new Date().toISOString() });
      storage.set(NOTE_KEY, saved.slice(0, 20));
      input.value = '';
      thanks.textContent = '收到了，谢谢你这句。已收进抽屉，共 ' + (saved.length + (config.notes ? config.notes.length : 0)) + ' 句。';
      renderWall();

      if (config.webhook) {
        var payload = { note: value, page: location.pathname, at: new Date().toISOString() };
        try {
          fetch(config.webhook, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).catch(function () {
            toast('留言已存在本机；上传接口没连上。');
          });
        } catch (error) {
          toast('留言已存在本机；上传接口没连上。');
        }
      }
    });

    renderWall();

    if (storage.get(SEEN_KEY, false)) dock.classList.add('is-seen');
  }

  function init() {
    try {
      new Radio(Object.assign({}, FALLBACK_MUSIC, window.SHIYOU_MUSIC || {}));
    } catch (error) {
      if (window.console) console.warn('[厨房电台] 初始化失败', error);
    }
    try {
      initClickFX();
    } catch (error) {
      if (window.console) console.warn('[点击特效] 初始化失败', error);
    }
    try {
      initReward(Object.assign({}, FALLBACK_REWARD, window.SHIYOU_REWARD || {}));
    } catch (error) {
      if (window.console) console.warn('[打赏面板] 初始化失败', error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();