// HTML 使用 defer 加载本文件，运行时静态内容已就绪。
(function startFoodSite() {
  'use strict';

  // 阅读进度贴在顶部工具栏下方，随当前页面和窗口尺寸更新。
  const topBar = document.querySelector('.topline');
  const readingLine = document.createElement('div');
  readingLine.className = 'reading-progress';
  readingLine.setAttribute('aria-hidden', 'true');
  topBar.append(readingLine);
  let progressFrame = 0;
  function measureProgress() {
    progressFrame = 0;
    const available = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const fraction = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
    readingLine.style.transform = 'scaleX(' + fraction + ')';
  }
  function queueProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(measureProgress);
  }
  window.addEventListener('scroll', queueProgress, {passive: true});
  window.addEventListener('resize', queueProgress);
  if ('ResizeObserver' in window) new ResizeObserver(queueProgress).observe(document.body);
  queueProgress();

  // 弹窗共用关闭按钮、遮罩点击和浏览器原生的 Esc 行为。
  const dialogs = [...document.querySelectorAll('dialog')];
  function openDialog(dialog) {
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
  }
  dialogs.forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.toggle('modal-open', dialogs.some(item => item.open));
    });
  });

  // 首页展示五张精选卡。节目页和路线页复用同一个分类筛选。
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const buttons = [...group.querySelectorAll('[data-filter]')];
    const cards = [...group.querySelector('[data-items]').children];
    const limit = Number(group.dataset.limit) || Infinity;
    function showCategory(value) {
      let visibleCount = 0;
      cards.forEach(card => {
        const matches = value === '*' || card.dataset.kind === value;
        card.hidden = !matches || (value === '*' && visibleCount >= limit);
        if (!card.hidden) visibleCount += 1;
      });
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
      group.querySelector('[data-filter-status]').textContent = `当前显示 ${visibleCount} 项`;
    }
    buttons.forEach(button => button.addEventListener('click', () => showCategory(button.dataset.filter)));
    showCategory('*');
  });

  // 封面自动轮播。指针悬停、焦点在轮播内或标签页不可见时暂停计时。
  const cover = document.querySelector('.cover');
  if (cover) {
    const slides = [...cover.querySelectorAll('[data-slide]')];
    const dots = [...cover.querySelectorAll('[data-slide-to]')];
    const pause = cover.querySelector('.pause-cover');
    const number = cover.querySelector('#cover-number');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let timer = 0;
    let paused = motion.matches;
    let hovered = false;
    function schedule() {
      window.clearTimeout(timer);
      if (paused || hovered || document.hidden || cover.contains(document.activeElement) || dialogs.some(dialog => dialog.open)) return;
      timer = window.setTimeout(() => showSlide(index + 1), 6000);
    }
    function showSlide(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== index; });
      dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
      number.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      schedule();
    }
    function setPaused(value) {
      paused = value;
      pause.textContent = paused ? '▷' : 'Ⅱ';
      pause.setAttribute('aria-label', paused ? '继续自动轮播' : '暂停自动轮播');
      pause.setAttribute('aria-pressed', String(paused));
      schedule();
    }
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));
    pause.addEventListener('click', () => setPaused(!paused));
    cover.addEventListener('pointerenter', event => { hovered = event.pointerType !== 'touch'; schedule(); });
    cover.addEventListener('pointerleave', () => { hovered = false; schedule(); });
    cover.addEventListener('focusin', schedule);
    cover.addEventListener('focusout', () => window.setTimeout(schedule, 0));
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('pagehide', () => window.clearTimeout(timer));
    window.addEventListener('pageshow', schedule);
    dialogs.forEach(dialog => dialog.addEventListener('close', schedule));
    motion.addEventListener('change', event => setPaused(event.matches));
    setPaused(paused);
  }

  // 用 DOM 写入用户输入，查询可用多个以空格分隔的词。
  const search = document.querySelector('.search');
  const field = search.querySelector('input');
  const searchDialog = document.getElementById('search-dialog');
  const results = document.getElementById('search-results');
  const count = document.getElementById('search-count');
  function runSearch(value) {
    const query = value.trim();
    if (!query) {
      field.setCustomValidity('请输入搜索关键词');
      field.reportValidity();
      return;
    }
    const tokens = query.toLocaleLowerCase().split(/\s+/);
    const matches = searchCatalog.filter(entry => {
      const haystack = `${entry.title} ${entry.info} ${entry.section}`.toLocaleLowerCase();
      return tokens.every(token => haystack.includes(token));
    });
    results.replaceChildren();
    count.textContent = matches.length ? `“${query}” · 找到 ${matches.length} 条内容` : `没有找到“${query}”。可以试试“茶”“面”或“广州”。`;
    for (const entry of matches) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      const section = document.createElement('small');
      const title = document.createElement('strong');
      section.textContent = entry.section;
      title.textContent = entry.title;
      link.setAttribute('href', entry.url);
      link.append(section, title);
      li.append(link);
      results.append(li);
    }
    openDialog(searchDialog);
    searchDialog.scrollTop = 0;
  }
  search.addEventListener('submit', event => {
    event.preventDefault();
    runSearch(field.value);
  });
  field.addEventListener('input', () => field.setCustomValidity(''));
  results.addEventListener('click', event => {
    if (event.target.closest('a')) searchDialog.close();
  });

  // 摄影墙灯箱支持按钮、左右方向键和直接访问带 #照片名 的地址。
  const lightbox = document.getElementById('lightbox');
  const figures = [...document.querySelectorAll('.wall-item')];
  let currentPhoto = 0;
  let returnLink = null;
  function showPhoto(index, updateAddress = true) {
    currentPhoto = (index + figures.length) % figures.length;
    const figure = figures[currentPhoto];
    const thumb = figure.querySelector('img');
    const big = document.getElementById('light-image');
    big.src = figure.querySelector('a').href;
    big.alt = thumb.alt;
    document.getElementById('light-title').textContent = figure.querySelector('h2').textContent;
    document.getElementById('light-caption').textContent = figure.querySelector('figcaption p').textContent;
    document.getElementById('light-count').textContent = `${String(currentPhoto + 1).padStart(2, '0')} / ${figures.length}`;
    if (!lightbox.open) returnLink = figure.querySelector('a');
    openDialog(lightbox);
    if (updateAddress && location.hash !== '#' + figure.id) {
      try { history.replaceState(history.state, '', '#' + figure.id); } catch { /* 本地浏览器可能限制文件地址修改。 */ }
    }
  }
  if (lightbox) {
    figures.forEach((figure, index) => {
      figure.querySelector('a').addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showPhoto(index);
      });
    });
    document.getElementById('light-prev').addEventListener('click', () => showPhoto(currentPhoto - 1));
    document.getElementById('light-next').addEventListener('click', () => showPhoto(currentPhoto + 1));
    lightbox.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    lightbox.addEventListener('close', () => {
      if (returnLink) returnLink.focus({preventScroll: true});
    });
  }

  // 定位到真实静态文章。来自首页或搜索的链接可直接展开对应正文。
  function revealAddress() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const hiddenCard = target.closest('[data-kind][hidden]');
    if (hiddenCard) hiddenCard.closest('[data-filter-group]').querySelector('[data-filter="*"]').click();
    if (target.tagName === 'DETAILS') target.open = true;
    if (target.classList.contains('route-card')) target.querySelector('details').open = true;
    if (target.classList.contains('wall-item')) {
      showPhoto(figures.indexOf(target), false);
      return;
    }
    requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
  }
  window.addEventListener('hashchange', revealAddress);
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && location.hash && link.hash === location.hash && link.pathname === location.pathname) revealAddress();
  });
  revealAddress();
  const initialQuery = new URLSearchParams(location.search).get('q');
  if (initialQuery && initialQuery.trim()) {
    field.value = initialQuery.slice(0, 60);
    runSearch(field.value);
  }
})();
