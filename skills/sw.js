// Claude Skills service worker
const CACHE = 'claude-skills-61fc41076f';
const SHELL = ["./", "index.html", "manifest.webmanifest", "README.md", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "library/frontend-design-SKILL.md", "library/canvas-design-SKILL.md", "library/theme-factory-SKILL.md", "library/algorithmic-art-SKILL.md", "library/slack-gif-creator-SKILL.md", "library/webapp-testing-SKILL.md", "library/web-artifacts-builder-SKILL.md", "library/mcp-builder-SKILL.md", "library/claude-api-SKILL.md", "library/skill-creator-SKILL.md", "library/discernment-nudge-SKILL.md", "library/academy-guide-SKILL.md", "library/internal-comms-SKILL.md", "library/docx-SKILL.md", "library/pdf-SKILL.md", "library/pptx-SKILL.md", "library/xlsx-SKILL.md", "library/brainstorming-SKILL.md", "library/writing-plans-SKILL.md", "library/executing-plans-SKILL.md", "library/subagent-driven-development-SKILL.md", "library/dispatching-parallel-agents-SKILL.md", "library/test-driven-development-SKILL.md", "library/systematic-debugging-SKILL.md", "library/verification-before-completion-SKILL.md", "library/requesting-code-review-SKILL.md", "library/receiving-code-review-SKILL.md", "library/using-git-worktrees-SKILL.md", "library/finishing-a-development-branch-SKILL.md", "library/writing-skills-SKILL.md", "library/using-superpowers-SKILL.md", "library/huggingface-gradio-SKILL.md", "library/huggingface-spaces-SKILL.md", "library/hf-cli-SKILL.md", "library/huggingface-datasets-SKILL.md", "library/huggingface-papers-SKILL.md", "library/transformers-js-SKILL.md", "library/hf-mem-SKILL.md", "library/huggingface-trackio-SKILL.md", "library/exploratory-data-analysis-SKILL.md", "library/statistical-analysis-SKILL.md", "library/matplotlib-SKILL.md", "library/seaborn-SKILL.md", "library/polars-SKILL.md", "library/scikit-learn-SKILL.md", "library/networkx-SKILL.md", "library/sympy-SKILL.md", "library/markitdown-SKILL.md", "library/markdown-mermaid-writing-SKILL.md", "library/citation-management-SKILL.md", "library/literature-review-SKILL.md", "library/scientific-writing-SKILL.md", "library/peer-review-SKILL.md", "library/scientific-brainstorming-SKILL.md", "library/modern-python-SKILL.md", "library/gh-cli-SKILL.md", "library/devcontainer-setup-SKILL.md", "library/property-based-testing-SKILL.md", "library/semgrep-SKILL.md", "library/supply-chain-risk-auditor-SKILL.md"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('claude-skills-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {  // fonts: cache as you go
    if (/fonts\.(googleapis|gstatic)\.com/.test(u.host)) e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.pathname.endsWith('.zip')) return;  // big downloads go straight to the network
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { caches.open(CACHE).then(c => c.put('index.html', res.clone())); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) caches.open(CACHE).then(c => c.put(r, res.clone())); return res; }).catch(() => hit);
    return hit || net;
  }));
});
