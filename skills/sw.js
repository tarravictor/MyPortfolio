'use strict';
// Claude Skills service worker: offline copy of the page and every SKILL.md. Same-origin GET only.
const CACHE = 'claude-skills-250f975022';
const SHELL = ["./", "app.css?v=93fdbb05", "app.js?v=93fdbb05", "manifest.webmanifest", "README.md", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "library/SHA256SUMS.txt", "fonts/overpass-latin-400-normal.woff2", "fonts/overpass-latin-600-normal.woff2", "fonts/overpass-latin-700-normal.woff2", "fonts/overpass-mono-latin-400-normal.woff2", "fonts/overpass-mono-latin-600-normal.woff2", "fonts/overpass-mono-latin-700-normal.woff2", "library/frontend-design-SKILL.md", "library/canvas-design-SKILL.md", "library/theme-factory-SKILL.md", "library/algorithmic-art-SKILL.md", "library/slack-gif-creator-SKILL.md", "library/webapp-testing-SKILL.md", "library/web-artifacts-builder-SKILL.md", "library/mcp-builder-SKILL.md", "library/claude-api-SKILL.md", "library/skill-creator-SKILL.md", "library/discernment-nudge-SKILL.md", "library/academy-guide-SKILL.md", "library/internal-comms-SKILL.md", "library/docx-SKILL.md", "library/pdf-SKILL.md", "library/pptx-SKILL.md", "library/xlsx-SKILL.md", "library/brainstorming-SKILL.md", "library/writing-plans-SKILL.md", "library/executing-plans-SKILL.md", "library/subagent-driven-development-SKILL.md", "library/dispatching-parallel-agents-SKILL.md", "library/test-driven-development-SKILL.md", "library/systematic-debugging-SKILL.md", "library/verification-before-completion-SKILL.md", "library/requesting-code-review-SKILL.md", "library/receiving-code-review-SKILL.md", "library/using-git-worktrees-SKILL.md", "library/finishing-a-development-branch-SKILL.md", "library/writing-skills-SKILL.md", "library/using-superpowers-SKILL.md", "library/huggingface-gradio-SKILL.md", "library/huggingface-spaces-SKILL.md", "library/hf-cli-SKILL.md", "library/huggingface-datasets-SKILL.md", "library/huggingface-papers-SKILL.md", "library/transformers-js-SKILL.md", "library/hf-mem-SKILL.md", "library/huggingface-trackio-SKILL.md", "library/exploratory-data-analysis-SKILL.md", "library/statistical-analysis-SKILL.md", "library/matplotlib-SKILL.md", "library/seaborn-SKILL.md", "library/polars-SKILL.md", "library/scikit-learn-SKILL.md", "library/networkx-SKILL.md", "library/sympy-SKILL.md", "library/markitdown-SKILL.md", "library/markdown-mermaid-writing-SKILL.md", "library/citation-management-SKILL.md", "library/literature-review-SKILL.md", "library/scientific-writing-SKILL.md", "library/peer-review-SKILL.md", "library/scientific-brainstorming-SKILL.md", "library/modern-python-SKILL.md", "library/gh-cli-SKILL.md", "library/devcontainer-setup-SKILL.md", "library/property-based-testing-SKILL.md", "library/semgrep-SKILL.md", "library/supply-chain-risk-auditor-SKILL.md"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('claude-skills-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (u.pathname.endsWith('.zip')) return;               // large downloads: always from the network
  if (r.mode === 'navigate') {                           // page: network first, offline fallback
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put('./', c)); } return res; })
      .catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {            // files: cache first, refresh in background
    const net = fetch(r).then(res => { if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; });
    return hit ? (net.catch(() => {}), hit) : net;
  }));
});
