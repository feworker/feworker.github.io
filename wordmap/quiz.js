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
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
})();
