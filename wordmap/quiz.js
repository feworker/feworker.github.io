(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'wordmap-progress-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) {}
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  const remember = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch (_) {} };
  $('btnPrint').addEventListener('click', () => window.print());
  document.querySelectorAll('.word-card, .check-row').forEach(card => {
    const word = card.dataset.word;
    const cardKey = word ? `word:${word}` : `chapter:${card.dataset.check}`;
    const cls = word ? 'is-done' : 'done';
    card.classList.toggle(cls, saved[cardKey] === true);
    card.setAttribute('aria-pressed', String(saved[cardKey] === true));
    card.addEventListener('click', () => {
      saved[cardKey] = !card.classList.contains(cls);
      document.querySelectorAll(word ? '.word-card' : '.check-row').forEach(peer => {
        if ((word ? peer.dataset.word : peer.dataset.check) === (word || card.dataset.check)) {
          peer.classList.toggle(cls, saved[cardKey]);
          peer.setAttribute('aria-pressed', String(saved[cardKey]));
        }
      });
      remember();
    });
  });
  const words = [];
  const seen = new Set();
  document.querySelectorAll('.chapter').forEach((chapter, group) => {
    const cards = chapter.querySelectorAll('.word-card');
    if (!cards.length) return;
    const title = chapter.querySelector('h2').textContent.trim();
    const option = document.createElement('option');
    option.value = String(group); option.textContent = title;
    $('quizScope').append(option);
    cards.forEach(card => {
      const word = card.querySelector('.word').textContent.trim();
      const meaning = card.querySelector('.meaning').textContent.trim();
      if (!seen.has(word)) { words.push({ word, meaning, group }); seen.add(word); }
    });
  });
  const analyses = new Map([...document.querySelectorAll('.word-analysis')].map(detail => [detail.dataset.analysisWord, detail]));
  $('expandAnalysis').addEventListener('click', () => analyses.forEach(detail => { detail.open = true; }));
  $('collapseAnalysis').addEventListener('click', () => analyses.forEach(detail => { detail.open = false; }));
  const showAnalysis = word => {
    const source = analyses.get(word);
    $('quizAnalysis').replaceChildren();
    $('quizAnalysis').hidden = !source;
    if (!source) return;
    const panel = document.createElement('div'); panel.className = 'word-analysis';
    const label = source.querySelector('.analysis-kind').cloneNode(true);
    panel.append(label, source.querySelector('.analysis-content').cloneNode(true));
    $('quizAnalysis').append(panel);
  };
  const mistakeKey = 'wordmap-mistakes-v1';
  let history = {};
  try { history = JSON.parse(localStorage.getItem(mistakeKey) || '{}') || {}; } catch (_) {}
  if (!history || typeof history !== 'object' || Array.isArray(history)) history = {};
  // Only retain actual vocabulary with valid counters; local data is not executable content.
  history = Object.fromEntries(Object.entries(history).filter(([word, entry]) => seen.has(word) && entry && typeof entry === 'object' && Number.isSafeInteger(entry.wrong) && entry.wrong > 0));
  const repeated = () => words.filter(word => history[word.word]?.wrong >= 2).sort((a, b) => history[b.word].wrong - history[a.word].wrong || a.word.localeCompare(b.word));
  const updateMistakes = () => {
    const count = repeated().length;
    $('mistakeCount').textContent = count ? `有 ${count} 个单词累计答错至少 2 次，可以导出或专项练习。` : '暂时没有反复错词；累计答错 2 次后即可导出。';
    $('exportMistakes').disabled = !count; $('practiceRepeated').disabled = !count;
  };
  const recordMistake = word => {
    const now = new Date().toISOString();
    const old = history[word];
    history[word] = { wrong: (old?.wrong || 0) + 1, firstWrong: old?.firstWrong || now, lastWrong: now };
    try { localStorage.setItem(mistakeKey, JSON.stringify(history)); } catch (_) {}
    updateMistakes();
  };
  updateMistakes();
  $('exportMistakes').addEventListener('click', () => {
    const list = repeated();
    if (!list.length) return;
    const now = new Date();
    const stamp = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
    const lines = ['单词地图 · 反复错词本', `导出日期：${stamp}`, '范围：本设备累计答错至少 2 次的单词（包括错题重练）', `共 ${list.length} 个单词`, ''];
    list.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.word}`, `中文：${item.meaning}`, `累计答错：${history[item.word].wrong} 次`);
      const source = analyses.get(item.word);
      if (source) {
        lines.push(`解析类型：${source.querySelector('.analysis-kind').textContent}`);
        source.querySelectorAll('.analysis-content li').forEach(part => lines.push(`  ${part.querySelector('b').textContent} — ${part.querySelector('span').textContent}`));
        lines.push(`说明：${source.querySelector('.analysis-content p').textContent}`);
      }
      lines.push('');
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `wordmap-mistakes-${stamp}.txt`;
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    $('exportStatus').textContent = `已生成 ${list.length} 个反复错词的 TXT；可在下载中查看，或保存到“文件”。`;
  });
  $('practiceRepeated').addEventListener('click', () => {
    const pool = repeated(); if (!pool.length) return;
    start(pool, true); $('quiz').scrollIntoView({ block: 'start' });
  });
  let round = [], answers = [], position = 0, answered = false, retryMode = false;
  const shuffle = items => {
    const array = [...items];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };
  const best = () => {
    $('quizBest').textContent = Number.isFinite(saved.best) ? `10 题测验最佳成绩：${saved.best} / 10` : '每次随机出题，答完后可以重练错题。';
  };
  best();
  function start(pool, retry = false) {
    round = shuffle(pool).slice(0, 10); answers = []; position = 0; retryMode = retry;
    $('quizSetup').hidden = true; $('quizResult').hidden = true; $('quizStage').hidden = false;
    render();
  }
  function render() {
    answered = false;
    const current = round[position];
    $('quizProgress').textContent = `${retryMode ? '错题重练 · ' : ''}第 ${position + 1} / ${round.length} 题`;
    $('quizCorrect').textContent = `已答对 ${answers.filter(a => a.correct).length} 题`;
    $('quizBar').max = round.length; $('quizBar').value = position;
    $('quizQuestion').textContent = current.word;
    $('quizAnalysis').replaceChildren(); $('quizAnalysis').hidden = true;
    $('quizFeedback').textContent = ''; $('quizFeedback').className = 'quiz-feedback';
    $('quizNext').disabled = true;
    $('quizNext').textContent = position === round.length - 1 ? '查看成绩' : '下一题';
    const meanings = [...new Set(words.map(w => w.meaning))].filter(m => m !== current.meaning);
    const options = shuffle([current.meaning, ...shuffle(meanings).slice(0, 3)]);
    $('quizOptions').replaceChildren();
    options.forEach(meaning => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'quiz-option'; button.textContent = meaning;
      button.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const correct = meaning === current.meaning;
        answers.push({ ...current, selected: meaning, correct });
        if (!correct) recordMistake(current.word);
        showAnalysis(current.word);
        $('quizOptions').querySelectorAll('button').forEach(option => {
          option.disabled = true;
          if (option.textContent === current.meaning) { option.classList.add('correct'); option.textContent += ' · 正确答案'; }
        });
        if (!correct) { button.classList.add('incorrect'); button.textContent += ' · 你的选择'; }
        $('quizFeedback').className = `quiz-feedback ${correct ? 'correct' : 'incorrect'}`;
        $('quizFeedback').textContent = correct ? '答对了！继续加油。' : `再记一次：${current.word} = ${current.meaning}`;
        $('quizCorrect').textContent = `已答对 ${answers.filter(a => a.correct).length} 题`;
        $('quizBar').value = position + 1;
        $('quizNext').disabled = false; $('quizNext').focus();
      });
      $('quizOptions').append(button);
    });
    $('quizQuestion').focus({ preventScroll: true });
  }
  function finish() {
    const score = answers.filter(a => a.correct).length;
    const mistakes = answers.filter(a => !a.correct);
    if (!retryMode && round.length === 10) { saved.best = Math.max(Number(saved.best) || 0, score); remember(); best(); }
    $('quizStage').hidden = true; $('quizResult').hidden = false;
    $('quizScore').textContent = `${score} / ${round.length}`;
    $('quizSummary').textContent = score === round.length ? '全部答对！你把这些单词记得很牢。' : `完成啦！答对 ${score} 题，下面 ${mistakes.length} 个单词再复习一下。`;
    $('quizMistakes').replaceChildren();
    mistakes.forEach(item => {
      const row = document.createElement('li');
      const word = document.createElement('b'); word.textContent = item.word;
      row.append(word, document.createTextNode(` — ${item.meaning}（你选了：${item.selected}）`));
      $('quizMistakes').append(row);
    });
    $('quizRetry').hidden = !mistakes.length;
    $('quizRetry').onclick = () => start(mistakes, true);
    $('quizScore').focus({ preventScroll: true });
  }
  $('quizStart').addEventListener('click', () => {
    const scope = $('quizScope').value;
    start(scope === 'all' ? words : words.filter(w => String(w.group) === scope));
  });
  $('quizNext').addEventListener('click', () => { if (!answered) return; if (++position < round.length) render(); else finish(); });
  const reset = () => { $('quizStage').hidden = true; $('quizResult').hidden = true; $('quizSetup').hidden = false; $('quizStart').focus(); };
  $('quizExit').addEventListener('click', reset);
  $('quizAgain').addEventListener('click', reset);
  window.addEventListener('storage', event => {
    if (event.key !== mistakeKey) return;
    try {
      const incoming = JSON.parse(event.newValue || '{}');
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return;
      history = Object.fromEntries(Object.entries(incoming).filter(([word, entry]) => seen.has(word) && entry && Number.isSafeInteger(entry.wrong) && entry.wrong > 0));
      updateMistakes();
    } catch (_) {}
  });
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
})();
