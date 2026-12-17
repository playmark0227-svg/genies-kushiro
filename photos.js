(() => {
  const viewer = document.querySelector('#photo-viewer');
  if (!viewer?.showModal) return;

  const links = [...document.querySelectorAll('a.photo')];
  const image = viewer.querySelector('img');
  const title = viewer.querySelector('#photo-title');
  const note = viewer.querySelector('.viewer-note');
  const fullSize = viewer.querySelector('.viewer-original');
  let current = 0;

  function showPhoto(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.alt = link.querySelector('img').alt;
    image.classList.toggle('menu-sheet', link.classList.contains('menu-shot'));
    image.src = link.href;
    title.textContent = link.querySelector('span').textContent;
    note.textContent = link.dataset.note ?? '看板・装飾はAIによるイメージです';
    fullSize.hidden = !link.classList.contains('menu-shot');
    fullSize.href = link.href;
  }

  links.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
      viewer.showModal();
    });
  });

  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showPhoto(current + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
