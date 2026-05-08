// ============================================
//  AI Resume Screener — app.js
//  Powered by Claude (Anthropic)
// ============================================

const CLAUDE_API = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

const state = {
  resumes: [],
  results: [],
  weights: [
    { key: 'skills',       label: 'Technical Skills Match',  value: 35 },
    { key: 'experience',   label: 'Experience & Seniority',  value: 25 },
    { key: 'culture',      label: 'Culture & Soft Skills',   value: 15 },
    { key: 'education',    label: 'Education Background',    value: 15 },
    { key: 'achievements', label: 'Achievements & Impact',   value: 10 },
  ]
};

// ─── TABS ─────────────────────────────────────────────
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
}

document.querySelectorAll('.tab').forEach(t => {
  t.addEventListener('click', () => switchTab(t.dataset.tab));
});

// ─── WEIGHTS ──────────────────────────────────────────
function renderWeights() {
  const c = document.getElementById('weights-container');
  c.innerHTML = state.weights.map((w, i) => `
    <div class="weight-item">
      <div class="weight-label-row">
        <span>${w.label}</span>
        <span>${w.value}%</span>
      </div>
      <input type="range" min="5" max="60" step="5" value="${w.value}"
        oninput="state.weights[${i}].value = parseInt(this.value); renderWeights();" />
    </div>
  `).join('');
}
renderWeights();

// ─── RESUME MANAGEMENT ────────────────────────────────
function updateBadge() {
  const b = document.getElementById('resume-badge');
  b.textContent = state.resumes.length;
  b.style.display = state.resumes.length ? 'inline' : 'none';
}

function renderResumeList() {
  const wrap = document.getElementById('resume-list-wrap');
  const list = document.getElementById('resume-list');
  if (!state.resumes.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  list.innerHTML = state.resumes.map((r, i) => `
    <div class="resume-item">
      <i class="fa-solid fa-file-lines"></i>
      <span class="resume-item-name">${escapeHtml(r.name)}</span>
      <span class="resume-item-meta">${r.text.length} chars</span>
      <button class="remove-btn" onclick="removeResume(${i})" title="Remove">×</button>
    </div>
  `).join('');
  updateBadge();
}

function removeResume(i) {
  state.resumes.splice(i, 1);
  renderResumeList();
}

// Add pasted resume
document.getElementById('add-resume-btn').addEventListener('click', () => {
  const name = document.getElementById('paste-name').value.trim() || 'Candidate ' + (state.resumes.length + 1);
  const text = document.getElementById('paste-resume').value.trim();
  if (!text) { alert('Please paste some resume text first.'); return; }
  state.resumes.push({ name, text });
  document.getElementById('paste-name').value = '';
  document.getElementById('paste-resume').value = '';
  renderResumeList();
});

// File upload
document.getElementById('file-input').addEventListener('change', function () {
  handleFiles(this.files);
  this.value = '';
});

function handleFiles(files) {
  Array.from(files).forEach(f => {
    const reader = new FileReader();
    const name = f.name.replace(/\.[^.]+$/, '');
    if (f.type === 'text/plain') {
      reader.onload = e => { state.resumes.push({ name, text: e.target.result }); renderResumeList(); };
      reader.readAsText(f);
    } else {
      // For PDF/DOCX in a static site we store a placeholder; in a real backend you'd extract text server-side
      state.resumes.push({ name, text: `[File: ${f.name} — ${Math.round(f.size/1024)}KB. Text extraction requires a backend service.]` });
      renderResumeList();
    }
  });
}

// Drag & drop
const dz = document.getElementById('drop-zone');
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag-over'); });
dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('drag-over'); handleFiles(e.dataTransfer.files); });

// ─── ANALYSIS ─────────────────────────────────────────
document.getElementById('analyze-btn').addEventListener('click', analyzeAll);

async function analyzeAll() {
  if (!state.resumes.length) { alert('Please add at least one resume first.'); return; }

  switchTab('results');
  document.getElementById('results-empty').style.display = 'none';
  document.getElementById('results-loading').style.display = 'flex';
  document.getElementById('results-content').style.display = 'none';

  const jd     = document.getElementById('jd').value;
  const title  = document.getElementById('job-title').value;
  const exp    = document.getElementById('exp').value;
  const wText  = state.weights.map(w => `${w.label}: ${w.value}%`).join(', ');
  const rText  = state.resumes.map((r, i) => `RESUME ${i+1} — ${r.name}:\n${r.text}`).join('\n\n---\n\n');

  const prompt = `You are an expert HR analyst and resume screener.

JOB TITLE: ${title}
EXPERIENCE REQUIRED: ${exp}
JOB DESCRIPTION:
${jd}

SCORING WEIGHTS: ${wText}

RESUMES TO ANALYSE:
${rText}

Analyse each resume carefully and return a JSON array ONLY (no markdown fences, no explanation). Each element must have:
{
  "name": "candidate name from the resume heading",
  "overallScore": <weighted integer 0-100>,
  "scores": {
    "skills": <0-100>,
    "experience": <0-100>,
    "culture": <0-100>,
    "education": <0-100>,
    "achievements": <0-100>
  },
  "strengths": ["3 specific strengths"],
  "gaps": ["2-3 specific gaps or missing requirements"],
  "verdict": "One sharp sentence hiring recommendation",
  "feedback": "2-3 sentences of detailed recruiter feedback",
  "recommendation": "Strong Hire" | "Hire" | "Maybe" | "Pass"
}

Sort by overallScore descending. Be honest and critical — not every candidate should score high.`;

  try {
    const res = await fetch(CLAUDE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json();
    const raw = data.content.map(c => c.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    state.results = JSON.parse(clean);
    renderResults();
  } catch (err) {
    document.getElementById('results-loading').style.display = 'none';
    document.getElementById('results-empty').style.display = 'block';
    document.getElementById('results-empty').innerHTML = `
      <i class="fa-solid fa-circle-exclamation" style="color:var(--red)"></i>
      <p>Analysis failed.<br><small style="color:var(--text3)">${err.message}</small></p>`;
  }
}

function renderResults() {
  document.getElementById('results-loading').style.display = 'none';
  document.getElementById('results-content').style.display = 'block';

  const avg   = Math.round(state.results.reduce((s, r) => s + r.overallScore, 0) / state.results.length);
  const top   = state.results[0];
  const hires = state.results.filter(r => ['Strong Hire','Hire'].includes(r.recommendation)).length;

  document.getElementById('metrics-grid').innerHTML = `
    <div class="metric"><div class="metric-val">${state.results.length}</div><div class="metric-lbl">Candidates</div></div>
    <div class="metric"><div class="metric-val">${avg}</div><div class="metric-lbl">Avg Score</div></div>
    <div class="metric"><div class="metric-val">${top ? top.overallScore : '-'}</div><div class="metric-lbl">Top Score</div></div>
    <div class="metric"><div class="metric-val">${hires}</div><div class="metric-lbl">Recommended</div></div>
  `;

  document.getElementById('rankings-list').innerHTML = state.results.map((r, i) => {
    const badgeClass = r.overallScore >= 75 ? 'score-high' : r.overallScore >= 50 ? 'score-mid' : 'score-low';
    const barColor   = r.overallScore >= 75 ? 'var(--green)' : r.overallScore >= 50 ? 'var(--yellow)' : 'var(--red)';

    const scoreBars = state.weights.map(w => `
      <div class="score-bar-wrap">
        <div class="score-bar-label"><span>${w.label}</span><span>${r.scores[w.key]}/100</span></div>
        <div class="score-bar-track">
          <div class="score-bar-fill" style="width:${r.scores[w.key]}%;background:${barColor}"></div>
        </div>
      </div>`).join('');

    const strengthTags = r.strengths.map(s =>
      `<span class="tag tag-green"><i class="fa-solid fa-check" style="font-size:10px"></i>${escapeHtml(s)}</span>`).join('');
    const gapTags = r.gaps.map(g =>
      `<span class="tag tag-red"><i class="fa-solid fa-xmark" style="font-size:10px"></i>${escapeHtml(g)}</span>`).join('');

    return `
    <div class="rank-card" id="rank-${i}" onclick="toggleRank(${i})">
      <div class="rank-header">
        <span class="rank-num">#${i+1}</span>
        <span class="rank-name">${escapeHtml(r.name)}</span>
        <span class="rec-label">${escapeHtml(r.recommendation)}</span>
        <span class="score-badge ${badgeClass}">${r.overallScore}</span>
        <i class="fa-solid fa-chevron-down chevron"></i>
      </div>
      <div class="rank-detail" id="detail-${i}">
        <p class="verdict">"${escapeHtml(r.verdict)}"</p>
        ${scoreBars}
        <div class="tags">${strengthTags}${gapTags}</div>
        <div class="feedback-box">${escapeHtml(r.feedback)}</div>
        <div class="detail-actions">
          <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); askAbout('${escapeHtml(r.name)}')">
            <i class="fa-solid fa-comments"></i> Ask AI about ${escapeHtml(r.name)}
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function toggleRank(i) {
  document.getElementById('rank-' + i).classList.toggle('expanded');
}

// ─── EXPORT CSV ───────────────────────────────────────
document.getElementById('export-btn').addEventListener('click', () => {
  if (!state.results.length) return;
  const headers = ['Rank','Name','Overall Score','Skills','Experience','Culture','Education','Achievements','Recommendation','Verdict'];
  const rows = state.results.map((r, i) => [
    i+1, `"${r.name}"`, r.overallScore,
    r.scores.skills, r.scores.experience, r.scores.culture, r.scores.education, r.scores.achievements,
    r.recommendation, `"${r.verdict}"`
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'resume-screening-results.csv';
  a.click();
});

// ─── Q&A ──────────────────────────────────────────────
function askAbout(name) {
  switchTab('qa');
  document.getElementById('qa-input').value = `Tell me more about ${name} — are they a strong hire?`;
  document.getElementById('qa-input').focus();
}

document.getElementById('qa-send-btn').addEventListener('click', sendQuestion);
document.getElementById('qa-input').addEventListener('keydown', e => { if (e.key === 'Enter') sendQuestion(); });

async function sendQuestion() {
  const inp = document.getElementById('qa-input');
  const q = inp.value.trim();
  if (!q) return;
  inp.value = '';

  const chat = document.getElementById('qa-chat');
  chat.innerHTML += `<div class="qa-msg user-msg"><strong>You:</strong> ${escapeHtml(q)}</div>`;

  const thinkingId = 'thinking-' + Date.now();
  chat.innerHTML += `<div class="qa-msg ai-msg" id="${thinkingId}">
    <div style="display:flex;align-items:center;gap:10px;color:var(--text2)">
      <div class="spinner" style="width:16px;height:16px;border-width:2px"></div> Thinking...
    </div></div>`;
  chat.scrollTop = chat.scrollHeight;

  const title   = document.getElementById('job-title').value;
  const jd      = document.getElementById('jd').value;
  const context = state.results.length
    ? 'Ranked analysis results:\n' + JSON.stringify(state.results, null, 2)
    : 'No analysis run yet. Resumes added:\n' + state.resumes.map(r => r.name + ': ' + r.text.slice(0, 400)).join('\n\n');

  const prompt = `You are an expert HR assistant helping a recruiter hire for: ${title}.

Job Description: ${jd}

${context}

Answer this question helpfully and concisely: ${q}`;

  try {
    const res = await fetch(CLAUDE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 1000, messages: [{ role: 'user', content: prompt }] })
    });
    const data = await res.json();
    const text = data.content.map(c => c.text || '').join('');
    document.getElementById(thinkingId).innerHTML = '<strong>AI:</strong> ' + text.replace(/\n/g, '<br>');
  } catch (err) {
    document.getElementById(thinkingId).innerHTML = `<strong>AI:</strong> Sorry, something went wrong: ${err.message}`;
  }
  chat.scrollTop = chat.scrollHeight;
}

// ─── UTILS ────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
