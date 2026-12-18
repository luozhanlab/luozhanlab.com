(function () {
  const candidates = Array.from(document.querySelectorAll('.hero-photo[data-video-url], .visual-card__image[data-video-url]'));

  function embedUrl(raw) {
    try {
      const url = new URL(raw, window.location.href);
      const host = url.hostname.replace(/^www\\./, '');
      if (host === 'youtube.com' || host === 'm.youtube.com') {
        const id = url.searchParams.get('v');
        if (url.pathname.startsWith('/embed/')) return url.href;
        if (id) {
          const embed = new URL('https://www.youtube-nocookie.com/embed/' + id);
          const time = url.searchParams.get('t');
          if (time) embed.searchParams.set('start', parseInt(time, 10) || 0);
          return embed.href;
        }
      }
      if (host === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/' + url.pathname.slice(1);
      if (host === 'vimeo.com') return 'https://player.vimeo.com/video/' + url.pathname.split('/').filter(Boolean).pop();
      if (host === 'player.vimeo.com') return url.href;
      if (url.pathname.includes('/embed/')) return url.href;
      return raw;
    } catch (e) { return raw; }
  }

  function makeMark() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'media-video-trigger';
    button.setAttribute('aria-label', 'Play video');
    button.innerHTML = '<svg class="shuttle-mark" viewBox="0 0 360 100" aria-hidden="true" focusable="false">' +
      '<path class="shuttle-thread" d="" />' +
      '<g class="shuttle-body">' +
      '<path d="M35 50 C68 34 111 30 151 34 L209 34 C249 30 292 34 325 50 C292 66 249 70 209 66 L151 66 C111 70 68 66 35 50 Z"/>' +
      '<path d="M143 42 C139 42 137 45 137 50 C137 55 139 58 143 58 L217 58 C221 58 223 55 223 50 C223 45 221 42 217 42 Z"/>' +
      '<path d="M132 44 L143 44 M132 56 L143 56 M217 44 L228 44 M217 56 L228 56"/>' +
      '<path d="M148 42 L148 58 M155 41 L155 59 M162 41 L162 59 M169 41 L169 59 M176 41 L176 59 M183 41 L183 59 M190 41 L190 59 M197 41 L197 59 M204 41 L204 59 M211 42 L211 58"/>' +
      '<path d="M143 50 H217"/>' +
      '</g></svg>' +
      '<svg class="video-play-mark" viewBox="0 0 26 30" aria-hidden="true" focusable="false"><path d="M6 4 L21 15 L6 26 Z" /></svg>';
    return button;
  }

  function metrics(node, svg) {
    const width = svg.getBoundingClientRect().width || Math.max(150, Math.min(230, node.clientWidth * .24));
    const scale = 360 / width;
    const halfShuttle = width * .42;
    const edge = (node.clientWidth / 2 + halfShuttle + 10) * scale;
    return { edge: edge, scale: scale };
  }

  function setPosition(state, x) {
    state.x = x;
    state.button.querySelector('.shuttle-body').setAttribute('transform', 'translate(' + x + ' 0)');
  }

  function clearThread(state) {
    const thread = state.button.querySelector('.shuttle-thread');
    thread.setAttribute('d', '');
    thread.style.opacity = '0';
  }

  function animate(state, from, to, showThread, duration, onDone) {
    const body = state.button.querySelector('.shuttle-body');
    const thread = state.button.querySelector('.shuttle-thread');
    if (state.raf) cancelAnimationFrame(state.raf);

    const start = performance.now();
    const direction = Math.sign(to - from) || 1;
    const scale = metrics(state.node, state.svg).scale;
    const ease = t => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const x = from + (to - from) * ease(t);
      state.x = x;
      body.setAttribute('transform', 'translate(' + x + ' 0)');

      if (showThread) {
        const trailDirection = direction > 0 ? -1 : 1;
        const travel = Math.abs(x - from);
        const length = Math.min(230 * scale, Math.max(0, travel * .82));
        const startX = 180 + x;
        const endX = startX + trailDirection * length;
        const curve = Math.min(9 * scale, length * .045);
        const c1 = startX + trailDirection * length * .32;
        const c2 = startX + trailDirection * length * .72;
        thread.setAttribute('d', 'M ' + startX + ' 58 C ' + c1 + ' ' + (58 + curve) + ', ' + c2 + ' ' + (58 + curve) + ', ' + endX + ' 58');
        const threadIn = Math.min(1, travel / (12 * scale));
        const fadeStart = 0.76;
        const fadeOut = t <= fadeStart ? 1 : 1 - ease((t - fadeStart) / (1 - fadeStart));
        thread.style.opacity = String(threadIn * fadeOut);
      } else {
        clearThread(state);
      }

      if (t < 1) {
        state.raf = requestAnimationFrame(frame);
      } else {
        state.raf = null;
        if (to === 0 || Math.abs(to) >= metrics(state.node, state.svg).edge - 1) clearThread(state);
        if (onDone) onDone();
      }
    }
    state.raf = requestAnimationFrame(frame);
  }

  const states = candidates.map(node => {
    const raw = (node.dataset.videoUrl || '').trim();
    if (!raw) return null;

    node.classList.add('is-video');
    const button = makeMark();
    node.appendChild(button);
    const state = {
      node: node, button: button, svg: button.querySelector('.shuttle-mark'),
      x: 0, raf: null, introDone: false, introStarted: false,
      hovered: false, pendingHover: false
    };

    // First paint: shuttle is visible at the exact image centre, with no thread.
    setPosition(state, 0);
    clearThread(state);

    function beginIntro() {
      if (state.introStarted) return;
      state.introStarted = true;
      const edge = metrics(node, state.svg).edge;
      // This is triggered by the image entering the viewport, not by pointer entry.
      animate(state, 0, -edge, true, 1100, function () {
        state.introDone = true;
        if (state.pendingHover && state.hovered) sweepAcross(state);
      });
    }

    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (node.querySelector('.media-video-frame')) return;
      const frame = document.createElement('div');
      frame.className = 'media-video-frame';
      const iframe = document.createElement('iframe');
      const src = embedUrl(raw);
      iframe.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=1';
      iframe.title = 'LUOZHAN LAB video';
      iframe.loading = 'eager';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
      node.appendChild(frame);
      button.remove();
    });

    node.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      state.hovered = true;
      if (!state.introDone) {
        state.pendingHover = true;
        return;
      }
      sweepAcross(state);
    });

    node.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch' || !state.hovered) return;
      state.hovered = false;
      state.pendingHover = false;
      if (!state.introDone) return;
      returnToCentre(state);
    });

    node.addEventListener('focusin', function () {
      state.hovered = true;
      if (state.introDone) sweepAcross(state);
      else state.pendingHover = true;
    });

    node.addEventListener('focusout', function () {
      state.hovered = false;
      state.pendingHover = false;
      if (state.introDone) returnToCentre(state);
    });

    return { state: state, beginIntro: beginIntro };
  }).filter(Boolean);

  function sweepAcross(state) {
    const edge = metrics(state.node, state.svg).edge;
    state.button.classList.remove('is-play-ready');
    setPosition(state, -edge);
    clearThread(state);
    animate(state, -edge, edge, true, 1800, function () {
      if (state.hovered) state.button.classList.add('is-play-ready');
    });
  }

  function returnToCentre(state) {
    state.button.classList.remove('is-play-ready');
    const rightEdge = metrics(state.node, state.svg).edge;
    // Always start the return at the far right, regardless of where the sweep stopped.
    setPosition(state, rightEdge);
    clearThread(state);
    animate(state, rightEdge, 0, true, 1100, function () { clearThread(state); });
  }

  // Trigger only when the image's vertical centre reaches the viewport's centre line.
  function checkCentreLine() {
    const viewportCentre = window.innerHeight / 2;
    states.forEach(function (item) {
      if (item.state.introStarted) return;
      const rect = item.state.node.getBoundingClientRect();
      const imageCentre = rect.top + rect.height / 2;
      if (imageCentre <= viewportCentre) item.beginIntro();
    });
  }

  window.addEventListener('scroll', checkCentreLine, { passive: true });
  window.addEventListener('resize', checkCentreLine, { passive: true });
  checkCentreLine();

  window.addEventListener('resize', function () {
    states.forEach(function (item) {
      const state = item.state;
      if (!state.raf && state.x === 0) setPosition(state, 0);
    });
  }, { passive: true });
})();