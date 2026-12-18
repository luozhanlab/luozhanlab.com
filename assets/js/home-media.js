(function () {
  const shuttleAsset = '/assets/images/animations/shuttle/shuttle.gif';
  const videoNodes = document.querySelectorAll('.hero-photo[data-video-url], .visual-card__image[data-video-url]');

  function embedUrl(raw) {
    try {
      const url = new URL(raw, window.location.href);
      const host = url.hostname.replace(/^www\./, '');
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

  function replayShuttle(img) {
    if (!img.dataset.ready) return;
    img.src = shuttleAsset + '?play=' + Date.now();
  }

  videoNodes.forEach(function (node) {
    const raw = (node.dataset.videoUrl || '').trim();
    if (!raw) return;

    node.classList.add('is-video');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'media-video-trigger';
    button.setAttribute('aria-label', 'Play video');

    const mark = document.createElement('img');
    mark.alt = '';
    mark.decoding = 'async';
    mark.addEventListener('load', function () {
      mark.dataset.ready = 'true';
      mark.classList.add('is-visible');
    });
    mark.addEventListener('error', function () {
      button.classList.add('is-mark-unavailable');
      button.remove();
    });
    button.appendChild(mark);

    let hasEntered = false;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !hasEntered) {
            hasEntered = true;
            mark.src = shuttleAsset;
            observer.disconnect();
          }
        });
      }, { threshold: 0.35 });
      observer.observe(node);
    } else {
      hasEntered = true;
      mark.src = shuttleAsset;
    }

    button.addEventListener('mouseenter', function () {
      if (hasEntered) replayShuttle(mark);
    });
    button.addEventListener('focus', function () {
      if (hasEntered) replayShuttle(mark);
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

    node.appendChild(button);
  });
})();