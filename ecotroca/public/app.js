const state = {
  activeView: 'home',
  meta: null,
  dashboard: null,
  statusFilter: '',
  draftPhotoBase64: '',
  draftLat: -8.0268,
  draftLng: -34.8925,
  draftMaterialHint: 'pet',
  lastResult: null
};

const els = {
  homeView: document.getElementById('homeView'),
  scanView: document.getElementById('scanView'),
  collectorView: document.getElementById('collectorView'),
  walletView: document.getElementById('walletView'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  headerPointsPill: document.getElementById('headerPointsPill'),
  connectionBadge: document.getElementById('connectionBadge'),
  homeScanBtn: document.getElementById('homeScanBtn'),
  homeDemoBtn: document.getElementById('homeDemoBtn'),
  homeCollectorBtn: document.getElementById('homeCollectorBtn'),
  kpiItems: document.getElementById('kpiItems'),
  kpiLiters: document.getElementById('kpiLiters'),
  kpiPoints: document.getElementById('kpiPoints'),
  scanDemoBtn: document.getElementById('scanDemoBtn'),
  scanForm: document.getElementById('scanForm'),
  photoInput: document.getElementById('photoInput'),
  photoPreview: document.getElementById('photoPreview'),
  neighborhoodSelect: document.getElementById('neighborhoodSelect'),
  useGpsBtn: document.getElementById('useGpsBtn'),
  gpsStatus: document.getElementById('gpsStatus'),
  materialHints: document.getElementById('materialHints'),
  residentNameInput: document.getElementById('residentNameInput'),
  notesInput: document.getElementById('notesInput'),
  submitScanBtn: document.getElementById('submitScanBtn'),
  scanResultEmpty: document.getElementById('scanResultEmpty'),
  scanResultContent: document.getElementById('scanResultContent'),
  resultSourceBadge: document.getElementById('resultSourceBadge'),
  resultPointsBadge: document.getElementById('resultPointsBadge'),
  resultHeadline: document.getElementById('resultHeadline'),
  resultSummary: document.getElementById('resultSummary'),
  resultTotalItems: document.getElementById('resultTotalItems'),
  resultWeight: document.getElementById('resultWeight'),
  resultLiters: document.getElementById('resultLiters'),
  resultBreakdown: document.getElementById('resultBreakdown'),
  speakImpactBtn: document.getElementById('speakImpactBtn'),
  goCollectorAfterScanBtn: document.getElementById('goCollectorAfterScanBtn'),
  refreshCollectorBtn: document.getElementById('refreshCollectorBtn'),
  collectorNameInput: document.getElementById('collectorNameInput'),
  collectionsList: document.getElementById('collectionsList'),
  walletBalanceBig: document.getElementById('walletBalanceBig'),
  walletEarnedSub: document.getElementById('walletEarnedSub'),
  walletEarnMoreBtn: document.getElementById('walletEarnMoreBtn'),
  rewardsGrid: document.getElementById('rewardsGrid'),
  vouchersList: document.getElementById('vouchersList'),
  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 3400);
}

function renderConnectionState() {
  const online = navigator.onLine;
  els.connectionBadge.textContent = online ? '● Online' : '● Offline';
  els.connectionBadge.className = `pill ${online ? 'pill-online' : 'pill-offline'}`;
}

function switchView(view) {
  state.activeView = view;
  els.homeView.classList.toggle('hidden', view !== 'home');
  els.scanView.classList.toggle('hidden', view !== 'scan');
  els.collectorView.classList.toggle('hidden', view !== 'collector');
  els.walletView.classList.toggle('hidden', view !== 'wallet');

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  if (view === 'collector' || view === 'wallet') {
    loadDashboard();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectMaterialHint(materialId) {
  state.draftMaterialHint = materialId;
  els.materialHints.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.material === materialId);
  });
}

function generateDemoRecyclablesPhoto() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');

  // Mesa / bancada clara
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 640, 380);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 240, 640, 140);

  // 6 garrafas PET estilizadas
  const petColors = ['#38bdf8', '#22c55e', '#60a5fa', '#4ade80', '#38bdf8', '#22c55e'];
  petColors.forEach((color, idx) => {
    const x = 55 + idx * 62;
    ctx.fillStyle = color;
    ctx.fillRect(x, 120, 38, 130);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(x + 10, 102, 18, 18);
  });

  // 4 latinhas de alumínio
  for (let i = 0; i < 4; i += 1) {
    const x = 445 + (i % 2) * 58;
    const y = i < 2 ? 155 : 215;
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x, y, 42, 52);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, y, 42, 8);
  }

  ctx.fillStyle = 'rgba(15, 41, 37, 0.88)';
  ctx.fillRect(0, 324, 640, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('DEMO PALCO · Lote de Garrafas PET + Latinhas Separadas', 20, 358);

  return canvas.toDataURL('image/jpeg', 0.85);
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderDashboard() {
  if (!state.dashboard) return;
  const { summary, wallet, collections, rewards } = state.dashboard;

  els.kpiItems.textContent = String(summary.totalItemsSaved);
  els.kpiLiters.textContent = `${summary.totalLitersSaved}L`;
  els.kpiPoints.textContent = String(wallet.balancePoints);
  els.headerPointsPill.textContent = `🪙 ${wallet.balancePoints} pts`;

  els.walletBalanceBig.textContent = `${wallet.balancePoints} EcoPontos`;
  els.walletEarnedSub.textContent = `Total acumulado salvando os canais do Recife: ${wallet.totalEarned} pts`;

  // Lista do Colaborador
  const filtered = collections.filter((c) => !state.statusFilter || c.status === state.statusFilter);
  if (filtered.length === 0) {
    els.collectionsList.innerHTML = '<p class="hint">Nenhum chamado com este filtro no momento.</p>';
  } else {
    els.collectionsList.innerHTML = filtered
      .map((c) => {
        const statusLabel =
          c.status === 'pendente' ? 'Pendente' : c.status === 'em_rota' ? 'Em Rota' : 'Coletado';
        const breakdownStr = (c.analysis?.breakdown || [])
          .map((b) => `${b.emoji} ${b.count}x ${b.label}`)
          .join(' · ');

        let actionBtn = '';
        if (c.status === 'pendente') {
          actionBtn = `<button class="btn btn-primary btn-sm" data-accept-id="${c.id}" type="button">🛵 Aceitar Coleta</button>`;
        } else if (c.status === 'em_rota') {
          actionBtn = `<button class="btn btn-accent btn-sm" data-complete-id="${c.id}" type="button">✅ Confirmar Retirada (+15 pts)</button>`;
        } else {
          actionBtn = `<span class="hint">✅ Retirado por ${c.collectorName || 'Cooperativa'}</span>`;
        }

        return `
          <article class="collection-card">
            <div class="collection-top">
              <strong>${c.neighborhood}</strong>
              <span class="status-pill status-${c.status}">${statusLabel}</span>
            </div>
            <p class="collection-meta">👤 ${c.residentName} · 💧 ${c.analysis?.litersSaved || 0}L salvos (~${c.analysis?.estimatedWeightKg || 0} kg)</p>
            <p class="collection-meta">${breakdownStr}</p>
            ${c.notes ? `<p class="collection-meta">💬 "${c.notes}"</p>` : ''}
            <div>${actionBtn}</div>
          </article>
        `;
      })
      .join('');

    els.collectionsList.querySelectorAll('[data-accept-id]').forEach((btn) => {
      btn.addEventListener('click', () => handleAcceptCollection(btn.dataset.acceptId));
    });
    els.collectionsList.querySelectorAll('[data-complete-id]').forEach((btn) => {
      btn.addEventListener('click', () => handleCompleteCollection(btn.dataset.completeId));
    });
  }

  // Catálogo de Recompensas
  els.rewardsGrid.innerHTML = rewards
    .map((r) => {
      const canRedeem = wallet.balancePoints >= r.costPoints;
      return `
        <article class="reward-card">
          <span class="reward-emoji">${r.emoji}</span>
          <h4>${r.title}</h4>
          <p class="reward-partner">${r.partner}</p>
          <p class="reward-desc">${r.description}</p>
          <button
            class="btn ${canRedeem ? 'btn-primary' : 'btn-outline'} btn-sm"
            data-redeem-id="${r.id}"
            type="button"
            ${canRedeem ? '' : 'disabled'}
          >
            ${canRedeem ? `🎟️ Trocar por ${r.costPoints} pts` : `Faltam ${r.costPoints - wallet.balancePoints} pts`}
          </button>
        </article>
      `;
    })
    .join('');

  els.rewardsGrid.querySelectorAll('[data-redeem-id]').forEach((btn) => {
    btn.addEventListener('click', () => handleRedeemReward(btn.dataset.redeemId));
  });

  // Vouchers
  if (!wallet.vouchers || wallet.vouchers.length === 0) {
    els.vouchersList.innerHTML = '<p class="hint">Você ainda não resgatou nenhum voucher. Escolha um benefício acima!</p>';
  } else {
    els.vouchersList.innerHTML = wallet.vouchers
      .map(
        (v) => `
        <article class="voucher-card">
          <span class="voucher-code">${v.code}</span>
          <div><strong>${v.title}</strong></div>
          <p class="collection-meta">${v.partner} · ${v.costPoints} EcoPontos</p>
        </article>
      `
      )
      .join('');
  }
}

function renderScanResult(collection) {
  state.lastResult = collection;
  const a = collection.analysis;
  els.scanResultEmpty.classList.add('hidden');
  els.scanResultContent.classList.remove('hidden');

  els.resultSourceBadge.textContent = a.source === 'gemini' ? '🤖 IA Gemini Vision' : '🛡️ Fallback Seguro';
  els.resultPointsBadge.textContent = `+${a.ecoPoints} EcoPontos`;
  els.resultHeadline.textContent = a.headline;
  els.resultSummary.textContent = a.summary;
  els.resultTotalItems.textContent = String(a.totalItems);
  els.resultWeight.textContent = `${a.estimatedWeightKg} kg`;
  els.resultLiters.textContent = `${a.litersSaved}L`;

  els.resultBreakdown.innerHTML = (a.breakdown || [])
    .map((b) => `<span class="breakdown-chip">${b.emoji} ${b.count}x ${b.label}</span>`)
    .join('');
}

async function loadMetaAndDashboard() {
  const metaRes = await fetch('/api/meta');
  state.meta = await metaRes.json();

  els.neighborhoodSelect.innerHTML = state.meta.neighborhoods
    .map(
      (n, idx) =>
        `<option value="${n.name}" data-lat="${n.lat}" data-lng="${n.lng}" ${idx === 0 ? 'selected' : ''}>${n.name} (${n.canal})</option>`
    )
    .join('');

  const first = state.meta.neighborhoods[0];
  state.draftLat = first.lat;
  state.draftLng = first.lng;

  els.materialHints.innerHTML = state.meta.materials
    .map(
      (m, idx) => `
      <button type="button" class="hint-btn ${idx === 0 ? 'selected' : ''}" data-material="${m.id}">
        ${m.emoji} ${m.label}
      </button>
    `
    )
    .join('');

  els.materialHints.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectMaterialHint(btn.dataset.material));
  });

  await loadDashboard();
}

async function loadDashboard() {
  try {
    const res = await fetch('/api/dashboard');
    state.dashboard = await res.json();
    renderDashboard();
  } catch {
    showToast('Sem conexão para atualizar os dados agora.');
  }
}

async function handleAcceptCollection(id) {
  const collectorName = els.collectorNameInput.value.trim() || 'Cooperativa Local Parceira';
  const res = await fetch(`/api/collections/${id}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ collectorName })
  });
  if (res.ok) {
    showToast('🛵 Coleta aceita! Morador notificado.');
    await loadDashboard();
  }
}

async function handleCompleteCollection(id) {
  const res = await fetch(`/api/collections/${id}/complete`, { method: 'POST' });
  if (res.ok) {
    showToast('✅ Retirada concluída! +15 EcoPontos de bônus creditados.');
    await loadDashboard();
  }
}

async function handleRedeemReward(rewardId) {
  const res = await fetch(`/api/rewards/${rewardId}/redeem`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || 'Não foi possível resgatar.');
    return;
  }
  showToast(`🎟️ Voucher ${data.voucher.code} emitido com sucesso!`);
  await loadDashboard();
}

function triggerStageDemo() {
  state.draftPhotoBase64 = generateDemoRecyclablesPhoto();
  els.photoPreview.src = state.draftPhotoBase64;
  els.photoPreview.classList.remove('hidden');
  els.notesInput.value = 'Sacola separada antes da chuva no Canal do Arruda.';
  selectMaterialHint('pet');
  switchView('scan');
  showToast('🎬 Demo Palco pronta: clique em "Contar Recicláveis & Calcular Vazão"!');
}

function bindEvents() {
  window.addEventListener('online', renderConnectionState);
  window.addEventListener('offline', renderConnectionState);

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  els.brandHomeBtn.addEventListener('click', () => switchView('home'));
  els.homeScanBtn.addEventListener('click', () => switchView('scan'));
  els.homeCollectorBtn.addEventListener('click', () => switchView('collector'));
  els.walletEarnMoreBtn.addEventListener('click', () => switchView('scan'));
  els.goCollectorAfterScanBtn.addEventListener('click', () => switchView('collector'));

  els.homeDemoBtn.addEventListener('click', triggerStageDemo);
  els.scanDemoBtn.addEventListener('click', triggerStageDemo);

  document.querySelectorAll('[data-material-shortcut]').forEach((card) => {
    card.addEventListener('click', () => {
      selectMaterialHint(card.dataset.materialShortcut);
      switchView('scan');
    });
  });

  els.photoInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.draftPhotoBase64 = await resizeImageFile(file);
      els.photoPreview.src = state.draftPhotoBase64;
      els.photoPreview.classList.remove('hidden');
    } catch {
      showToast('Não foi possível ler esta imagem.');
    }
  });

  els.neighborhoodSelect.addEventListener('change', () => {
    const opt = els.neighborhoodSelect.selectedOptions[0];
    state.draftLat = Number(opt.dataset.lat);
    state.draftLng = Number(opt.dataset.lng);
    els.gpsStatus.textContent = `Coordenadas de ${opt.value}: (${state.draftLat}, ${state.draftLng})`;
  });

  els.useGpsBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('GPS indisponível. Usando bairro selecionado.');
      return;
    }
    els.gpsStatus.textContent = 'Obtendo GPS...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.draftLat = Number(pos.coords.latitude.toFixed(6));
        state.draftLng = Number(pos.coords.longitude.toFixed(6));
        els.gpsStatus.textContent = `📍 GPS capturado: (${state.draftLat}, ${state.draftLng})`;
      },
      () => {
        els.gpsStatus.textContent = 'GPS negado — usando coordenadas do bairro selecionado.';
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  els.scanForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.draftPhotoBase64) {
      showToast('Tire uma foto ou clique em "🎬 Foto Demo" primeiro.');
      return;
    }

    els.submitScanBtn.disabled = true;
    els.submitScanBtn.textContent = '⏳ IA contando recicláveis...';

    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: state.draftPhotoBase64,
          neighborhood: els.neighborhoodSelect.value,
          lat: state.draftLat,
          lng: state.draftLng,
          materialHint: state.draftMaterialHint,
          residentName: els.residentNameInput.value.trim(),
          notes: els.notesInput.value.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.details?.[0] || data.error || 'Erro ao analisar lote.');
        return;
      }

      renderScanResult(data.collection);
      await loadDashboard();
      showToast(`🪙 +${data.collection.analysis.ecoPoints} EcoPontos creditados e colaboradores acionados!`);
    } catch {
      showToast('Erro de rede ao enviar o lote.');
    } finally {
      els.submitScanBtn.disabled = false;
      els.submitScanBtn.textContent = '🤖 Contar Recicláveis & Calcular Vazão';
    }
  });

  els.speakImpactBtn.addEventListener('click', () => {
    if (!state.lastResult?.analysis?.headline) return;
    if (!('speechSynthesis' in window)) {
      showToast('Leitura em voz alta não suportada neste navegador.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${state.lastResult.analysis.headline} Você ganhou ${state.lastResult.analysis.ecoPoints} EcoPontos!`
    );
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
  });

  els.refreshCollectorBtn.addEventListener('click', async () => {
    await loadDashboard();
    showToast('🔄 Lista de coletas atualizada!');
  });

  document.querySelectorAll('[data-status-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-status-filter]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.statusFilter = chip.dataset.statusFilter;
      renderDashboard();
    });
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
}

renderConnectionState();
bindEvents();
loadMetaAndDashboard();
