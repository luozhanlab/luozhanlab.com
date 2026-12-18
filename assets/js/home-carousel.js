(function () {
  const stage = document.querySelector('.hero-stage');
  if (!stage) return;

  const radios = Array.from(document.querySelectorAll('input[name="home-hero"]'));

  function loadSlideImage(radio) {
    const slide = document.querySelector('.hero-slide--' + (radios.indexOf(radio) + 1));
    const photo = slide && slide.querySelector('.hero-photo[data-image-src]');
    if (!photo || photo.querySelector('img')) return;
    const img = document.createElement('img');
    img.className = 'home-image';
    img.alt = '';
    img.decoding = 'async';
    img.src = photo.dataset.imageSrc;
    photo.appendChild(img);
    photo.removeAttribute('data-image-src');
  }

  radios.forEach(function (radio) {
    radio.addEventListener('change', function () { if (radio.checked) loadSlideImage(radio); });
    if (radio.checked) loadSlideImage(radio);
  });
  if (radios.length < 2) return;

  let startX = 0;
  let startY = 0;
  let tracking = false;

  stage.addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'mouse' || event.target.closest('button, a, label')) return;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
  }, { passive: true });

  stage.addEventListener('pointerup', function (event) {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.25) return;

    const current = Math.max(0, radios.findIndex(function (radio) { return radio.checked; }));
    const next = dx < 0
      ? (current + 1) % radios.length
      : (current - 1 + radios.length) % radios.length;
    radios[next].checked = true;
    radios[next].dispatchEvent(new Event('change', { bubbles: true }));
  }, { passive: true });

  stage.addEventListener('pointercancel', function () { tracking = false; }, { passive: true });
})();