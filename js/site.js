(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.main-nav');
  const closeMenu = () => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menú');
  };

  menuButton.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 821px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  const showcases = [
    { src: './img/seccion1/01-neon-flex-led.png', alt: 'Neón flexible con diseño de guitarra', title: 'Neón flexible' },
    { src: './img/seccion1/07-caja-acrilica.png', alt: 'Cartel luminoso en caja acrílica', title: 'Caja acrílica iluminada' },
    { src: './img/seccion2/04-fondo-dorado.png', alt: 'Cartel luminoso con fondo dorado', title: 'Terminación dorada' },
    { src: './img/seccion3/1.avif', alt: 'Ejemplo de cartel Pixel LED para exterior', title: 'Pixel LED exterior' }
  ];
  let showcaseIndex = 0;
  const showcaseImage = document.querySelector('#showcase-img');
  const showcaseTitle = document.querySelector('#showcase-title');
  const showcaseCount = document.querySelector('#showcase-count');
  const renderShowcase = () => {
    const item = showcases[showcaseIndex];
    showcaseImage.src = item.src;
    showcaseImage.alt = item.alt;
    showcaseTitle.textContent = item.title;
    showcaseCount.textContent = `${showcaseIndex + 1} / ${showcases.length}`;
  };
  document.querySelector('#showcase-prev').addEventListener('click', () => {
    showcaseIndex = (showcaseIndex + showcases.length - 1) % showcases.length;
    renderShowcase();
  });
  document.querySelector('#showcase-next').addEventListener('click', () => {
    showcaseIndex = (showcaseIndex + 1) % showcases.length;
    renderShowcase();
  });
  document.querySelector('.showcase-controls').hidden = false;

  const cards = [...document.querySelectorAll('.product-card')];
  const toolbar = document.querySelector('.catalog-toolbar');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('.result-count');
  filters.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    cards.forEach(card => { card.hidden = selected !== 'all' && card.dataset.category !== selected; });
    const visible = cards.filter(card => !card.hidden).length;
    count.textContent = `${visible} ${visible === 1 ? 'estilo' : 'estilos'}`;
  }));
  toolbar.hidden = false;

  const dialog = document.querySelector('.lightbox');
  const lightboxImage = dialog.querySelector('.lightbox-image');
  const lightboxTitle = dialog.querySelector('.lightbox-title');
  const lightboxCaption = dialog.querySelector('.lightbox-caption');
  let activeGallery = null;
  let activeIndex = 0;
  let returnFocus = null;

  const renderLightbox = () => {
    if (!activeGallery) return;
    const item = activeGallery.items[activeIndex];
    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt;
    lightboxTitle.textContent = activeGallery.title;
    lightboxCaption.textContent = `Imagen ${activeIndex + 1} de ${activeGallery.items.length}`;
  };
  const moveLightbox = direction => {
    if (!activeGallery) return;
    const length = activeGallery.items.length;
    activeIndex = (activeIndex + direction + length) % length;
    activeGallery.render(activeIndex);
    renderLightbox();
  };

  cards.forEach(card => {
    const link = card.querySelector('.product-image');
    const image = link.querySelector('img');
    const counter = card.querySelector('.gallery-count');
    const items = [...card.querySelectorAll('.gallery-sources a')].map(source => ({
      src: source.getAttribute('href'),
      alt: source.dataset.alt
    }));
    let index = 0;
    const gallery = {
      title: card.dataset.product,
      items,
      render(nextIndex) {
        index = (nextIndex + items.length) % items.length;
        const item = items[index];
        image.src = item.src;
        image.alt = item.alt;
        link.href = item.src;
        link.setAttribute('aria-label', `Ampliar ${item.alt}`);
        counter.textContent = `${index + 1} / ${items.length}`;
      }
    };

    card.querySelector('.gallery-prev').addEventListener('click', () => gallery.render(index - 1));
    card.querySelector('.gallery-next').addEventListener('click', () => gallery.render(index + 1));
    card.querySelector('.gallery-controls').hidden = items.length < 2;

    link.addEventListener('click', event => {
      if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeGallery = gallery;
      activeIndex = index;
      returnFocus = link;
      renderLightbox();
      dialog.showModal();
      document.body.classList.add('dialog-open');
    });
  });

  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-prev').addEventListener('click', () => moveLightbox(-1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => moveLightbox(1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveLightbox(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (returnFocus) returnFocus.focus({ preventScroll: true });
    activeGallery = null;
    returnFocus = null;
  });

  const form = document.querySelector('#quote-form');
  const type = document.querySelector('#quote-type');
  form.hidden = false;
  document.querySelectorAll('[data-quote]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    type.value = link.dataset.quote;
    location.hash = 'cotizar';
    type.focus({ preventScroll: true });
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const lines = ['Hola, quiero consultar por un cartel personalizado.'];
    const fields = [
      ['type', 'Tipo de cartel'],
      ['size', 'Medidas aproximadas'],
      ['place', 'Ubicación'],
      ['details', 'Mi idea']
    ];
    fields.forEach(([key, label]) => {
      const value = String(data.get(key) || '').trim();
      if (value) lines.push(`${label} — ${value}`);
    });
    const url = new URL('https://wa.me/5491130494419');
    url.searchParams.set('text', lines.join('\n'));
    const link = document.createElement('a');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.append(link);
    link.click();
    link.remove();
  });
})();
