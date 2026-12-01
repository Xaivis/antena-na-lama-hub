const state = {
  meta: null,
  alertsData: null,
  selectedProfile: 'idoso_acamado',
  lastAlert: null
};

const els = {
  homeView: document.getElementById('homeView'),
  sosView: document.getElementById('sosView'),
  guardianView: document.getElementById('guardianView'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  activeAlertPill: document.getElementById('activeAlertPill'),
  kpiAtivos: document.getElementById('kpiAtivos'),
  kpiEmAtendimento: document.getElementById('kpiEmAtendimento'),
  kpiSeguros: document.getElementById('kpiSeguros'),
  homeSosBtn: document.getElementById('homeSosBtn'),
  homeGuardianBtn: document.getElementById('homeGuardianBtn'),
  homeDemoBtn: document.getElementById('homeDemoBtn'),
  sosDemoBtn: document.getElementById('sosDemoBtn'),
  sosForm: document.getElementById('sosForm'),
  residentNameInput: document.getElementById('residentNameInput'),
  areaSelect: document.getElementById('areaSelect'),
  profileButtons: document.getElementById('profileButtons'),
  notesInput: document.getElementById('notesInput'),
  submitSosBtn: document.getElementById('submitSosBtn'),
  checklistEmpty: document.getElementById('checklistEmpty'),
  checklistResult: document.getElementById('checklistResult'),
  planSourceBadge: document.getElementById('planSourceBadge'),
  planShelterTitle: document.getElementById('planShelterTitle'),
  planDistance: document.getElementById('planDistance'),
  planChecklist: document.getElementById('planChecklist'),
  speakChecklistBtn: document.getElementById('speakChecklistBtn'),
  goGuardianFromSosBtn: document.getElementById('goGuardianFromSosBtn'),
  testSirenBtn: document.getElementById('testSirenBtn'),
  refreshAlertsBtn: document.getElementById('refreshAlertsBtn'),
  guardianNameInput: document.getElementById('guardianNameInput'),
  alertsList: document.getElementById('alertsList'),
  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 3400);
}

function playEmergencyTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.28, 0.56].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
      osc.frequency.setValueAtTime(660, ctx.currentTime + offset + 0.12);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.25);
    });
  } catch {
    // Ignora caso áudio esteja bloqueado antes de interação
  }
}

function switchView(view) {
  els.homeView.classList.toggle('hidden', view !== 'home');
  els.sosView.classList.toggle('hidden', view !== 'sos');
  els.guardianView.classList.toggle('hidden', view !== 'guardian');
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  if (view === 'guardian') loadAlerts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectProfile(profileId) {
  state.selectedProfile = profileId;
  els.profileButtons.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.profile === profileId);
  });
}

function renderAlerts() {
  if (!state.alertsData) return;
  const { summary, alerts } = state.alertsData;
  els.kpiAtivos.textContent = String(summary.ativos);
  els.kpiEmAtendimento.textContent = String(summary.emAtendimento);
  els.kpiSeguros.textContent = String(summary.seguros);
  els.activeAlertPill.textContent = `🚨 ${summary.ativos} ativo(s)`;

  els.alertsList.innerHTML = alerts
    .map((a) => {
      const statusText = a.status === 'ativo' ? 'SOS Ativo' : a.status === 'em_atendimento' ? 'Em Evacuação' : 'Seguro no Abrigo';
      let btnHtml = '';
      if (a.status === 'ativo') {
        btnHtml = `<button class="btn btn-sos btn-sm" data-accept-id="${a.id}" type="button">🏃 Estou Indo Ajudar</button>`;
      } else if (a.status === 'em_atendimento') {
        btnHtml = `<button class="btn btn-primary btn-sm" data-complete-id="${a.id}" type="button">✅ Chegou ao Abrigo Seguro</button>`;
      } else {
        btnHtml = `<span class="subtext">✅ Evacuado com apoio de ${a.guardianName || 'Guardião'}</span>`;
      }

      return `
        <article class="alert-card status-${a.status}">
          <div class="alert-top">
            <strong>${a.profileEmoji} ${a.residentName}</strong>
            <span class="status-pill pill-${a.status}">${statusText}</span>
          </div>
          <p class="subtext">📍 ${a.areaName} · 📏 ~${a.plan?.estimatedDistanceMeters || 80}m</p>
          <p class="subtext">🏫 Abrigo: <strong>${a.plan?.recommendedShelter || ''}</strong></p>
          <p style="margin:0;font-size:0.85rem;">${a.plan?.guardianBriefing || ''}</p>
          <div>${btnHtml}</div>
        </article>
      `;
    })
    .join('');

  els.alertsList.querySelectorAll('[data-accept-id]').forEach((b) => {
    b.addEventListener('click', () => acceptAlert(b.dataset.acceptId));
  });
  els.alertsList.querySelectorAll('[data-complete-id]').forEach((b) => {
    b.addEventListener('click', () => completeAlert(b.dataset.completeId));
  });
}

function renderChecklist(alert) {
  state.lastAlert = alert;
  els.checklistEmpty.classList.add('hidden');
  els.checklistResult.classList.remove('hidden');

  els.planSourceBadge.textContent = alert.plan.source === 'gemini' ? '🤖 IA Gemini' : '🛡️ Fallback Seguro';
  els.planShelterTitle.textContent = `🏫 Destino: ${alert.plan.recommendedShelter}`;
  els.planDistance.textContent = `Guardiões acionados a ~${alert.plan.estimatedDistanceMeters}m · ${alert.plan.guardiansNeeded} voluntário(s) recomendados`;
  els.planChecklist.innerHTML = (alert.plan.checklist60s || []).map((item) => `<li>${item}</li>`).join('');
}

async function loadMetaAndAlerts() {
  const res = await fetch('/api/meta');
  state.meta = await res.json();

  els.areaSelect.innerHTML = state.meta.areas
    .map((a) => `<option value="${a.name}">${a.name} → ${a.shelter}</option>`)
    .join('');

  els.profileButtons.innerHTML = state.meta.profiles
    .map(
      (p, i) => `<button type="button" class="hint-btn ${i === 0 ? 'selected' : ''}" data-profile="${p.id}">${p.emoji} ${p.label}</button>`
    )
    .join('');

  els.profileButtons.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectProfile(btn.dataset.profile));
  });

  await loadAlerts();
}

async function loadAlerts() {
  const res = await fetch('/api/alerts');
  state.alertsData = await res.json();
  renderAlerts();
}

async function acceptAlert(id) {
  const guardianName = els.guardianNameInput.value.trim() || 'Guardião Voluntário';
  const res = await fetch(`/api/alerts/${id}/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guardianName })
  });
  if (res.ok) {
    showToast('🏃 Você assumiu o resgate! A família foi avisada.');
    await loadAlerts();
  }
}

async function completeAlert(id) {
  const res = await fetch(`/api/alerts/${id}/complete`, { method: 'POST' });
  if (res.ok) {
    showToast('✅ Família em segurança no abrigo!');
    await loadAlerts();
  }
}

function fillDemoSos() {
  els.residentNameInput.value = 'Dona Maria (Escadaria da UR-2)';
  els.notesInput.value = 'Idosa com remédio de hipertensão contínuo; água começando a descer na barreira.';
  selectProfile('idoso_acamado');
  switchView('sos');
  showToast('🎬 Demo preenchida! Aperte o botão vermelho SOS.');
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
els.brandHomeBtn.addEventListener('click', () => switchView('home'));
els.homeSosBtn.addEventListener('click', () => switchView('sos'));
els.homeGuardianBtn.addEventListener('click', () => switchView('guardian'));
els.homeDemoBtn.addEventListener('click', fillDemoSos);
els.sosDemoBtn.addEventListener('click', fillDemoSos);
els.goGuardianFromSosBtn.addEventListener('click', () => switchView('guardian'));

document.querySelectorAll('[data-profile-shortcut]').forEach((card) => {
  card.addEventListener('click', () => {
    selectProfile(card.dataset.profileShortcut);
    switchView('sos');
  });
});

els.sosForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.submitSosBtn.disabled = true;
  els.submitSosBtn.textContent = '⏳ Gerando Checklist 60s & Acionando Guardiões...';

  try {
    const res = await fetch('/api/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        residentName: els.residentNameInput.value.trim(),
        areaName: els.areaSelect.value,
        profileId: state.selectedProfile,
        notes: els.notesInput.value.trim()
      })
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.details?.[0] || data.error || 'Erro ao acionar SOS.');
      return;
    }

    playEmergencyTone();
    renderChecklist(data.alert);
    await loadAlerts();
    showToast('🚨 SOS disparado! Guardiões num raio de 150m alertados!');
  } finally {
    els.submitSosBtn.disabled = false;
    els.submitSosBtn.textContent = '🆘 DISPARAR SOS EVACUAÇÃO AGORA';
  }
});

els.speakChecklistBtn.addEventListener('click', () => {
  if (!state.lastAlert?.plan?.voiceScript || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(state.lastAlert.plan.voiceScript);
  u.lang = 'pt-BR';
  window.speechSynthesis.speak(u);
});

els.testSirenBtn.addEventListener('click', () => {
  playEmergencyTone();
  showToast('🔔 Alarme sonoro do Guardião testado!');
});

els.refreshAlertsBtn.addEventListener('click', async () => {
  await loadAlerts();
  showToast('🔄 Chamados atualizados!');
});

loadMetaAndAlerts();
