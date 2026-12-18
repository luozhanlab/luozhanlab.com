(function () {
  const videoNodes = document.querySelectorAll('.hero-photo[data-video-url], .visual-card__image[data-video-url]');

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

  function createShuttle() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'media-video-trigger';
    button.setAttribute('aria-label', 'Play video');
    button.innerHTML = `
      <svg class="shuttle-mark" viewBox="0 0 360 100" aria-hidden="true" focusable="false">
        <path class="shuttle-thread" d="" />
        <g class="shuttle-body">
          <path d="M35 50 C68 34 111 30 151 34 L209 34 C249 30 292 34 325 50 C292 66 249 70 209 66 L151 66 C111 70 68 66 35 50 Z"/>
          <path d="M143 42 C139 42 137 45 137 50 C137 55 139 58 143 58 L217 58 C221 58 223 55 223 50 C223 45 221 42 217 42 Z"/>
          <path d="M132 44 L143 44 M132 56 L143 56 M217 44 L228 44 M217 56 L228 56"/>
          <path d="M148 42 L148 58 M155 41 L155 59 M162 41 L162 59 M169 41 L169 59 M176 41 L176 59 M183 41 L183 59 M190 41 L190 59 M197 41 L197 59 M204 41 L204 59 M211 42 L211 58"/>
          <path d="M143 50 H217"/>
        </g>
      </svg>`;
    return button;
  }

  function travelLimit(node, svg) {
    const rect = svg.getBoundingClientRect();
    const scale = 360 / rect.width;
    return (node.clientWidth / 2 + rect.width / 2 + 12) * scale;
  }

  function animate(button, node, from, to, withThread, duration) {
    const body = button.querySelector('.shuttle-body');
    const thread = button.querySelector('.shuttle-thread');
    const svg = button.querySelector('.shuttle-mark');
    if (button._raf) cancelAnimationFrame(button._raf);

    const start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    const sign = to >= from ? 1 : -1;

    function draw(now) {
      const t = Math.min(1, (now - start) / duration);
      const x = from + (to - from) * ease(t);
      button._x = x;
      body.setAttribute('transform', 'translate(' + x + ' 0)');

      if (withThread) {
        const rect = svg.getBoundingClientRect();
        const scale = 360 / rect.width;
        const limit = travelLimit(node, svg);
        const trailingDirection = sign > 0 ? -1 : 1;
        const available = Math.max(0, (limit - Math.abs(x)) / scale);
        const length = Math.min(node.clientWidth * .48, Math.max(0, available));
        const endX = 180 + x + trailingDirection * length * scale;
        const bend = Math.min(16 * scale, length * scale * .055);
        const control1 = 180 + x + trailingDirection * length * scale * .32;
        const control2 = 180 + x + trailingDirection * length * scale * .72;
        thread.setAttribute('d', 'M ' + (180 + x) + ' 58 C ' + control1 + ' ' + (58 + bend) + ', ' + control2 + ' ' + (58 + bend) + ', ' + endX + ' 58');
        thread.style.opacity = length > 3 ? '1' : '0';
      } else {
        thread.setAttribute('d', '');
        thread.style.opacity = '0';
      }

      if (t < 1) {
        button._raf = requestAnimationFrame(draw);
      } else {
        button._raf = null;
        if (to === 0) {
          body.setAttribute('transform', 'translate(0 0)');
          thread.setAttribute('d', '');
          thread.style.opacity = '0';
        }
      }
    }
    button._raf = requestAnimationFrame(draw);
  }

  videoNodes.forEach(function (node) {
    const raw = (node.dataset.videoUrl || '').trim();
    if (!raw) return;

    node.classList.add('is-video');
    const button = createShuttle();
    node.appendChild(button);

    let pageEntered = false;
    let pointerOnImage = false;

    function pageEnter() {
      if (pageEntered) return;
      pageEntered = true;
      const limit = travelLimit(node, button.querySelector('.shuttle-mark'));
      animate(button, node, Number.isFinite(button._x) ? button._x : 0, -limit, true, 850);
    }

    // First actual pointer movement onto the page sends the resting shuttle left.
    window.addEventListener('pointermove', pageEnter, { once: true, passive: true });

    node.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      pageEntered = true;
      pointerOnImage = true;
      const limit = travelLimit(node, button.querySelector('.shuttle-mark'));
      animate(button, node, -limit, limit, true, 1100);
    });

    node.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch' || !pointerOnImage) return;
      pointerOnImage = false;
      animate(button, node, Number.isFinite(button._x) ? button._x : travelLimit(node, button.querySelector('.shuttle-mark')), 0, true, 900);
    });

    node.addEventListener('focusin', function () {
      const limit = travelLimit(node, button.querySelector('.shuttle-mark'));
      animate(button, node, -limit, limit, true, 1100);
    });
    node.addEventListener('focusout', function () {
      animate(button, node, Number.isFinite(button._x) ? button._x : 0, 0, true, 900);
    });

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
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
      node.appendChild(frame);
      button.remove();
    });
  });
})();