const state = {
  meta: null,
  data: null,
  captureSource: 'live_camera',
  itemHint: 'colchao',
  draftPhotoBase64: ''
};

const els = {
  homeView: document.getElementById('homeView'),
  requestView: document.getElementById('requestView'),
  donateView: document.getElementById('donateView'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  headerFraudPill: document.getElementById('headerFraudPill'),
  kpiVerificados: document.getElementById('kpiVerificados'),
  kpiEntregues: document.getElementById('kpiEntregues'),
  kpiFrauds: document.getElementById('kpiFrauds'),
  homeRequestBtn: document.getElementById('homeRequestBtn'),
  homeDonateBtn: document.getElementById('homeDonateBtn'),
  demoFraudBtn: document.getElementById('demoFraudBtn'),
  demoLiveBtn: document.getElementById('demoLiveBtn'),
  formDemoFraudBtn: document.getElementById('formDemoFraudBtn'),
  formDemoLiveBtn: document.getElementById('formDemoLiveBtn'),
  requestForm: document.getElementById('requestForm'),
  familyNameInput: document.getElementById('familyNameInput'),
  zoneSelect: document.getElementById('zoneSelect'),
  srcLiveBtn: document.getElementById('srcLiveBtn'),
  srcGalleryBtn: document.getElementById('srcGalleryBtn'),
  lossPhotoInput: document.getElementById('lossPhotoInput'),
  lossPreview: document.getElementById('lossPreview'),
  itemButtons: document.getElementById('itemButtons'),
  notesInput: document.getElementById('notesInput'),
  submitRequestBtn: document.getElementById('submitRequestBtn'),
  auditEmpty: document.getElementById('auditEmpty'),
  auditBlocked: document.getElementById('auditBlocked'),
  blockedMessage: document.getElementById('blockedMessage'),
  auditApproved: document.getElementById('auditApproved'),
  approvedSeal: document.getElementById('approvedSeal'),
  approvedSource: document.getElementById('approvedSource'),
  approvedOng: document.getElementById('approvedOng'),
  approvedSummary: document.getElementById('approvedSummary'),
  approvedItems: document.getElementById('approvedItems'),
  goDonateAfterApproveBtn: document.getElementById('goDonateAfterApproveBtn'),
  refreshDonateBtn: document.getElementById('refreshDonateBtn'),
  donorNameInput: document.getElementById('donorNameInput'),
  requestsList: document.getElementById('requestsList'),
  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 3500);
}

function switchView(view) {
  els.homeView.classList.toggle('hidden', view !== 'home');
  els.requestView.classList.toggle('hidden', view !== 'request');
  els.donateView.classList.toggle('hidden', view !== 'donate');
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  if (view === 'donate') loadRequests();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setCaptureSource(src) {
  state.captureSource = src;
  els.srcLiveBtn.classList.toggle('selected', src === 'live_camera');
  els.srcGalleryBtn.classList.toggle('selected', src === 'gallery');
}

function generateLiveDemoImage(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 220, 640, 140);
  // Colchão atingido por água
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(110, 175, 420, 95);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(110, 235, 420, 35);
  ctx.fillStyle = 'rgba(15, 41, 37, 0.88)';
  ctx.fillRect(0, 304, 640, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  // Timestamp garante hash único para demo ao vivo
  ctx.fillText(`${label} · ${new Date().toLocaleTimeString('pt-BR')}`, 18, 338);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function renderData() {
  if (!state.data) return;
  const { summary, requests } = state.data;
  els.kpiVerificados.textContent = String(summary.verificados + summary.emAtendimento);
  els.kpiEntregues.textContent = String(summary.entregues);
  els.kpiFrauds.textContent = String(summary.blockedFrauds);
  els.headerFraudPill.textContent = `🛡️ ${summary.blockedFrauds} fraude(s) barrada(s)`;

  els.requestsList.innerHTML = requests
    .map((r) => {
      const statusLabel =
        r.status === 'verificado' ? 'Verificado IA' : r.status === 'em_atendimento' ? 'Em Atendimento' : 'Entregue';
      let actionHtml = '';
      if (r.status === 'verificado') {
        actionHtml = `<button class="btn btn-primary btn-sm" data-adopt-id="${r.id}" type="button">🎁 Atender Pedido via ONG</button>`;
      } else if (r.status === 'em_atendimento') {
        actionHtml = `<button class="btn btn-accent btn-sm" data-deliver-id="${r.id}" type="button">📸 Confirmar Entrega (Fechar Ciclo)</button>`;
      } else {
        actionHtml = `<span class="subtext">✅ Entregue por ${r.donorName || 'Rede Solidária'}</span>`;
      }

      return `
        <article class="req-card">
          <div class="req-top">
            <strong>${r.familyName}</strong>
            <span class="status-pill pill-${r.status}">${statusLabel}</span>
          </div>
          <span class="seal-pill" style="align-self:flex-start">${r.audit?.seal || '🟢 Verificado'}</span>
          <p class="subtext">📍 ${r.neighborhood} · 🏛️ ${r.audit?.matchedOng || ''}</p>
          <p style="margin:0;font-size:0.84rem">${r.audit?.summary || ''}</p>
          <div class="items-chips" style="margin-bottom:4px">
            ${(r.audit?.detectedItems || []).map((i) => `<span class="item-chip">${i}</span>`).join('')}
          </div>
          <div>${actionHtml}</div>
        </article>
      `;
    })
    .join('');

  els.requestsList.querySelectorAll('[data-adopt-id]').forEach((b) => {
    b.addEventListener('click', () => adoptRequest(b.dataset.adoptId));
  });
  els.requestsList.querySelectorAll('[data-deliver-id]').forEach((b) => {
    b.addEventListener('click', () => deliverRequest(b.dataset.deliverId));
  });
}

async function submitRequestPayload() {
  els.submitRequestBtn.disabled = true;
  els.submitRequestBtn.textContent = '⏳ Executando Tripla Auditoria Antifraude...';
  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        familyName: els.familyNameInput.value.trim(),
        neighborhood: els.zoneSelect.value,
        imageBase64: state.draftPhotoBase64,
        captureSource: state.captureSource,
        itemHint: state.itemHint,
        notes: els.notesInput.value.trim()
      })
    });
    const data = await res.json();

    els.auditEmpty.classList.add('hidden');
    if (res.status === 422 && data.blocked) {
      els.auditApproved.classList.add('hidden');
      els.auditBlocked.classList.remove('hidden');
      els.blockedMessage.textContent = data.error;
      showToast('🚫 Tentativa bloqueada pelo Antifraude!');
      await loadRequests();
      return;
    }

    if (!res.ok) {
      showToast(data.error || 'Erro ao validar pedido.');
      return;
    }

    const req = data.request;
    els.auditBlocked.classList.add('hidden');
    els.auditApproved.classList.remove('hidden');
    els.approvedSeal.textContent = req.audit.seal;
    els.approvedSource.textContent = req.audit.source === 'gemini' ? '🤖 IA Gemini Vision' : '🛡️ Fallback Seguro';
    els.approvedOng.textContent = `🏛️ Match ONG: ${req.audit.matchedOng} (${req.audit.distanceKm} km)`;
    els.approvedSummary.textContent = req.audit.summary;
    els.approvedItems.innerHTML = (req.audit.detectedItems || []).map((i) => `<span class="item-chip">${i}</span>`).join('');
    showToast('🟢 Pedido aprovado com Selo IA e publicado para ONGs!');
    await loadRequests();
  } finally {
    els.submitRequestBtn.disabled = false;
    els.submitRequestBtn.textContent = '🛡️ Validar com IA & Publicar Pedido';
  }
}

async function adoptRequest(id) {
  const donorName = els.donorNameInput.value.trim() || 'Doador Solidário';
  const res = await fetch(`/api/requests/${id}/adopt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ donorName })
  });
  if (res.ok) {
    showToast('🎁 Pedido assumido! Organize a entrega pela ONG.');
    await loadRequests();
  }
}

async function deliverRequest(id) {
  const res = await fetch(`/api/requests/${id}/deliver`, { method: 'POST' });
  if (res.ok) {
    showToast('✅ Entrega confirmada! Painel de transparência atualizado.');
    await loadRequests();
  }
}

async function loadMetaAndRequests() {
  const res = await fetch('/api/meta');
  state.meta = await res.json();

  els.zoneSelect.innerHTML = state.meta.zones
    .map((z) => `<option value="${z.name}">${z.inFloodZone ? '🌧️ ' : '☀️ '}${z.name}</option>`)
    .join('');

  els.itemButtons.innerHTML = state.meta.items
    .map(
      (i, idx) => `<button type="button" class="hint-btn ${idx === 0 ? 'selected' : ''}" data-item="${i.id}">${i.emoji} ${i.label}</button>`
    )
    .join('');

  els.itemButtons.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.itemButtons.querySelectorAll('.hint-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.itemHint = btn.dataset.item;
    });
  });

  await loadRequests();
}

async function loadRequests() {
  const res = await fetch('/api/requests');
  state.data = await res.json();
  renderData();
}

function runFraudDemo() {
  els.familyNameInput.value = 'Teste Antifraude (Foto Antiga)';
  setCaptureSource('gallery');
  state.draftPhotoBase64 = generateLiveDemoImage('FOTO ANTIGA GALERIA');
  els.lossPreview.src = state.draftPhotoBase64;
  els.lossPreview.classList.remove('hidden');
  switchView('request');
  submitRequestPayload();
}

function runLiveDemo() {
  els.familyNameInput.value = 'Família Mendes (Coque)';
  els.zoneSelect.value = 'Coque / Joana Bezerra';
  setCaptureSource('live_camera');
  state.draftPhotoBase64 = generateLiveDemoImage('CAPTURA AO VIVO · CHEIA ATUAL');
  els.lossPreview.src = state.draftPhotoBase64;
  els.lossPreview.classList.remove('hidden');
  els.notesInput.value = 'Colchão atingido pela cheia da madrugada.';
  switchView('request');
  submitRequestPayload();
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
els.brandHomeBtn.addEventListener('click', () => switchView('home'));
els.homeRequestBtn.addEventListener('click', () => switchView('request'));
els.homeDonateBtn.addEventListener('click', () => switchView('donate'));
els.goDonateAfterApproveBtn.addEventListener('click', () => switchView('donate'));
els.demoFraudBtn.addEventListener('click', runFraudDemo);
els.demoLiveBtn.addEventListener('click', runLiveDemo);
els.formDemoFraudBtn.addEventListener('click', runFraudDemo);
els.formDemoLiveBtn.addEventListener('click', runLiveDemo);
els.srcLiveBtn.addEventListener('click', () => setCaptureSource('live_camera'));
els.srcGalleryBtn.addEventListener('click', () => setCaptureSource('gallery'));

els.lossPhotoInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.draftPhotoBase64 = reader.result;
    els.lossPreview.src = state.draftPhotoBase64;
    els.lossPreview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

els.requestForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.draftPhotoBase64) {
    showToast('Capture uma foto ou use um dos botões de Demo.');
    return;
  }
  submitRequestPayload();
});

els.refreshDonateBtn.addEventListener('click', async () => {
  await loadRequests();
  showToast('🔄 Painel atualizado!');
});

loadMetaAndRequests();
