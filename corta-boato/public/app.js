const state = {
  demos: [],
  bulletin: null,
  checksData: null,
  draftImageBase64: '',
  lastResult: null
};

const els = {
  homeView: document.getElementById('homeView'),
  verifyView: document.getElementById('verifyView'),
  bulletinView: document.getElementById('bulletinView'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  homeVerifyBtn: document.getElementById('homeVerifyBtn'),
  homeBulletinBtn: document.getElementById('homeBulletinBtn'),
  kpiFalsos: document.getElementById('kpiFalsos'),
  kpiAntigos: document.getElementById('kpiAntigos'),
  kpiConfirmados: document.getElementById('kpiConfirmados'),
  homeDemoGrid: document.getElementById('homeDemoGrid'),
  verifyForm: document.getElementById('verifyForm'),
  claimText: document.getElementById('claimText'),
  claimImage: document.getElementById('claimImage'),
  imagePreview: document.getElementById('imagePreview'),
  verifyDemoButtons: document.getElementById('verifyDemoButtons'),
  submitVerifyBtn: document.getElementById('submitVerifyBtn'),
  resultEmpty: document.getElementById('resultEmpty'),
  resultBox: document.getElementById('resultBox'),
  verdictBanner: document.getElementById('verdictBanner'),
  verdictBadge: document.getElementById('verdictBadge'),
  verdictSource: document.getElementById('verdictSource'),
  verdictTitle: document.getElementById('verdictTitle'),
  verdictExplanation: document.getElementById('verdictExplanation'),
  verdictGuidance: document.getElementById('verdictGuidance'),
  speakVerdictBtn: document.getElementById('speakVerdictBtn'),
  whatsappShareBtn: document.getElementById('whatsappShareBtn'),
  checksHistory: document.getElementById('checksHistory'),
  bulletinUpdated: document.getElementById('bulletinUpdated'),
  bulletinRain: document.getElementById('bulletinRain'),
  bulletinTide: document.getElementById('bulletinTide'),
  bulletinInfra: document.getElementById('bulletinInfra'),
  bulletinChannels: document.getElementById('bulletinChannels'),
  toast: document.getElementById('toast')
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 3400);
}

function switchView(view) {
  els.homeView.classList.toggle('hidden', view !== 'home');
  els.verifyView.classList.toggle('hidden', view !== 'verify');
  els.bulletinView.classList.toggle('hidden', view !== 'bulletin');
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderResult(result) {
  state.lastResult = result;
  els.resultEmpty.classList.add('hidden');
  els.resultBox.classList.remove('hidden');

  els.verdictBanner.className = `verdict-banner verdict-${result.verdict}`;
  els.verdictBadge.textContent = result.badge;
  els.verdictSource.textContent = result.source === 'gemini' ? '🤖 IA Gemini' : '🛡️ Fallback Seguro';
  els.verdictTitle.textContent = result.title;
  els.verdictExplanation.textContent = result.explanation;
  els.verdictGuidance.textContent = result.guidance;
}

function renderChecks() {
  if (!state.checksData) return;
  const { summary, checks } = state.checksData;
  els.kpiFalsos.textContent = String(summary.falsos);
  els.kpiAntigos.textContent = String(summary.antigos);
  els.kpiConfirmados.textContent = String(summary.confirmados);

  els.checksHistory.innerHTML = checks
    .map(
      (c) => `
      <article class="history-item">
        <strong>${c.result?.badge || ''}</strong>
        <p>"${c.text}"</p>
      </article>
    `
    )
    .join('');
}

async function runVerification(text, imageBase64 = '') {
  els.submitVerifyBtn.disabled = true;
  els.submitVerifyBtn.textContent = '⏳ Cruzando com APAC / Defesa Civil...';
  try {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, imageBase64, mediaType: imageBase64 ? 'imagem' : 'texto' })
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.details?.[0] || data.error || 'Erro ao verificar.');
      return;
    }
    renderResult(data.check.result);
    await loadChecks();
    showToast(`Verificação concluída: ${data.check.result.badge}`);
  } finally {
    els.submitVerifyBtn.disabled = false;
    els.submitVerifyBtn.textContent = '🛡️ Verificar com IA & Dados Oficiais';
  }
}

async function loadBulletinAndChecks() {
  const bRes = await fetch('/api/bulletin');
  const bData = await bRes.json();
  state.bulletin = bData.bulletin;
  state.demos = bData.demos;

  els.bulletinUpdated.textContent = state.bulletin.updatedAt;
  els.bulletinRain.textContent = `${state.bulletin.rainStatus.level} — ${state.bulletin.rainStatus.accumulated24h}. ${state.bulletin.rainStatus.summary}`;
  els.bulletinTide.textContent = `${state.bulletin.tideStatus.nextHighTide}. ${state.bulletin.tideStatus.risk}`;
  els.bulletinInfra.innerHTML = state.bulletin.infrastructureStatus.map((s) => `<li>${s}</li>`).join('');
  els.bulletinChannels.innerHTML = state.bulletin.officialChannels.map((s) => `<li>${s}</li>`).join('');

  els.homeDemoGrid.innerHTML = state.demos
    .map(
      (d) => `
      <button class="demo-card" data-demo-id="${d.id}" type="button">
        <strong>${d.label}</strong>
        <p>"${d.text}"</p>
      </button>
    `
    )
    .join('');

  els.verifyDemoButtons.innerHTML = state.demos
    .map((d) => `<button class="demo-chip" data-demo-id="${d.id}" type="button">${d.label}</button>`)
    .join('');

  document.querySelectorAll('[data-demo-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const demo = state.demos.find((d) => d.id === btn.dataset.demoId);
      if (!demo) return;
      els.claimText.value = demo.text;
      switchView('verify');
      runVerification(demo.text, '');
    });
  });

  await loadChecks();
}

async function loadChecks() {
  const res = await fetch('/api/checks');
  state.checksData = await res.json();
  renderChecks();
}

document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
els.brandHomeBtn.addEventListener('click', () => switchView('home'));
els.homeVerifyBtn.addEventListener('click', () => switchView('verify'));
els.homeBulletinBtn.addEventListener('click', () => switchView('bulletin'));

els.claimImage.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.draftImageBase64 = reader.result;
    els.imagePreview.src = state.draftImageBase64;
    els.imagePreview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

els.verifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  runVerification(els.claimText.value.trim(), state.draftImageBase64);
});

els.speakVerdictBtn.addEventListener('click', () => {
  if (!state.lastResult || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${state.lastResult.badge}. ${state.lastResult.explanation} ${state.lastResult.guidance}`);
  u.lang = 'pt-BR';
  window.speechSynthesis.speak(u);
});

els.whatsappShareBtn.addEventListener('click', () => {
  if (!state.lastResult?.whatsappShareText) return;
  window.open(`https://wa.me/?text=${encodeURIComponent(state.lastResult.whatsappShareText)}`, '_blank', 'noopener');
});

loadBulletinAndChecks();
