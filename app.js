// ==================== STATE ====================
let state = {
  modules: [],
  notes: [],
  tags: [
    { id: 'exam', name: 'Exam', color: '#ef4444' },
    { id: 'assignment', name: 'Assignment', color: '#f59e0b' },
    { id: 'important', name: 'Important', color: '#8b5cf6' },
    { id: 'revision', name: 'Revision', color: '#06b6d4' },
  ],
  chatHistory: [],
  currentView: 'dashboard',
  selectedNoteId: null,
  activeModuleFilter: null,
};

const MODULE_COLORS = ['#3b82f6','#22c55e','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899','#f97316'];

// ==================== STORAGE ====================
function saveState() {
  localStorage.setItem('studynotes-modules', JSON.stringify(state.modules));
  localStorage.setItem('studynotes-notes', JSON.stringify(state.notes));
  localStorage.setItem('studynotes-chat', JSON.stringify(state.chatHistory));
}

function loadState() {
  try {
    const modules = localStorage.getItem('studynotes-modules');
    const notes = localStorage.getItem('studynotes-notes');
    const chat = localStorage.getItem('studynotes-chat');
    if (modules) state.modules = JSON.parse(modules);
    if (notes) state.notes = JSON.parse(notes);
    if (chat) state.chatHistory = JSON.parse(chat);
  } catch(e) { console.error('Failed to load state:', e); }
}

function uuid() {
  return 'xxxx-xxxx-4xxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  }) + '-' + Date.now().toString(36);
}

// ==================== NAVIGATION ====================
function navigate(view, noteId = null) {
  state.currentView = view;
  state.selectedNoteId = noteId;
  if (view !== 'notes') state.activeModuleFilter = null;
  render();
}

function selectModule(moduleId) {
  state.activeModuleFilter = moduleId;
  state.currentView = 'notes';
  state.selectedNoteId = null;
  render();
}

// ==================== RENDERING ====================
function render() {
  renderSidebar();
  renderContent();
}

function renderSidebar() {
  // Update active nav
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === state.currentView);
  });
  // Module list
  const list = document.getElementById('module-list');
  list.innerHTML = state.modules.map(m => `
    <button onclick="selectModule('${m.id}')" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${state.activeModuleFilter === m.id ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'}">
      <div class="w-3 h-3 rounded-full shrink-0" style="background:${m.color}"></div>
      <span class="truncate">${m.code}</span>
    </button>
  `).join('');
  if (state.modules.length === 0) {
    list.innerHTML = '<p class="px-3 py-2 text-xs text-slate-400">No modules yet</p>';
  }
}

function renderContent() {
  const main = document.getElementById('main-content');
  if (state.selectedNoteId && state.currentView === 'notes') {
    main.innerHTML = renderNoteView();
  } else {
    switch(state.currentView) {
      case 'dashboard': main.innerHTML = renderDashboard(); break;
      case 'notes': main.innerHTML = renderNotesList(); break;
      case 'calendar': main.innerHTML = renderCalendar(); break;
      case 'search': main.innerHTML = renderSearch(); break;
      case 'chat': main.innerHTML = renderChat(); break;
      case 'study': main.innerHTML = renderStudyMode(); break;
      default: main.innerHTML = renderDashboard();
    }
  }
}

// ==================== DASHBOARD ====================
function renderDashboard() {
  const totalNotes = state.notes.length;
  const totalModules = state.modules.length;
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const thisWeek = state.notes.filter(n => new Date(n.date) >= weekAgo).length;
  const pendingTasks = state.notes.reduce((a, n) => a + (n.actionItems || []).filter(i => !i.completed).length, 0);
  const recentNotes = [...state.notes].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const deadlines = state.notes.flatMap(n => (n.actionItems || []).filter(i => !i.completed && i.dueDate).map(i => ({...i, noteTitle: n.title}))).sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);

  return `
    <div class="p-6 max-w-6xl mx-auto">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p class="text-slate-500 mt-1">Welcome back! Here's your study overview.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-xl border border-slate-200 p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-primary-100 rounded-lg"><svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/></svg></div>
            <div><p class="text-2xl font-bold">${totalNotes}</p><p class="text-sm text-slate-500">Total Notes</p></div>
          </div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-green-100 rounded-lg"><svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
            <div><p class="text-2xl font-bold">${thisWeek}</p><p class="text-sm text-slate-500">This Week</p></div>
          </div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-amber-100 rounded-lg"><svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg></div>
            <div><p class="text-2xl font-bold">${pendingTasks}</p><p class="text-sm text-slate-500">Pending Tasks</p></div>
          </div>
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-4">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-violet-100 rounded-lg"><svg class="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
            <div><p class="text-2xl font-bold">${totalModules}</p><p class="text-sm text-slate-500">Modules</p></div>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl border border-slate-200 p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-slate-900">Recent Notes</h2>
            <button onclick="navigate('notes')" class="text-sm text-primary-600 hover:text-primary-700">View all</button>
          </div>
          ${recentNotes.length === 0 ? '<p class="text-slate-400 text-sm py-4 text-center">No notes yet. Create your first note!</p>' :
            recentNotes.map(n => {
              const mod = state.modules.find(m => m.id === n.moduleId);
              return `<button onclick="navigate('notes','${n.id}')" class="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-left">
                <div class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${mod?.color || '#6b7280'}"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-slate-900 truncate">${n.title}</p>
                  <p class="text-xs text-slate-500">${mod?.code || ''} &bull; ${formatDate(n.date)}</p>
                </div>
              </button>`;
            }).join('')}
        </div>
        <div class="bg-white rounded-xl border border-slate-200 p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-slate-900">Upcoming Deadlines</h2>
          </div>
          ${deadlines.length === 0 ? '<p class="text-slate-400 text-sm py-4 text-center">No upcoming deadlines.</p>' :
            deadlines.map(d => `<div class="flex items-start gap-3 p-3 rounded-lg bg-slate-50 mb-2">
              <svg class="w-4 h-4 text-amber-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-slate-900">${d.text}</p>
                <p class="text-xs text-slate-500">Due: ${formatDate(d.dueDate)}</p>
              </div>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 capitalize">${d.type}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

// ==================== NOTES LIST ====================
function renderNotesList() {
  let filtered = state.notes;
  if (state.activeModuleFilter) filtered = filtered.filter(n => n.moduleId === state.activeModuleFilter);
  filtered = filtered.sort((a,b) => new Date(b.date) - new Date(a.date));
  const activeModule = state.modules.find(m => m.id === state.activeModuleFilter);

  // Group by date
  const groups = {};
  filtered.forEach(n => { if (!groups[n.date]) groups[n.date] = []; groups[n.date].push(n); });
  const sortedDates = Object.keys(groups).sort((a,b) => new Date(b) - new Date(a));

  return `
    <div class="p-6 max-w-4xl mx-auto">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">${activeModule ? `${activeModule.code} — ${activeModule.name}` : 'All Notes'}</h1>
          <p class="text-slate-500 mt-1">${filtered.length} ${filtered.length === 1 ? 'note' : 'notes'}</p>
        </div>
        <button onclick="showNoteEditor()" class="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4.5v15m7.5-7.5h-15"/></svg>
          New Note
        </button>
      </div>
      ${filtered.length === 0 ? `
        <div class="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <svg class="w-12 h-12 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/></svg>
          <h3 class="text-lg font-medium text-slate-900 mb-2">No notes yet</h3>
          <p class="text-slate-500 mb-4">Create your first class note to get started.</p>
          <button onclick="showNoteEditor()" class="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium">Create Note</button>
        </div>` :
        sortedDates.map(date => `
          <div class="mb-6">
            <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">${formatDate(date)}</h3>
            <div class="space-y-2">
              ${groups[date].map(note => {
                const mod = state.modules.find(m => m.id === note.moduleId);
                const noteTags = state.tags.filter(t => (note.tags || []).includes(t.id));
                return `<button onclick="navigate('notes','${note.id}')" class="note-card w-full bg-white rounded-xl border border-slate-200 p-4 text-left">
                  <div class="flex items-start justify-between">
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 mb-1">
                        ${mod ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style="background:${mod.color}20;color:${mod.color}">${mod.code}</span>` : ''}
                        <span class="text-xs text-slate-400">Week ${note.weekNumber || ''}</span>
                      </div>
                      <h4 class="font-medium text-slate-900 truncate">${note.title}</h4>
                      <p class="text-sm text-slate-500 mt-1 line-clamp-2">${(note.recap || note.rawContent || '').substring(0, 120)}...</p>
                      ${noteTags.length > 0 ? `<div class="flex gap-1.5 mt-2">${noteTags.map(t => `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style="background:${t.color}20;color:${t.color}">#${t.name}</span>`).join('')}</div>` : ''}
                    </div>
                    <div class="text-right ml-4 shrink-0">
                      <p class="text-xs text-slate-400">${(note.keyPoints || []).length} key points</p>
                      <p class="text-xs text-slate-400">${(note.actionItems || []).filter(a => !a.completed).length} tasks</p>
                    </div>
                  </div>
                </button>`;
              }).join('')}
            </div>
          </div>`).join('')}
    </div>`;
}

// ==================== NOTE VIEW ====================
function renderNoteView() {
  const note = state.notes.find(n => n.id === state.selectedNoteId);
  if (!note) return '<p class="p-6">Note not found.</p>';
  const mod = state.modules.find(m => m.id === note.moduleId);
  const noteTags = state.tags.filter(t => (note.tags || []).includes(t.id));

  return `
    <div class="p-6 max-w-4xl mx-auto">
      <div class="flex items-start justify-between mb-6">
        <div>
          <button onclick="state.selectedNoteId=null;render()" class="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/></svg> Back to notes
          </button>
          <h1 class="text-2xl font-bold text-slate-900">${note.title}</h1>
          <div class="flex items-center gap-3 mt-2">
            ${mod ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style="background:${mod.color}20;color:${mod.color}">${mod.code}</span>` : ''}
            <span class="text-sm text-slate-500">${formatDate(note.date)}</span>
            <span class="text-sm text-slate-500">Week ${note.weekNumber || ''}</span>
          </div>
          ${noteTags.length > 0 ? `<div class="flex gap-2 mt-2">${noteTags.map(t => `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" style="background:${t.color}20;color:${t.color}">#${t.name}</span>`).join('')}</div>` : ''}
        </div>
        <div class="flex gap-2">
          <button onclick="showNoteEditor('${note.id}')" class="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Edit">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/></svg>
          </button>
          <button onclick="deleteNote('${note.id}')" class="p-2 hover:bg-red-50 rounded-lg text-red-500" title="Delete">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
          </button>
        </div>
      </div>

      <!-- Summary Buttons -->
      <div class="bg-white rounded-xl border border-slate-200 p-4 mb-6">
        <div class="flex items-center gap-2 mb-3">
          <svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg>
          <span class="text-sm font-medium text-slate-700">AI Tools</span>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button onclick="showSummary('tldr','${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">TL;DR</button>
          <button onclick="showSummary('detailed','${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">Detailed</button>
          <button onclick="showSummary('exam','${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">Exam Revision</button>
          <button onclick="generateFlashcardsForNote('${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">Flashcards</button>
          <button onclick="generateMCQsForNote('${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">MCQs</button>
          <button onclick="showWhatDidIMiss('${note.id}')" class="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm border border-slate-300">What did I miss?</button>
        </div>
        <div id="ai-output" class="mt-3 hidden"></div>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="flex border-b border-slate-200 overflow-x-auto">
          <button onclick="switchTab('recap')" class="tab-btn active-tab px-4 py-3 text-sm font-medium border-b-2 border-primary-600 text-primary-600" data-tab="recap">Recap</button>
          <button onclick="switchTab('keypoints')" class="tab-btn px-4 py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700" data-tab="keypoints">Key Points</button>
          <button onclick="switchTab('actions')" class="tab-btn px-4 py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700" data-tab="actions">Action Items</button>
          <button onclick="switchTab('terms')" class="tab-btn px-4 py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700" data-tab="terms">Glossary</button>
          <button onclick="switchTab('raw')" class="tab-btn px-4 py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700" data-tab="raw">Raw Notes</button>
        </div>
        <div class="p-5">
          <div id="tab-recap">${note.recap || 'No recap generated yet.'}</div>
          <div id="tab-keypoints" class="hidden">
            ${(note.keyPoints || []).length === 0 ? '<p class="text-sm text-slate-400">No key points extracted.</p>' :
              (note.keyPoints || []).map(kp => `<div class="flex items-start gap-3 p-3 rounded-lg bg-slate-50 mb-2">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${kp.importance === 'high' ? 'bg-red-100 text-red-700' : kp.importance === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}">${kp.importance}</span>
                <p class="text-sm text-slate-700">${kp.text}</p>
              </div>`).join('')}
          </div>
          <div id="tab-actions" class="hidden">
            ${(note.actionItems || []).length === 0 ? '<p class="text-sm text-slate-400">No action items detected.</p>' :
              (note.actionItems || []).map(item => `<div class="flex items-start gap-3 p-3 rounded-lg bg-slate-50 mb-2">
                <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleAction('${note.id}','${item.id}')" class="mt-1 rounded" />
                <div class="flex-1">
                  <p class="text-sm text-slate-700">${item.text}</p>
                  <div class="flex gap-2 mt-1">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 capitalize">${item.type}</span>
                    ${item.dueDate ? `<span class="text-xs text-slate-500">Due: ${formatDate(item.dueDate)}</span>` : ''}
                  </div>
                </div>
              </div>`).join('')}
          </div>
          <div id="tab-terms" class="hidden">
            ${(note.terms || []).length === 0 ? '<p class="text-sm text-slate-400">No terms extracted.</p>' :
              (note.terms || []).map(t => `<div class="p-3 rounded-lg bg-slate-50 mb-2">
                <p class="font-medium text-sm text-slate-900">${t.term}</p>
                <p class="text-sm text-slate-600 mt-1">${t.definition}</p>
              </div>`).join('')}
          </div>
          <div id="tab-raw" class="hidden">
            <pre class="text-sm text-slate-700 whitespace-pre-wrap font-mono bg-slate-50 p-4 rounded-lg">${escapeHtml(note.rawContent)}</pre>
          </div>
        </div>
      </div>

      ${(note.confusingTopics || []).length > 0 ? `
        <div class="bg-white rounded-xl border border-slate-200 p-5 mt-6">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z"/></svg>
            <h3 class="font-medium text-slate-900">Topics to Review</h3>
          </div>
          <div class="space-y-2">${note.confusingTopics.map(t => `<div class="flex items-center gap-2 p-2 bg-amber-50 rounded-lg"><span class="text-sm text-amber-800">&bull; ${t}</span></div>`).join('')}</div>
        </div>` : ''}
    </div>`;
}

function switchTab(tab) {
  document.querySelectorAll('[id^="tab-"]').forEach(el => el.classList.add('hidden'));
  document.getElementById('tab-' + tab)?.classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active-tab', 'border-primary-600', 'text-primary-600');
    btn.classList.add('border-transparent', 'text-slate-500');
  });
  const activeBtn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active-tab', 'border-primary-600', 'text-primary-600');
    activeBtn.classList.remove('border-transparent', 'text-slate-500');
  }
}

// ==================== CALENDAR ====================
function renderCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = (firstDay.getDay() + 6) % 7; // Mon=0
  const daysInMonth = lastDay.getDate();
  const monthName = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  let calendarCells = '';
  for (let i = 0; i < startDay; i++) calendarCells += '<div class="h-12"></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const dayNotes = state.notes.filter(n => n.date === dateStr);
    const isToday = day === now.getDate() && month === now.getMonth();
    calendarCells += `
      <button onclick="showDateNotes('${dateStr}')" class="h-12 rounded-lg flex flex-col items-center justify-center relative ${isToday ? 'bg-primary-50' : 'hover:bg-slate-50'}">
        <span class="text-sm ${isToday ? 'font-bold text-primary-600' : 'text-slate-700'}">${day}</span>
        ${dayNotes.length > 0 ? `<div class="flex gap-0.5 mt-0.5">${dayNotes.slice(0,3).map(n => { const m = state.modules.find(mod => mod.id === n.moduleId); return `<div class="w-1.5 h-1.5 rounded-full" style="background:${m?.color || '#6b7280'}"></div>`; }).join('')}</div>` : ''}
      </button>`;
  }

  // Module progress
  const modProgress = state.modules.map(m => {
    const mNotes = state.notes.filter(n => n.moduleId === m.id);
    const weeks = [...new Set(mNotes.map(n => n.weekNumber))].filter(Boolean).sort((a,b) => a - b);
    return { ...m, noteCount: mNotes.length, weeks };
  });

  return `
    <div class="p-6 max-w-5xl mx-auto">
      <h1 class="text-2xl font-bold text-slate-900 mb-6">Calendar</h1>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h2 class="font-semibold text-slate-900 text-center mb-4">${monthName}</h2>
          <div class="grid grid-cols-7 gap-1 mb-2">
            ${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => `<div class="text-center text-xs font-medium text-slate-400 py-2">${d}</div>`).join('')}
          </div>
          <div class="grid grid-cols-7 gap-1">${calendarCells}</div>
        </div>
        <div class="space-y-6">
          <div id="date-notes-panel" class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="font-semibold text-slate-900 mb-3">Select a date</h3>
            <p class="text-sm text-slate-400">Click on a day to see notes.</p>
          </div>
          <div class="bg-white rounded-xl border border-slate-200 p-5">
            <h3 class="font-semibold text-slate-900 mb-3">Module Progress</h3>
            ${modProgress.length === 0 ? '<p class="text-sm text-slate-400">No modules yet.</p>' :
              modProgress.map(m => `<div class="mb-4">
                <div class="flex items-center justify-between mb-1">
                  <div class="flex items-center gap-2"><div class="w-2.5 h-2.5 rounded-full" style="background:${m.color}"></div><span class="text-sm font-medium text-slate-700">${m.code}</span></div>
                  <span class="text-xs text-slate-400">${m.noteCount} notes</span>
                </div>
                <div class="flex gap-1">${m.weeks.length > 0 ? m.weeks.map(w => `<div class="h-2 flex-1 rounded-full" style="background:${m.color}" title="Week ${w}"></div>`).join('') : '<div class="h-2 flex-1 rounded-full bg-slate-200"></div>'}</div>
                <p class="text-xs text-slate-400 mt-1">${m.weeks.length > 0 ? `Week ${m.weeks[0]} → Week ${m.weeks[m.weeks.length-1]}` : 'No weeks recorded'}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

function showDateNotes(dateStr) {
  const dayNotes = state.notes.filter(n => n.date === dateStr);
  const panel = document.getElementById('date-notes-panel');
  if (!panel) return;
  const d = new Date(dateStr + 'T00:00:00');
  const dateLabel = d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  panel.innerHTML = `
    <h3 class="font-semibold text-slate-900 mb-3">${dateLabel}</h3>
    ${dayNotes.length === 0 ? '<p class="text-sm text-slate-400">No notes on this date.</p>' :
      dayNotes.map(n => {
        const mod = state.modules.find(m => m.id === n.moduleId);
        return `<button onclick="navigate('notes','${n.id}')" class="w-full p-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-left mb-2">
          <div class="flex items-center gap-2 mb-1"><div class="w-2.5 h-2.5 rounded-full" style="background:${mod?.color || '#6b7280'}"></div><span class="text-xs text-slate-500">${mod?.code || ''}</span></div>
          <p class="text-sm font-medium text-slate-900">${n.title}</p>
        </button>`;
      }).join('')}`;
}

// ==================== SEARCH ====================
function renderSearch() {
  return `
    <div class="p-6 max-w-3xl mx-auto">
      <h1 class="text-2xl font-bold text-slate-900 mb-2">Search Notes</h1>
      <p class="text-slate-500 text-sm mb-6">Search across all your class notes — "When did we learn about SQL JOINs?"</p>
      <div class="relative mb-6">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
        <input type="text" id="search-input" oninput="performSearch()" placeholder="Search topics, terms, key points..." class="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg" autofocus />
      </div>
      <div id="search-results"></div>
    </div>`;
}

function performSearch() {
  const query = document.getElementById('search-input')?.value?.trim().toLowerCase() || '';
  const container = document.getElementById('search-results');
  if (!container) return;
  if (!query) { container.innerHTML = ''; return; }

  const results = state.notes.filter(n =>
    n.title.toLowerCase().includes(query) ||
    (n.rawContent || '').toLowerCase().includes(query) ||
    (n.recap || '').toLowerCase().includes(query) ||
    (n.keyPoints || []).some(kp => kp.text.toLowerCase().includes(query)) ||
    (n.terms || []).some(t => t.term.toLowerCase().includes(query) || t.definition.toLowerCase().includes(query))
  );

  container.innerHTML = `
    <p class="text-sm text-slate-500 mb-4">${results.length} ${results.length === 1 ? 'result' : 'results'} found</p>
    ${results.length === 0 ? `<div class="text-center py-12"><p class="text-slate-500">No results found for "${escapeHtml(query)}"</p></div>` :
      results.map(note => {
        const mod = state.modules.find(m => m.id === note.moduleId);
        const allText = `${note.title} ${note.recap || ''} ${note.rawContent || ''}`;
        const idx = allText.toLowerCase().indexOf(query);
        const context = idx >= 0 ? '...' + allText.substring(Math.max(0, idx-40), idx + query.length + 80) + '...' : '';
        return `<button onclick="navigate('notes','${note.id}')" class="note-card w-full bg-white rounded-xl border border-slate-200 p-4 text-left mb-3">
          <div class="flex items-center gap-2 mb-1">
            ${mod ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style="background:${mod.color}20;color:${mod.color}">${mod.code}</span>` : ''}
            <span class="text-xs text-slate-400">${formatDate(note.date)}</span>
          </div>
          <h4 class="font-medium text-slate-900">${highlightText(note.title, query)}</h4>
          ${context ? `<p class="text-sm text-slate-600 mt-1">${highlightText(context, query)}</p>` : ''}
        </button>`;
      }).join('')}`;
}

function highlightText(text, query) {
  if (!query) return escapeHtml(text);
  const escaped = escapeHtml(text);
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return escaped.replace(regex, '<mark class="bg-yellow-200 rounded px-0.5">$1</mark>');
}

// ==================== CHAT ====================
function renderChat() {
  return `
    <div class="flex flex-col h-full max-w-3xl mx-auto p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Ask My Notes</h1>
          <p class="text-sm text-slate-500">Chat with your class notes — answers come only from your saved content.</p>
        </div>
        ${state.chatHistory.length > 0 ? `<button onclick="clearChat()" class="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>Clear</button>` : ''}
      </div>
      <div class="flex-1 overflow-y-auto space-y-4 mb-4" id="chat-messages">
        ${state.chatHistory.length === 0 ? `
          <div class="text-center py-12">
            <svg class="w-12 h-12 text-primary-300 mx-auto mb-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>
            <h3 class="font-medium text-slate-700 mb-2">Ask anything about your notes</h3>
            <p class="text-sm text-slate-500 mb-4">I answer questions using ONLY your saved class notes.</p>
            <div class="space-y-2">
              <button onclick="document.getElementById('chat-input').value='Give me a quick revision of recent notes';sendChat()" class="block mx-auto text-sm text-primary-600 hover:underline">"Give me a quick revision of recent notes"</button>
              <button onclick="document.getElementById('chat-input').value='What are the key concepts from last class?';sendChat()" class="block mx-auto text-sm text-primary-600 hover:underline">"What are the key concepts from last class?"</button>
              <button onclick="document.getElementById('chat-input').value='Explain simply: What is normalization?';sendChat()" class="block mx-auto text-sm text-primary-600 hover:underline">"Explain simply: What is normalization?"</button>
            </div>
          </div>` :
          state.chatHistory.map(msg => `
            <div class="flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}">
              ${msg.role === 'assistant' ? '<div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0"><svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg></div>' : ''}
              <div class="max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-br-md' : 'bg-slate-100 text-slate-800 rounded-bl-md'}">
                <p class="whitespace-pre-wrap">${escapeHtml(msg.content)}</p>
              </div>
              ${msg.role === 'user' ? '<div class="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0"><svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg></div>' : ''}
            </div>`).join('')}
      </div>
      <div class="flex gap-2">
        <input type="text" id="chat-input" onkeydown="if(event.key==='Enter')sendChat()" placeholder="Ask a question about your notes..." class="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
        <button onclick="sendChat()" class="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/></svg>
        </button>
      </div>
    </div>`;
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const q = input?.value?.trim();
  if (!q) return;
  input.value = '';

  state.chatHistory.push({ role: 'user', content: q });
  // Generate answer from notes
  const answer = answerFromNotes(q);
  state.chatHistory.push({ role: 'assistant', content: answer });
  saveState();
  render();
  // Scroll to bottom
  setTimeout(() => {
    const msgs = document.getElementById('chat-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }, 50);
}

function answerFromNotes(question) {
  const q = question.toLowerCase();
  
  // "explain simply" handler
  if (q.includes('explain simply') || q.includes('explain like')) {
    const topic = question.replace(/explain (simply|like i'm a beginner):?\s*/i, '').trim();
    const relevant = state.notes.find(n =>
      (n.rawContent || '').toLowerCase().includes(topic.toLowerCase()) ||
      (n.recap || '').toLowerCase().includes(topic.toLowerCase()) ||
      (n.terms || []).some(t => t.term.toLowerCase().includes(topic.toLowerCase()))
    );
    if (relevant) {
      const term = (relevant.terms || []).find(t => t.term.toLowerCase().includes(topic.toLowerCase()));
      if (term) return `Here's a simple explanation of "${term.term}":\n\n${term.definition}\n\nThis came up in your "${relevant.title}" notes on ${formatDate(relevant.date)}.`;
      return `Based on your notes from "${relevant.title}" (${formatDate(relevant.date)}):\n\n${(relevant.recap || relevant.rawContent || '').substring(0, 300)}\n\nTry reviewing the full note for more details.`;
    }
    return `I couldn't find "${topic}" in your notes. Make sure you've saved notes about this topic.`;
  }

  // "quick revision" handler
  if (q.includes('quick revision') || q.includes('recap') || q.includes('5 minute')) {
    const recent = [...state.notes].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    if (recent.length === 0) return "You don't have any notes yet. Add some class notes first!";
    return "Here's your quick revision:\n\n" + recent.map(n => {
      const mod = state.modules.find(m => m.id === n.moduleId);
      return `📚 ${mod?.code || ''} — ${n.title} (${formatDate(n.date)})\n${(n.keyPoints || []).map(kp => `  • ${kp.text}`).join('\n') || '  No key points extracted.'}`;
    }).join('\n\n');
  }

  // "when did we learn" handler
  if (q.includes('when did') || q.includes('when was')) {
    const searchTerm = question.replace(/when did we (learn|cover|study|discuss)( about)?:?\s*/i, '').replace(/when was.*taught/i, '').replace('?','').trim().toLowerCase();
    const matches = state.notes.filter(n =>
      (n.rawContent || '').toLowerCase().includes(searchTerm) ||
      (n.recap || '').toLowerCase().includes(searchTerm) ||
      n.title.toLowerCase().includes(searchTerm)
    );
    if (matches.length > 0) {
      return `I found "${searchTerm}" mentioned in:\n\n` + matches.map(n => {
        const mod = state.modules.find(m => m.id === n.moduleId);
        return `• ${mod?.code || ''} — "${n.title}" on ${formatDate(n.date)}`;
      }).join('\n');
    }
    return `I couldn't find any mention of "${searchTerm}" in your notes.`;
  }

  // "assignments due" / "deadlines" handler
  if (q.includes('assignment') || q.includes('deadline') || q.includes('due')) {
    const actions = state.notes.flatMap(n => (n.actionItems || []).filter(i => !i.completed).map(i => ({...i, noteTitle: n.title})));
    if (actions.length === 0) return "You don't have any pending tasks or deadlines.";
    return "Here are your pending tasks:\n\n" + actions.map(a => `• ${a.text}${a.dueDate ? ` (Due: ${formatDate(a.dueDate)})` : ''} — from "${a.noteTitle}"`).join('\n');
  }

  // General search
  const searchTerms = q.split(' ').filter(w => w.length > 2);
  const matches = state.notes.filter(n =>
    searchTerms.some(term =>
      (n.rawContent || '').toLowerCase().includes(term) ||
      (n.recap || '').toLowerCase().includes(term) ||
      n.title.toLowerCase().includes(term) ||
      (n.keyPoints || []).some(kp => kp.text.toLowerCase().includes(term)) ||
      (n.terms || []).some(t => t.term.toLowerCase().includes(term) || t.definition.toLowerCase().includes(term))
    )
  );

  if (matches.length > 0) {
    const best = matches[0];
    const mod = state.modules.find(m => m.id === best.moduleId);
    return `Based on your notes from "${best.title}" (${mod?.code || ''}, ${formatDate(best.date)}):\n\n${(best.recap || best.rawContent || '').substring(0, 400)}\n\n${matches.length > 1 ? `I also found related content in ${matches.length - 1} other note(s).` : ''}`;
  }

  return "I couldn't find anything about that in your notes. Try:\n• Rephrasing your question\n• Making sure you've saved notes on this topic\n• Using specific keywords from your class";
}

function clearChat() {
  state.chatHistory = [];
  saveState();
  render();
}

// ==================== STUDY MODE ====================
function renderStudyMode() {
  const totalKP = state.notes.reduce((a, n) => a + (n.keyPoints || []).length, 0);
  const totalTerms = state.notes.reduce((a, n) => a + (n.terms || []).length, 0);
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const weekNotes = state.notes.filter(n => new Date(n.date) >= weekAgo).length;
  const pendingTasks = state.notes.reduce((a, n) => a + (n.actionItems || []).filter(i => !i.completed).length, 0);

  return `
    <div class="p-6 max-w-4xl mx-auto">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-900">Study Mode</h1>
        <p class="text-slate-500 mt-1">Choose how you want to study today.</p>
      </div>
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 mb-2">Filter by module</label>
        <select id="study-module-filter" class="px-3 py-2 border border-slate-300 rounded-lg max-w-xs">
          <option value="all">All Modules</option>
          ${state.modules.map(m => `<option value="${m.id}">${m.code} — ${m.name}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onclick="startQuickRevision()" class="note-card bg-white rounded-xl border border-slate-200 p-6 text-left">
          <div class="flex items-center gap-3 mb-3">
            <div class="p-2 bg-amber-100 rounded-lg"><svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div>
            <h3 class="font-semibold text-slate-900">Quick Revision</h3>
          </div>
          <p class="text-sm text-slate-500 mb-3">5-minute rapid recap of your recent notes. Perfect before class or a test.</p>
          <span class="text-sm text-primary-600">Start →</span>
        </button>
        <button onclick="startFlashcards()" class="note-card bg-white rounded-xl border border-slate-200 p-6 text-left">
          <div class="flex items-center gap-3 mb-3">
            <div class="p-2 bg-primary-100 rounded-lg"><svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg></div>
            <h3 class="font-semibold text-slate-900">Flashcards</h3>
          </div>
          <p class="text-sm text-slate-500 mb-3">Review flashcards generated from your terms and definitions.</p>
          <span class="text-sm text-primary-600">Start →</span>
        </button>
        <button onclick="startMCQMode()" class="note-card bg-white rounded-xl border border-slate-200 p-6 text-left">
          <div class="flex items-center gap-3 mb-3">
            <div class="p-2 bg-violet-100 rounded-lg"><svg class="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg></div>
            <h3 class="font-semibold text-slate-900">Revision Questions</h3>
          </div>
          <p class="text-sm text-slate-500 mb-3">Test yourself with auto-generated questions from your notes.</p>
          <span class="text-sm text-primary-600">Start →</span>
        </button>
        <div class="bg-white rounded-xl border border-slate-200 p-6 text-left">
          <div class="flex items-center gap-3 mb-3">
            <div class="p-2 bg-green-100 rounded-lg"><svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/></svg></div>
            <h3 class="font-semibold text-slate-900">Study Stats</h3>
          </div>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between"><span class="text-slate-500">Notes this week</span><span class="font-medium">${weekNotes}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Total key points</span><span class="font-medium">${totalKP}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Terms learned</span><span class="font-medium">${totalTerms}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Pending tasks</span><span class="font-medium">${pendingTasks}</span></div>
          </div>
        </div>
      </div>
    </div>`;
}

function startQuickRevision() {
  const modFilter = document.getElementById('study-module-filter')?.value || 'all';
  let notes = [...state.notes].sort((a,b) => new Date(b.date) - new Date(a.date));
  if (modFilter !== 'all') notes = notes.filter(n => n.moduleId === modFilter);
  const recent = notes.slice(0, 5);
  if (recent.length === 0) { alert('No notes found! Add some class notes first.'); return; }
  
  const content = recent.map(n => {
    const mod = state.modules.find(m => m.id === n.moduleId);
    return `📚 ${mod?.code || ''} — ${n.title}\n${(n.keyPoints || []).map(kp => `  • ${kp.text}`).join('\n') || '  ' + (n.recap || n.rawContent || '').substring(0, 150)}`;
  }).join('\n\n');

  showModal(`
    <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
      <div class="flex items-center justify-between p-5 border-b border-slate-200">
        <div class="flex items-center gap-3"><div class="p-2 bg-amber-100 rounded-lg"><svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></div><h2 class="text-lg font-semibold">5-Minute Quick Revision</h2></div>
        <button onclick="hideModal()" class="p-2 hover:bg-slate-100 rounded-lg"><svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
      <div class="flex-1 overflow-y-auto p-5">
        <pre class="whitespace-pre-wrap text-sm text-slate-700 font-sans">${escapeHtml(content)}</pre>
      </div>
    </div>`);
}

function startFlashcards() {
  const modFilter = document.getElementById('study-module-filter')?.value || 'all';
  let notes = state.notes;
  if (modFilter !== 'all') notes = notes.filter(n => n.moduleId === modFilter);

  const cards = notes.flatMap(n => (n.terms || []).map(t => ({ q: `What is ${t.term}?`, a: t.definition })));
  if (cards.length === 0) { alert('No flashcards available. Process some notes with terms/definitions first.'); return; }

  showFlashcardModal(cards);
}

function startMCQMode() {
  const modFilter = document.getElementById('study-module-filter')?.value || 'all';
  let notes = state.notes;
  if (modFilter !== 'all') notes = notes.filter(n => n.moduleId === modFilter);

  // Generate questions from key points
  const questions = notes.flatMap(n => (n.keyPoints || []).map(kp => ({
    q: `Regarding "${n.title}": ${kp.text.endsWith('?') ? kp.text : 'True or False: ' + kp.text}`,
    a: 'True — this is a key point from your notes.'
  })));
  if (questions.length === 0) { alert('No questions available. Process some notes first.'); return; }

  showFlashcardModal(questions.slice(0, 10));
}

function showFlashcardModal(cards) {
  let idx = 0;
  const renderCard = () => {
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
      <div class="bg-white rounded-2xl w-full max-w-lg p-8 text-center">
        <div class="flex items-center justify-between mb-6">
          <span class="text-sm text-slate-400">${idx + 1} / ${cards.length}</span>
          <button onclick="hideModal()" class="p-2 hover:bg-slate-100 rounded-lg"><svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
        </div>
        <div id="flashcard-content" class="min-h-[200px] flex flex-col items-center justify-center cursor-pointer" onclick="document.getElementById('flashcard-answer').classList.toggle('hidden')">
          <p class="text-lg font-medium text-slate-900 mb-4">${escapeHtml(cards[idx].q)}</p>
          <p id="flashcard-answer" class="hidden text-lg text-primary-700 mt-4 p-4 bg-primary-50 rounded-lg">${escapeHtml(cards[idx].a)}</p>
          <p class="text-xs text-slate-400 mt-4">Click to reveal answer</p>
        </div>
        <div class="flex justify-between mt-6">
          <button onclick="window._fcPrev()" class="px-4 py-2 border border-slate-300 rounded-lg text-sm ${idx === 0 ? 'opacity-40' : 'hover:bg-slate-50'}">← Previous</button>
          <button onclick="window._fcNext()" class="px-4 py-2 border border-slate-300 rounded-lg text-sm ${idx === cards.length - 1 ? 'opacity-40' : 'hover:bg-slate-50'}">Next →</button>
        </div>
      </div>`;
    modal.classList.remove('hidden');
  };
  window._fcPrev = () => { if (idx > 0) { idx--; renderCard(); } };
  window._fcNext = () => { if (idx < cards.length - 1) { idx++; renderCard(); } };
  renderCard();
}

// ==================== AI FEATURES (LOCAL) ====================
function showSummary(style, noteId) {
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;
  const output = document.getElementById('ai-output');
  if (!output) return;
  output.classList.remove('hidden');

  let content = '';
  switch(style) {
    case 'tldr':
      content = (note.keyPoints || []).slice(0, 3).map(kp => kp.text).join('. ') || 'No key points to summarize.';
      break;
    case 'detailed':
      content = note.recap || note.rawContent || 'No content available.';
      break;
    case 'exam':
      content = `Key Terms: ${(note.terms || []).map(t => t.term).join(', ') || 'None'}\n\nKey Points:\n${(note.keyPoints || []).map(kp => `• ${kp.text}`).join('\n') || 'None'}\n\nAction Items:\n${(note.actionItems || []).map(a => `• ${a.text}`).join('\n') || 'None'}`;
      break;
  }
  output.innerHTML = `<div class="p-3 bg-slate-50 rounded-lg text-sm text-slate-700 whitespace-pre-wrap">${escapeHtml(content)}</div>`;
}

function generateFlashcardsForNote(noteId) {
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;
  const cards = (note.terms || []).map(t => ({ q: `What is ${t.term}?`, a: t.definition }));
  if (cards.length === 0) {
    // Fallback to key points
    const kpCards = (note.keyPoints || []).map(kp => ({ q: kp.text, a: 'This is a key point from your notes. Review the full context above.' }));
    if (kpCards.length === 0) { alert('No flashcard content available for this note.'); return; }
    showFlashcardModal(kpCards);
    return;
  }
  showFlashcardModal(cards);
}

function generateMCQsForNote(noteId) {
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;
  const questions = (note.keyPoints || []).map(kp => ({
    q: kp.text.endsWith('?') ? kp.text : `True or False: ${kp.text}`,
    a: 'True — this was identified as a key point.'
  }));
  if (questions.length === 0) { alert('No content available for MCQs.'); return; }
  showFlashcardModal(questions);
}

function showWhatDidIMiss(noteId) {
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;
  const output = document.getElementById('ai-output');
  if (!output) return;

  // Find previous note for same module
  const moduleNotes = state.notes.filter(n => n.moduleId === note.moduleId && n.date < note.date).sort((a,b) => new Date(b.date) - new Date(a.date));
  const prev = moduleNotes[0];
  output.classList.remove('hidden');

  if (!prev) {
    output.innerHTML = '<div class="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">This is the first note for this module — nothing to compare with yet.</div>';
    return;
  }

  // Compare key points
  const prevKPs = new Set((prev.keyPoints || []).map(kp => kp.text.toLowerCase()));
  const newTopics = (note.keyPoints || []).filter(kp => !prevKPs.has(kp.text.toLowerCase()));

  let content = `Compared with previous lesson: "${prev.title}" (${formatDate(prev.date)})\n\n`;
  if (newTopics.length > 0) {
    content += `New topics in this lesson:\n${newTopics.map(kp => `• ${kp.text}`).join('\n')}`;
  } else {
    content += 'No obviously new key points detected. The topics may be a continuation of the previous lesson.';
  }
  output.innerHTML = `<div class="p-3 bg-blue-50 rounded-lg text-sm text-blue-800 whitespace-pre-wrap">${escapeHtml(content)}</div>`;
}

// ==================== NOTE EDITOR ====================
function showNoteEditor(noteId = null) {
  const note = noteId ? state.notes.find(n => n.id === noteId) : null;
  const today = new Date().toISOString().split('T')[0];

  showModal(`
    <div class="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
      <div class="flex items-center justify-between p-5 border-b border-slate-200">
        <h2 class="text-lg font-semibold text-slate-900">${note ? 'Edit Note' : 'New Class Note'}</h2>
        <button onclick="hideModal()" class="p-2 hover:bg-slate-100 rounded-lg"><svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
      <div class="flex-1 overflow-y-auto p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Module</label>
            <select id="editor-module" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
              <option value="">Select module...</option>
              ${state.modules.map(m => `<option value="${m.id}" ${note?.moduleId === m.id ? 'selected' : ''}>${m.code} — ${m.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input type="date" id="editor-date" value="${note?.date || today}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Title <span class="text-slate-400">(leave blank to auto-generate)</span></label>
          <input type="text" id="editor-title" value="${note?.title || ''}" placeholder="Auto-generated from content..." class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Your Class Notes</label>
          <textarea id="editor-content" placeholder="Paste or type your messy class notes here..." class="w-full px-3 py-2 border border-slate-300 rounded-lg h-64 font-mono text-sm resize-none">${note?.rawContent || ''}</textarea>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Tags</label>
          <div class="flex flex-wrap gap-2">
            ${state.tags.map(t => `<button type="button" onclick="this.classList.toggle('ring-2')" data-tag="${t.id}" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer ${(note?.tags || []).includes(t.id) ? 'ring-2' : 'opacity-60 hover:opacity-100'}" style="background:${t.color}20;color:${t.color};--tw-ring-color:${t.color}">#${t.name}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="flex items-center justify-between p-5 border-t border-slate-200 bg-slate-50">
        <p class="text-xs text-slate-400" id="editor-wordcount">Start typing...</p>
        <div class="flex gap-3">
          <button onclick="hideModal()" class="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button onclick="saveNoteFromEditor('${noteId || ''}')" class="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/></svg>
            Save & Process
          </button>
        </div>
      </div>
    </div>`);

  // Word count updater
  const textarea = document.getElementById('editor-content');
  const wordcount = document.getElementById('editor-wordcount');
  if (textarea && wordcount) {
    const update = () => { const words = textarea.value.trim().split(/\s+/).filter(Boolean).length; wordcount.textContent = words > 0 ? `${words} words` : 'Start typing...'; };
    textarea.addEventListener('input', update);
    update();
  }
}

function saveNoteFromEditor(existingId) {
  const moduleId = document.getElementById('editor-module')?.value;
  const date = document.getElementById('editor-date')?.value;
  const title = document.getElementById('editor-title')?.value?.trim();
  const rawContent = document.getElementById('editor-content')?.value?.trim();

  if (!moduleId) { alert('Please select a module.'); return; }
  if (!rawContent) { alert('Please enter your class notes.'); return; }

  // Get selected tags
  const selectedTags = [...document.querySelectorAll('[data-tag].ring-2')].map(el => el.dataset.tag);

  // Process note locally
  const keyPoints = extractKeyPointsLocal(rawContent);
  const actionItems = extractActionItemsLocal(rawContent);
  const terms = extractTermsLocal(rawContent);
  const confusingTopics = detectConfusingLocal(rawContent);
  const generatedTitle = title || generateTitleLocal(rawContent);
  const recap = generateRecapLocal(rawContent);
  const weekNumber = getWeekNumber(date);

  const note = {
    id: existingId || uuid(),
    moduleId,
    title: generatedTitle,
    date,
    rawContent,
    recap,
    keyPoints,
    actionItems,
    terms,
    tags: selectedTags,
    confusingTopics,
    weekNumber,
    createdAt: existingId ? (state.notes.find(n => n.id === existingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (existingId) {
    const idx = state.notes.findIndex(n => n.id === existingId);
    if (idx >= 0) state.notes[idx] = note;
  } else {
    state.notes.push(note);
  }

  saveState();
  hideModal();
  state.selectedNoteId = note.id;
  state.currentView = 'notes';
  render();
}

// ==================== LOCAL AI PROCESSING ====================
function extractKeyPointsLocal(text) {
  const lines = text.split('\n').filter(l => l.trim().length > 10);
  const important = lines.filter(l => 
    /^[\-\*•]/.test(l.trim()) || /important|key|note|remember|definition|concept/i.test(l)
  );
  const results = (important.length > 0 ? important : lines).slice(0, 8);
  return results.map(line => ({
    id: uuid(),
    text: line.trim().replace(/^[\-\*•]\s*/, ''),
    importance: /important|key|critical|must/i.test(line) ? 'high' : /note|remember/i.test(line) ? 'medium' : 'low'
  }));
}

function extractActionItemsLocal(text) {
  const keywords = ['assignment', 'due', 'deadline', 'submit', 'tutorial', 'homework', 'research', 'read chapter', 'prepare', 'study for'];
  const lines = text.split('\n').filter(l => l.trim());
  return lines.filter(l => keywords.some(kw => l.toLowerCase().includes(kw))).map(line => {
    // Try to extract date
    const dateMatch = line.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
    let type = 'other';
    if (/assignment|homework/i.test(line)) type = 'assignment';
    else if (/due|deadline|submit/i.test(line)) type = 'deadline';
    else if (/tutorial/i.test(line)) type = 'tutorial';
    else if (/research|read/i.test(line)) type = 'research';
    return { id: uuid(), text: line.trim(), type, dueDate: dateMatch ? parseDateString(dateMatch[1]) : null, completed: false };
  });
}

function extractTermsLocal(text) {
  const terms = [];
  const lines = text.split('\n');
  lines.forEach(line => {
    // Pattern: "Term: definition" or "Term - definition" or "Term = definition"
    const match = line.match(/^[\-\*•]?\s*(.+?)\s*[:\-=–]\s*(.{10,})$/);
    if (match && match[1].length < 50 && match[1].length > 2) {
      terms.push({ id: uuid(), term: match[1].trim(), definition: match[2].trim() });
    }
  });
  return terms.slice(0, 15);
}

function detectConfusingLocal(text) {
  const markers = ['?', 'confused', 'unclear', 'not sure', 'don\'t understand', 'what does', 'revisit', 'check this'];
  const lines = text.split('\n').filter(l => l.trim());
  return lines.filter(l => markers.some(m => l.toLowerCase().includes(m))).map(l => l.trim().replace(/^[\-\*•]\s*/, '')).slice(0, 5);
}

function generateTitleLocal(text) {
  const firstLine = text.split('\n').find(l => l.trim().length > 5)?.trim() || 'Untitled Note';
  return firstLine.substring(0, 60).replace(/^[\-\*•#]\s*/, '');
}

function generateRecapLocal(text) {
  // Clean up: remove empty lines, group into paragraphs
  return text.split('\n').filter(l => l.trim()).join('\n');
}

// ==================== MODULE MANAGEMENT ====================
function showAddModuleModal() {
  showModal(`
    <div class="bg-white rounded-2xl w-full max-w-md">
      <div class="flex items-center justify-between p-5 border-b border-slate-200">
        <h2 class="text-lg font-semibold text-slate-900">Add Module</h2>
        <button onclick="hideModal()" class="p-2 hover:bg-slate-100 rounded-lg"><svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
      </div>
      <div class="p-5 space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Module Code</label>
          <input type="text" id="module-code" placeholder="e.g. EGE311" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Module Name</label>
          <input type="text" id="module-name" placeholder="e.g. Database Design" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Color</label>
          <div class="flex gap-2 flex-wrap">
            ${MODULE_COLORS.map((c, i) => `<button type="button" onclick="document.querySelectorAll('.color-btn').forEach(b=>b.classList.remove('ring-2','ring-offset-2'));this.classList.add('ring-2','ring-offset-2')" data-color="${c}" class="color-btn w-8 h-8 rounded-full ${i === 0 ? 'ring-2 ring-offset-2 ring-slate-400' : ''}" style="background:${c}"></button>`).join('')}
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button onclick="hideModal()" class="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button onclick="saveNewModule()" class="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Add Module</button>
        </div>
      </div>
    </div>`);
}

function saveNewModule() {
  const code = document.getElementById('module-code')?.value?.trim();
  const name = document.getElementById('module-name')?.value?.trim();
  const colorBtn = document.querySelector('.color-btn.ring-2');
  const color = colorBtn?.dataset.color || MODULE_COLORS[0];

  if (!code || !name) { alert('Please fill in both fields.'); return; }

  state.modules.push({ id: uuid(), code: code.toUpperCase(), name, color, createdAt: new Date().toISOString() });
  saveState();
  hideModal();
  render();
}

function deleteNote(noteId) {
  if (!confirm('Are you sure you want to delete this note?')) return;
  state.notes = state.notes.filter(n => n.id !== noteId);
  state.selectedNoteId = null;
  saveState();
  render();
}

function toggleAction(noteId, actionId) {
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;
  const action = (note.actionItems || []).find(a => a.id === actionId);
  if (action) action.completed = !action.completed;
  saveState();
}

// ==================== MODAL ====================
function showModal(html) {
  const container = document.getElementById('modal-container');
  container.innerHTML = html;
  container.classList.remove('hidden');
}

function hideModal() {
  const container = document.getElementById('modal-container');
  container.classList.add('hidden');
  container.innerHTML = '';
}

// ==================== HELPERS ====================
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getWeekNumber(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const startOfYear = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d - startOfYear) / 86400000);
  return Math.ceil((days + startOfYear.getDay() + 1) / 7);
}

function parseDateString(str) {
  // Try to parse common formats
  const parts = str.split(/[\/\-]/);
  if (parts.length === 3) {
    let [a, b, c] = parts;
    if (c.length === 2) c = '20' + c;
    // Assume DD/MM/YYYY
    return `${c}-${b.padStart(2,'0')}-${a.padStart(2,'0')}`;
  }
  return null;
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== INIT ====================
loadState();
render();
