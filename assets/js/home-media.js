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
          <path class="shuttle-outline" d="M35 50 C68 34 111 30 151 34 L209 34 C249 30 292 34 325 50 C292 66 249 70 209 66 L151 66 C111 70 68 66 35 50 Z"/>
          <path class="shuttle-spool-line" d="M143 42 C139 42 137 45 137 50 C137 55 139 58 143 58 L217 58 C221 58 223 55 223 50 C223 45 221 42 217 42 Z"/>
          <path class="shuttle-spool-cap" d="M132 44 L143 44 M132 56 L143 56 M217 44 L228 44 M217 56 L228 56"/>
          <path class="shuttle-spool" d="M148 42 L148 58 M155 41 L155 59 M162 41 L162 59 M169 41 L169 59 M176 41 L176 59 M183 41 L183 59 M190 41 L190 59 M197 41 L197 59 M204 41 L204 59 M211 42 L211 58"/>
          <path class="shuttle-center" d="M143 50 H217"/>
        </g>
      </svg>`;
    return button;
  }

  function animateShuttle(button, from, to, drawThread, duration) {
    const body = button.querySelector('.shuttle-body');
    const thread = button.querySelector('.shuttle-thread');
    if (button._raf) cancelAnimationFrame(button._raf);
    const start = performance.now();
    const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const p = ease(t);
      const x = from + (to - from) * p;
      button._x = x;
      body.setAttribute('transform', 'translate(' + x + ' 0)');
      if (drawThread) {
        const spoolX = 180 + x;
        const direction = to >= from ? -1 : 1;
        const length = Math.min(205, Math.abs(x - from) * .78 + 2);
        const endX = spoolX + direction * length;
        const bend = direction * Math.min(22, length * .11);
        thread.setAttribute('d', 'M ' + spoolX + ' 58 C ' + (spoolX + direction * length * .28) + ' ' + (58 + bend) + ', ' + (spoolX + direction * length * .72) + ' ' + (58 + bend) + ', ' + endX + ' 58');
        thread.style.opacity = String(Math.min(1, length / 28));
      } else {
        thread.setAttribute('d', '');
        thread.style.opacity = '0';
      }
      if (t < 1) {
        button._raf = requestAnimationFrame(frame);
      } else {
        button._raf = null;
        if (to === 0) {
          body.setAttribute('transform', 'translate(0 0)');
          thread.setAttribute('d', '');
          thread.style.opacity = '0';
        }
      }
    }
    button._raf = requestAnimationFrame(frame);
  }

  videoNodes.forEach(function (node) {
    const raw = (node.dataset.videoUrl || '').trim();
    if (!raw) return;

    node.classList.add('is-video');
    const button = createShuttle();
    let pageEntered = false;
    let hasSwept = false;

    // The shuttle rests in the middle with no loose thread.
    node.appendChild(button);

    function pageEnter() {
      if (pageEntered) return;
      pageEntered = true;
      animateShuttle(button, 0, -460, true, 850);
    }

    window.addEventListener('pointerenter', pageEnter, { once: true });

    node.addEventListener('pointerenter', function () {
      if (!pageEntered) pageEntered = true;
      hasSwept = true;
      animateShuttle(button, -460, 460, true, 1000);
    });

    node.addEventListener('pointerleave', function () {
      if (!hasSwept) return;
      animateShuttle(button, Number.isFinite(button._x) ? button._x : 460, 0, false, 850);
      hasSwept = false;
    });

    node.addEventListener('focusin', function () {
      animateShuttle(button, -460, 460, true, 1000);
    });
    node.addEventListener('focusout', function () {
      animateShuttle(button, 460, 0, false, 850);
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