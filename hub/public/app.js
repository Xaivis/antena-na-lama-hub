const state = {
  catalog: null,
  activeStageFilter: ''
};

const els = {
  refreshBtn: document.getElementById('refreshBtn'),
  kpiImplemented: document.getElementById('kpiImplemented'),
  kpiOnline: document.getElementById('kpiOnline'),
  kpiPlanned: document.getElementById('kpiPlanned'),
  progressLabel: document.getElementById('progressLabel'),
  progressFill: document.getElementById('progressFill'),
  stagesContainer: document.getElementById('stagesContainer'),
  scopeModal: document.getElementById('scopeModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  modalBadge: document.getElementById('modalBadge'),
  modalTitle: document.getElementById('modalTitle'),
  modalProblem: document.getElementById('modalProblem'),
  modalAi: document.getElementById('modalAi'),
  modalDemo: document.getElementById('modalDemo')
};

function buildAppUrl(port) {
  const host = window.location.hostname || 'localhost';
  const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
  return `${protocol}//${host}:${port}`;
}

function openScopeModal(app) {
  els.modalBadge.textContent =
    app.status === 'ativo' ? `🟢 Etapa Ativa · Porta ${app.port}` : '🚧 Em aberto para implementação';
  els.modalBadge.className = `status-tag ${app.status === 'ativo' ? 'status-online' : 'status-open'}`;
  els.modalTitle.textContent = `${app.emoji} ${app.code} · ${app.name}`;
  els.modalProblem.textContent = app.problem;
  els.modalAi.textContent = app.aiFeature;
  els.modalDemo.textContent = app.demoSummary;
  els.scopeModal.classList.remove('hidden');
}

function renderCatalog() {
  if (!state.catalog) return;
  const { summary, stages } = state.catalog;

  els.kpiImplemented.textContent = String(summary.implemented);
  els.kpiOnline.textContent = String(summary.online);
  els.kpiPlanned.textContent = String(summary.planned);

  const pct = summary.total > 0 ? Math.round((summary.implemented / summary.total) * 100) : 0;
  els.progressLabel.textContent = `${summary.implemented} de ${summary.total} soluções (${pct}%)`;
  els.progressFill.style.width = `${pct}%`;

  const visibleStages = stages.filter(
    (s) => !state.activeStageFilter || s.id === state.activeStageFilter
  );

  els.stagesContainer.innerHTML = visibleStages
    .map((stage) => {
      const cardsHtml = stage.apps
        .map((app) => {
          const isActive = app.status === 'ativo';
          const isOnline = Boolean(app.runtime?.online);
          const aiLabel =
            app.runtime?.aiMode === 'gemini'
              ? ' · 🤖 Gemini'
              : app.runtime?.aiMode === 'fallback'
                ? ' · 🛡️ Fallback'
                : '';

          const statusTag = isActive
            ? `<span class="status-tag ${isOnline ? 'status-online' : 'status-offline'}">${isOnline ? `🟢 Online${aiLabel}` : '⚪ Offline'}</span>`
            : '<span class="status-tag status-open">🚧 Em aberto</span>';

          const coverHtml = isActive && app.previewUrl
            ? `
              <div class="app-cover">
                <img src="${app.previewUrl}" alt="${app.name}" />
                <div class="cover-badges">
                  ${statusTag}
                  <span class="port-tag">:${app.port}</span>
                </div>
              </div>
            `
            : `
              <div class="app-cover-placeholder">
                <span>${app.emoji}</span>
                <div class="cover-badges">
                  ${statusTag}
                  <span class="port-tag">Previsto :${app.port}</span>
                </div>
              </div>
            `;

          const actionsHtml = isActive
            ? `
              <a class="btn btn-primary" href="${buildAppUrl(app.port)}" target="_blank" rel="noopener">
                🚀 Abrir Aplicativo
              </a>
              <button class="btn btn-outline" data-scope-id="${app.id}" type="button">📋 Escopo</button>
            `
            : `
              <button class="btn btn-outline" style="flex:1" data-scope-id="${app.id}" type="button">
                📋 Ver Escopo Planejado
              </button>
            `;

          return `
            <article class="app-card ${isActive ? '' : 'app-card-open'}">
              ${coverHtml}
              <div class="app-body">
                <span class="app-code">Solução ${app.code}</span>
                <h4>${app.emoji} ${app.name}</h4>
                <p class="app-tagline">${app.tagline}</p>
                <p class="app-ai"><strong>IA:</strong> ${app.aiFeature}</p>
                <div class="app-actions">${actionsHtml}</div>
              </div>
            </article>
          `;
        })
        .join('');

      return `
        <section class="stage-section">
          <div class="stage-header">
            <div class="stage-title-group">
              <h3>${stage.name} — ${stage.subtitle}</h3>
              <p class="stage-subtitle">${stage.description}</p>
            </div>
            <span class="stage-badge">${stage.badge}</span>
          </div>
          <div class="apps-grid">${cardsHtml}</div>
        </section>
      `;
    })
    .join('');

  const allApps = stages.flatMap((s) => s.apps);
  els.stagesContainer.querySelectorAll('[data-scope-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = allApps.find((a) => a.id === btn.dataset.scopeId);
      if (found) openScopeModal(found);
    });
  });
}

async function loadCatalog() {
  els.refreshBtn.disabled = true;
  try {
    const res = await fetch('/api/hub/catalog');
    state.catalog = await res.json();
    renderCatalog();
  } finally {
    els.refreshBtn.disabled = false;
  }
}

document.querySelectorAll('[data-stage-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-stage-filter]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.activeStageFilter = btn.dataset.stageFilter;
    renderCatalog();
  });
});

els.refreshBtn.addEventListener('click', loadCatalog);
els.closeModalBtn.addEventListener('click', () => els.scopeModal.classList.add('hidden'));
els.scopeModal.addEventListener('click', (e) => {
  if (e.target === els.scopeModal) els.scopeModal.classList.add('hidden');
});

loadCatalog();
