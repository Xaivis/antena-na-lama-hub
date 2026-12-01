export async function checkAppHealth(port, { fetchImpl = globalThis.fetch, timeoutMs = 1500 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`http://127.0.0.1:${port}/api/health`, {
      signal: controller.signal
    });
    if (!res.ok) {
      return { online: false, aiMode: null };
    }
    const data = await res.json();
    return {
      online: data?.status === 'ok',
      aiMode: data?.aiMode || null
    };
  } catch {
    return { online: false, aiMode: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function buildLiveCatalog(stages, options = {}) {
  let implemented = 0;
  let planned = 0;
  let onlineCount = 0;

  const enrichedStages = await Promise.all(
    stages.map(async (stage) => {
      const enrichedApps = await Promise.all(
        stage.apps.map(async (app) => {
          if (app.status === 'ativo') {
            implemented += 1;
            const health = await checkAppHealth(app.port, options);
            if (health.online) onlineCount += 1;
            return { ...app, runtime: health };
          }
          planned += 1;
          return { ...app, runtime: { online: false, aiMode: null } };
        })
      );
      return { ...stage, apps: enrichedApps };
    })
  );

  return {
    summary: {
      total: implemented + planned,
      implemented,
      planned,
      online: onlineCount
    },
    stages: enrichedStages
  };
}
