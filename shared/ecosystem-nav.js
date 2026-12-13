(function initEcosystemNav() {
  const HUB_ICON_URL = '/shared/hub-icon.svg';

  const HUB_ITEM = {
    id: 'hub',
    name: 'Hub · Antena na Lama',
    subtitle: 'Voltar ao painel central',
    iconUrl: HUB_ICON_URL,
    port: 3000
  };

  const STAGES = [
    {
      title: 'Etapa 1 · Prévia (Prevenir)',
      apps: [
        {
          id: 'manguevivo',
          code: '1.1',
          name: 'MangueVivo',
          subtitle: 'Sentinela dos Canais e Mangues',
          emoji: '🦀',
          port: 3015
        },
        {
          id: 'ecotroca',
          code: '1.2',
          name: 'EcoTroca nos Canais',
          subtitle: 'Economia Circular + IA',
          emoji: '♻️',
          port: 3016
        }
      ]
    },
    {
      title: 'Etapa 2 · Durante (Proteger)',
      apps: [
        {
          id: 'salva-vizinho',
          code: '2.1',
          name: 'Salva-Vizinho IA',
          subtitle: 'Evacuação Assistida (150m)',
          emoji: '🆘',
          port: 3017
        },
        {
          id: 'corta-boato',
          code: '2.2',
          name: 'Corta-Boato Climático',
          subtitle: 'Fato vs. Boato na RMR',
          emoji: '🛡️',
          port: 3018
        }
      ]
    },
    {
      title: 'Etapa 3 · Depois (Recuperar)',
      apps: [
        {
          id: 'adote-recomeco',
          code: '3.1',
          name: 'Adote um Recomeço',
          subtitle: 'Doação Verificada por IA',
          emoji: '🤝',
          port: 3019
        }
      ]
    }
  ];

  function buildUrl(port) {
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    const hostname = window.location.hostname || 'localhost';
    return `${protocol}//${hostname}:${port}`;
  }

  function detectCurrentAppId() {
    const explicit = document.body?.dataset?.ecoApp;
    if (explicit) return explicit;

    const currentPort = Number(window.location.port);
    if (currentPort === HUB_ITEM.port) return HUB_ITEM.id;

    for (const stage of STAGES) {
      for (const app of stage.apps) {
        if (app.port === currentPort) return app.id;
      }
    }
    return '';
  }

  function renderNavLink(item, isCurrent, extraClass = '') {
    const badge = isCurrent ? 'Atual' : `:${item.port}`;
    const title = item.code ? `${item.code} · ${item.name}` : item.name;
    const classes = ['eco-nav-link', extraClass, isCurrent ? 'is-active' : '']
      .filter(Boolean)
      .join(' ');

    const visualHtml = item.iconUrl
      ? `<img src="${item.iconUrl}" alt="" class="eco-icon-img" />`
      : item.emoji;

    return `
      <a
        class="${classes}"
        href="${buildUrl(item.port)}"
        ${isCurrent ? 'aria-current="page"' : ''}
      >
        <span class="eco-nav-emoji${item.iconUrl ? ' is-img' : ''}" aria-hidden="true">${visualHtml}</span>
        <span class="eco-nav-text">
          <span class="eco-nav-title">${title}</span>
          <span class="eco-nav-sub">${item.subtitle}</span>
        </span>
        <span class="eco-nav-badge">${badge}</span>
      </a>
    `;
  }

  function mount() {
    const topbar = document.querySelector('header.topbar');
    if (!topbar || document.getElementById('ecoMenuBtn')) return;

    const currentAppId = detectCurrentAppId();

    const menuBtn = document.createElement('button');
    menuBtn.id = 'ecoMenuBtn';
    menuBtn.type = 'button';
    menuBtn.className = 'eco-menu-btn';
    menuBtn.setAttribute('aria-label', 'Abrir menu de projetos Antena na Lama');
    menuBtn.setAttribute('aria-controls', 'ecoNavDrawer');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.title = 'Trocar de aplicativo / Voltar ao Hub';
    menuBtn.innerHTML = `
      <span class="eco-menu-icon" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </span>
    `;

    const brand = topbar.querySelector('.brand');
    if (brand) {
      const leftWrap = document.createElement('div');
      leftWrap.className = 'eco-topbar-left';
      brand.parentNode.insertBefore(leftWrap, brand);
      leftWrap.appendChild(menuBtn);
      leftWrap.appendChild(brand);
    } else {
      topbar.prepend(menuBtn);
    }

    const backdrop = document.createElement('div');
    backdrop.id = 'ecoNavBackdrop';
    backdrop.className = 'eco-drawer-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const drawer = document.createElement('aside');
    drawer.id = 'ecoNavDrawer';
    drawer.className = 'eco-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Navegação entre aplicativos Antena na Lama');
    drawer.setAttribute('aria-hidden', 'true');

    const stagesHtml = STAGES.map(
      (stage) => `
        <div class="eco-nav-group">
          <span class="eco-nav-group-title">${stage.title}</span>
          ${stage.apps
            .map((app) => renderNavLink(app, app.id === currentAppId))
            .join('')}
        </div>
      `
    ).join('');

    drawer.innerHTML = `
      <div class="eco-drawer-header">
        <div class="eco-drawer-brand">
          <span class="eco-drawer-brand-badge is-img" aria-hidden="true">
            <img src="${HUB_ICON_URL}" alt="" class="eco-icon-img" />
          </span>
          <div>
            <strong>Antena na Lama</strong>
            <span>Ecossistema REC'n'Play 2026</span>
          </div>
        </div>
        <button id="ecoDrawerCloseBtn" class="eco-drawer-close" type="button" aria-label="Fechar menu">✕</button>
      </div>

      <nav class="eco-drawer-body" aria-label="Projetos do ecossistema">
        <div class="eco-nav-group">
          <span class="eco-nav-group-title">Central</span>
          ${renderNavLink(HUB_ITEM, currentAppId === HUB_ITEM.id, 'is-hub')}
        </div>
        ${stagesHtml}
      </nav>

      <div class="eco-drawer-footer">
        Navegue entre o Hub e as 5 soluções no mesmo endereço de rede.
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const closeBtn = drawer.querySelector('#ecoDrawerCloseBtn');

    function openDrawer() {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      document.body.classList.add('eco-drawer-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      backdrop.setAttribute('aria-hidden', 'false');
      drawer.setAttribute('aria-hidden', 'false');
      closeBtn?.focus();
    }

    function closeDrawer() {
      backdrop.classList.remove('is-open');
      drawer.classList.remove('is-open');
      document.body.classList.remove('eco-drawer-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      backdrop.setAttribute('aria-hidden', 'true');
      drawer.setAttribute('aria-hidden', 'true');
      menuBtn.focus();
    }

    menuBtn.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
