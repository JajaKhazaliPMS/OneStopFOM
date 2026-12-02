/* ============================================================
   MY MARKETING LEARNING HUB — app.js
   Handles: sidebar toggle, notes (localStorage), quiz logic
   ============================================================ */

// ─── SIDEBAR TOGGLE (mobile) ─────────────────────────────────
(function () {
  const hamburger = document.getElementById('hamburger');
  const sidebar   = document.getElementById('sidebar');
  const overlay   = document.getElementById('overlay');

  if (!hamburger) return;

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });
})();


// ─── DASHBOARD STATS (index.html only) ───────────────────────
(function () {
  const statNotes   = document.getElementById('stat-notes');
  const statQuizzes = document.getElementById('stat-quizzes');
  const statScore   = document.getElementById('stat-score');

  if (!statNotes) return;

  const notes    = JSON.parse(localStorage.getItem('mmlh_notes')    || '[]');
  const quizDone = parseInt(localStorage.getItem('mmlh_quiz_done')  || '0', 10);
  const bestScore= localStorage.getItem('mmlh_best_score') || null;

  statNotes.textContent   = notes.length;
  statQuizzes.textContent = quizDone;
  statScore.textContent   = bestScore ? bestScore + '%' : '—';
})();


// ─── NOTES PAGE ───────────────────────────────────────────────
(function () {
  const grid        = document.getElementById('notes-grid');
  const emptyState  = document.getElementById('notes-empty');
  const noteCount   = document.getElementById('note-count');
  const titleInput  = document.getElementById('note-title');
  const bodyInput   = document.getElementById('note-body');
  const btnAdd      = document.getElementById('btn-add-note');
  const btnClear    = document.getElementById('btn-clear-form');

  if (!grid) return;   // Not on notes page

  const KEY = 'mmlh_notes';
  const COLORS = ['color-0', 'color-1', 'color-2', 'color-3'];

  function loadNotes() {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  }

  function saveNotes(notes) {
    localStorage.setItem(KEY, JSON.stringify(notes));
  }

  function renderNotes() {
    const notes = loadNotes();
    grid.innerHTML = '';

    if (notes.length === 0) {
      emptyState.style.display = 'block';
      grid.style.display = 'none';
      noteCount.textContent = '';
      return;
    }

    emptyState.style.display = 'none';
    grid.style.display = 'grid';
    noteCount.textContent = `(${notes.length})`;

    notes.forEach((note, idx) => {
      const colorClass = COLORS[idx % COLORS.length];
      const card = document.createElement('div');
      card.className = `note-card ${colorClass}`;
      card.innerHTML = `
        <h4>${escapeHtml(note.title)}</h4>
        <p>${escapeHtml(note.body)}</p>
        <button class="note-delete" data-idx="${idx}" title="Delete note">🗑</button>
      `;
      grid.appendChild(card);
    });

    // Delete buttons
    grid.querySelectorAll('.note-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const notes = loadNotes();
        notes.splice(parseInt(btn.dataset.idx, 10), 1);
        saveNotes(notes);
        renderNotes();
      });
    });
  }

  btnAdd.addEventListener('click', () => {
    const title = titleInput.value.trim();
    const body  = bodyInput.value.trim();

    if (!title && !body) {
      titleInput.focus();
      titleInput.style.borderColor = 'var(--orange)';
      setTimeout(() => { titleInput.style.borderColor = ''; }, 1500);
      return;
    }

    const notes = loadNotes();
    notes.unshift({
      title: title || 'Untitled Note',
      body:  body  || '',
      date:  new Date().toLocaleDateString('en-MY')
    });
    saveNotes(notes);
    titleInput.value = '';
    bodyInput.value  = '';
    renderNotes();
  });

  btnClear.addEventListener('click', () => {
    titleInput.value = '';
    bodyInput.value  = '';
    titleInput.focus();
  });

  // Allow Ctrl+Enter to save
  bodyInput.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') btnAdd.click();
  });

  renderNotes();
})();


// ─── QUIZ PAGE ────────────────────────────────────────────────
(function () {
  const startScreen = document.getElementById('quiz-start');
  const quizArea    = document.getElementById('quiz-area');
  const resultArea  = document.getElementById('quiz-result');
  const btnStart    = document.getElementById('btn-start-quiz');
  const btnNext     = document.getElementById('btn-next');
  const btnRetry    = document.getElementById('btn-retry');

  if (!startScreen) return;   // Not on quiz page

  // ── Questions ──────────────────────────────────────────────
  const QUESTIONS = [
    {
      q: 'What does the "4P\'s" in Marketing Mix stand for?',
      options: [
        'Product, Price, Place, Promotion',
        'People, Plan, Profit, Process',
        'Product, Profit, Plan, Publicity',
        'Price, Place, People, Promotion'
      ],
      answer: 0,
      explanation: 'The Marketing Mix 4P\'s = Product, Price, Place, Promotion — the core tools a company uses to achieve its marketing objectives.'
    },
    {
      q: 'What is the definition of "marketing"?',
      options: [
        'Only advertising and selling products',
        'The process of identifying, anticipating, and satisfying customer needs profitably',
        'Managing a company\'s finances and production',
        'Creating the most expensive product in the market'
      ],
      answer: 1,
      explanation: 'Marketing is the process of identifying, anticipating, and satisfying customer needs and wants profitably.'
    },
    {
      q: 'STP in marketing stands for:',
      options: [
        'Sales, Trading, Promotion',
        'Strategy, Targeting, Positioning',
        'Segmentation, Targeting, Positioning',
        'Segmentation, Trading, Pricing'
      ],
      answer: 2,
      explanation: 'STP = Segmentation (dividing the market), Targeting (choosing segments), Positioning (how you want to be perceived).'
    },
    {
      q: 'Which factor is part of the MACRO marketing environment?',
      options: [
        'Company employees',
        'Suppliers and distributors',
        'Political and legal forces',
        'The company\'s management team'
      ],
      answer: 2,
      explanation: 'The macro environment includes Political, Economic, Social, Technological, Environmental, and Legal (PESTEL) factors beyond the company\'s control.'
    },
    {
      q: 'What is "market segmentation"?',
      options: [
        'Setting a low price to attract all buyers',
        'Dividing a broad market into smaller, distinct groups with similar needs',
        'Selling only one product to everyone',
        'Creating a new brand for every product'
      ],
      answer: 1,
      explanation: 'Market segmentation divides a broad target market into subsets of consumers who share common needs or characteristics.'
    },
    {
      q: 'Which of the following is an example of "Place" in the marketing mix?',
      options: [
        'A discount promotion campaign',
        'The price of a product in a shop',
        'Distribution channels like online stores and retail shops',
        'The quality of a product\'s packaging'
      ],
      answer: 2,
      explanation: '"Place" refers to how and where the product is made available to customers — distribution channels, locations, and logistics.'
    },
    {
      q: 'Consumer behaviour refers to:',
      options: [
        'How managers make business decisions',
        'The study of how individuals make decisions to spend their resources on consumption',
        'How companies produce goods efficiently',
        'Government regulations on consumer products'
      ],
      answer: 1,
      explanation: 'Consumer behaviour studies how people select, buy, use, and dispose of products and services to satisfy their needs.'
    },
    {
      q: 'What is "brand positioning"?',
      options: [
        'Placing your logo on a product',
        'The physical location of your store',
        'How a brand is perceived in the mind of the target consumer relative to competitors',
        'The price strategy used to sell a brand'
      ],
      answer: 2,
      explanation: 'Brand positioning is the strategy of making your brand occupy a distinct place in the minds of target consumers.'
    },
    {
      q: 'Which of these is a DEMOGRAPHIC segmentation variable?',
      options: [
        'Lifestyle and interests',
        'Geographic location',
        'Age, gender, and income level',
        'Personality traits'
      ],
      answer: 2,
      explanation: 'Demographic segmentation uses variables like age, gender, income, education, and occupation to divide the market.'
    },
    {
      q: 'What does "promotion" in the marketing mix include?',
      options: [
        'Only TV commercials',
        'Advertising, sales promotion, public relations, personal selling, and direct marketing',
        'The process of manufacturing a product',
        'Setting a final price for a product'
      ],
      answer: 1,
      explanation: 'Promotion includes all communication activities: advertising, sales promotions, PR, personal selling, social media, and direct marketing.'
    }
  ];

  let currentQ  = 0;
  let score     = 0;
  let answered  = false;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let questionOrder = [];

  function startQuiz() {
    currentQ = 0;
    score = 0;
    answered = false;
    questionOrder = shuffle([...Array(QUESTIONS.length).keys()]);

    startScreen.style.display = 'none';
    resultArea.style.display  = 'none';
    quizArea.style.display    = 'block';

    showQuestion();
  }

  function showQuestion() {
    answered = false;
    const qIdx = questionOrder[currentQ];
    const q    = QUESTIONS[qIdx];

    document.getElementById('quiz-counter').textContent =
      `Question ${currentQ + 1} of ${QUESTIONS.length}`;

    document.getElementById('quiz-progress').style.width =
      `${((currentQ) / QUESTIONS.length) * 100}%`;

    document.getElementById('quiz-question').textContent = q.q;

    const optContainer = document.getElementById('quiz-options');
    optContainer.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.addEventListener('click', () => selectAnswer(idx, q.answer, q.explanation));
      optContainer.appendChild(btn);
    });

    document.getElementById('quiz-feedback').style.display = 'none';
    document.getElementById('btn-next').style.display = 'none';
  }

  function selectAnswer(selected, correct, explanation) {
    if (answered) return;
    answered = true;

    const opts = document.querySelectorAll('.quiz-option');
    opts.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === correct)  btn.classList.add('correct');
      if (idx === selected && selected !== correct) btn.classList.add('wrong');
    });

    if (selected === correct) score++;

    const feedback = document.getElementById('quiz-feedback');
    if (selected === correct) {
      feedback.className = 'quiz-feedback correct';
      feedback.textContent = '✅ Correct! ' + explanation;
    } else {
      feedback.className = 'quiz-feedback wrong';
      feedback.textContent = '❌ Incorrect. ' + explanation;
    }
    feedback.style.display = 'block';

    const btnNext = document.getElementById('btn-next');
    btnNext.style.display = 'inline-block';
    btnNext.textContent = currentQ + 1 < QUESTIONS.length ? 'Next Question →' : 'See My Results 🎉';
  }

  function showResult() {
    quizArea.style.display   = 'none';
    resultArea.style.display = 'block';

    const pct = Math.round((score / QUESTIONS.length) * 100);

    document.getElementById('result-score').textContent = `${score}/${QUESTIONS.length}`;

    let label, sub;
    if (pct >= 80) {
      label = '🏆 Excellent Work!';
      sub   = `You scored ${pct}% — Outstanding performance! You really know your marketing!`;
    } else if (pct >= 60) {
      label = '👍 Good Job!';
      sub   = `You scored ${pct}% — Great effort! Keep reviewing your notes to ace it next time.`;
    } else if (pct >= 40) {
      label = '📖 Keep Studying!';
      sub   = `You scored ${pct}% — Not bad! Review the topics and try again. You can do it!`;
    } else {
      label = '💪 Don\'t Give Up!';
      sub   = `You scored ${pct}% — Keep practising! Review your notes and try again. Every attempt makes you better!`;
    }

    document.getElementById('result-label').textContent = label;
    document.getElementById('result-sub').textContent   = sub;

    // Update progress stats
    const done = parseInt(localStorage.getItem('mmlh_quiz_done') || '0', 10);
    localStorage.setItem('mmlh_quiz_done', done + 1);

    const best = parseInt(localStorage.getItem('mmlh_best_score') || '0', 10);
    if (pct > best) localStorage.setItem('mmlh_best_score', pct);
  }

  // ── Event Listeners ──────────────────────────────────────────
  btnStart.addEventListener('click', startQuiz);

  document.getElementById('btn-next').addEventListener('click', () => {
    currentQ++;
    if (currentQ < QUESTIONS.length) {
      showQuestion();
    } else {
      showResult();
    }
  });

  btnRetry.addEventListener('click', startQuiz);
})();


// ─── HELPERS ─────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// ─── UPLOAD MODALS (notes.html & quiz.html) ──────────────────
(function () {
  // Only run on pages that have the upload buttons
  if (!document.getElementById('btn-open-doc')) return;

  // ── In-memory store ──────────────────────────────────────────
  const store = { doc: [], link: [], img: [] };

  // ── Helpers ──────────────────────────────────────────────────
  function formatSize(bytes) {
    if (bytes < 1024)        return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function docIcon(mime) {
    if (mime.includes('pdf'))                             return '📕';
    if (mime.includes('word') || mime.includes('docx'))  return '📘';
    if (mime.includes('presentation') || mime.includes('pptx')) return '📙';
    if (mime.includes('sheet') || mime.includes('xlsx')) return '📗';
    return '📄';
  }

  // ── Render file/link lists ───────────────────────────────────
  function renderList(type) {
    const list  = document.getElementById(`list-${type}`);
    const items = store[type];

    if (items.length === 0) {
      list.innerHTML = '<div class="upload-empty">Tiada item lagi. Tambah di atas.</div>';
      return;
    }

    if (type === 'link') {
      list.innerHTML = items.map((item, idx) => `
        <div class="upload-file-item">
          <div class="upload-file-thumb" style="background:#FFF0EB;font-size:18px;">🔗</div>
          <div class="upload-file-info">
            <div class="upload-file-name">${escapeHtml(item.title)}</div>
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener"
               style="font-size:11px;color:var(--orange);word-break:break-all;">${escapeHtml(item.url)}</a>
          </div>
          <button class="upload-file-del" data-type="link" data-idx="${idx}" title="Padam">🗑</button>
        </div>
      `).join('');
    } else {
      list.innerHTML = items.map((f, idx) => `
        <div class="upload-file-item">
          <div class="upload-file-thumb">
            ${type === 'img' && f.dataUrl
              ? `<img src="${f.dataUrl}" alt="${escapeHtml(f.name)}" />`
              : docIcon(f.type)
            }
          </div>
          <div class="upload-file-info">
            <div class="upload-file-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</div>
            <div class="upload-file-size">${formatSize(f.size)}</div>
          </div>
          <button class="upload-file-del" data-type="${type}" data-idx="${idx}" title="Padam">🗑</button>
        </div>
      `).join('');
    }

    list.querySelectorAll('.upload-file-del').forEach(btn => {
      btn.addEventListener('click', () => {
        store[btn.dataset.type].splice(parseInt(btn.dataset.idx, 10), 1);
        renderList(btn.dataset.type);
      });
    });
  }

  // ── Process file uploads ─────────────────────────────────────
  function processFiles(files, type) {
    Array.from(files).forEach(file => {
      if (type === 'img') {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = e => {
          store.img.push({ name: file.name, size: file.size, type: file.type, dataUrl: e.target.result });
          renderList('img');
        };
        reader.readAsDataURL(file);
      } else {
        const ok = /\.(pdf|doc|docx|ppt|pptx|xls|xlsx|txt)$/i.test(file.name)
          || ['application/pdf','application/msword','application/vnd','text/'].some(a => file.type.startsWith(a));
        if (!ok) return;
        store.doc.push({ name: file.name, size: file.size, type: file.type, dataUrl: '' });
        renderList('doc');
      }
    });
  }

  // ── Modal open / close ───────────────────────────────────────
  function openModal(id) {
    document.getElementById(id).classList.add('show');
    const type = id.replace('modal-', '');
    renderList(type);
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('show');
  }

  // Open via top buttons
  document.getElementById('btn-open-doc').addEventListener('click',  () => openModal('modal-doc'));
  document.getElementById('btn-open-link').addEventListener('click', () => openModal('modal-link'));
  document.getElementById('btn-open-img').addEventListener('click',  () => openModal('modal-img'));

  // Open via sidebar nav links
  ['nav-upload-doc','nav-upload-link','nav-upload-img'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', e => {
      e.preventDefault();
      const map = { 'nav-upload-doc':'modal-doc', 'nav-upload-link':'modal-link', 'nav-upload-img':'modal-img' };
      openModal(map[id]);
      // Close mobile sidebar
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('overlay').classList.remove('show');
    });
  });

  // Close buttons (using data-close attribute)
  document.querySelectorAll('.upload-modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  // Close on backdrop click
  document.querySelectorAll('.upload-modal').forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal(modal.id);
    });
  });

  // ── File inputs ──────────────────────────────────────────────
  document.getElementById('input-doc').addEventListener('change', e => {
    processFiles(e.target.files, 'doc'); e.target.value = '';
  });
  document.getElementById('input-img').addEventListener('change', e => {
    processFiles(e.target.files, 'img'); e.target.value = '';
  });

  // ── Drag & drop (doc + img) ──────────────────────────────────
  ['doc', 'img'].forEach(type => {
    const zone = document.getElementById(`dropzone-${type}`);
    if (!zone) return;
    zone.addEventListener('dragover',  e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', ()  => zone.classList.remove('dragover'));
    zone.addEventListener('drop',      e  => {
      e.preventDefault(); zone.classList.remove('dragover');
      processFiles(e.dataTransfer.files, type);
    });
  });

  // ── Link form ────────────────────────────────────────────────
  document.getElementById('btn-add-link').addEventListener('click', () => {
    const title = document.getElementById('link-title').value.trim();
    const url   = document.getElementById('link-url').value.trim();

    if (!url) {
      document.getElementById('link-url').focus();
      document.getElementById('link-url').style.borderColor = 'var(--orange)';
      setTimeout(() => { document.getElementById('link-url').style.borderColor = ''; }, 1500);
      return;
    }

    store.link.push({ title: title || url, url });
    document.getElementById('link-title').value = '';
    document.getElementById('link-url').value   = '';
    renderList('link');
  });

  // Allow Enter key in link-url to save
  document.getElementById('link-url').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btn-add-link').click();
  });
})();
