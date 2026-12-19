import { TOPICS, TOPIC_INDEX, findSection, findModule, isStub, hasCards, courseProgress } from '../../data/content.js';
import { domainTitle } from '../../data/exam.js';
import { crumbs, rowList, topicBody, copyText, toast, esc } from '../ui.js';
import { icon } from '../icons.js';
import { store } from '../storage.js';
import { termCard, topicCards, savedCount } from '../cards.js';
import { mountPractice } from './practice.js';

export async function renderTopic(root, topicId) {
  const t = TOPICS[topicId];
  if (!t) {
    root.innerHTML = '<p class="empty">Тема не найдена. <a href="#/">На главную</a></p>';
    return;
  }

  const loc = TOPIC_INDEX[topicId] || {};
  const s = loc.sectionId ? findSection(loc.sectionId) : null;
  const m = loc.moduleId ? findModule(loc.sectionId, loc.moduleId) : null;

  const trail = [{ title: 'Главная', href: '#/' }];
  // У раздела-страницы крошка повторяла бы заголовок темы — она не нужна.
  if (s && s.page !== topicId) trail.push({ title: s.title, href: `#/s/${s.id}` });
  if (m && m.page !== topicId) trail.push({ title: m.title, href: `#/m/${s.id}/${m.id}` });
  // Подраздел стоит под темой-родителем (домен Exam Guide): крошка ведёт к ней.
  if (loc.parentId) trail.push({ title: TOPICS[loc.parentId].title, href: `#/t/${loc.parentId}` });
  trail.push({ title: t.title });

  const cards = hasCards(topicId);
  const learned = cards ? await store.getLearned(topicId) : [];
  const total = cards ? topicCards(topicId).length : 0;
  const saved = cards ? await savedCount(topicId) : 0;
  const done = t.curriculum ? await store.getDone(topicId) : [];

  root.innerHTML = `
    ${crumbs(trail)}
    <div class="topic">
    <h1 class="page-title">${esc(t.title)}</h1>
    ${t.domain ? `<p class="domain-tag">${esc(t.domain)} · ${esc(domainTitle(t.domain))}</p>` : ''}

    ${topicBody(t, { learned, cards, topicId, done })}
    ${t.children?.length ? rowList(t.children.map((id) => ({
    href: `#/t/${id}`,
    icon: icon('topic'),
    title: TOPICS[id]?.title || id,
    sub: '',
    meta: isStub(TOPICS[id]) ? '' : '✓',
  }))) : ''}
    ${isStub(t) ? '<p class="empty stub">Конспект ещё не написан.</p>' : ''}

    ${total ? `
      <div class="actions deck-bar">
        <button class="btn primary" id="add-all">Отложить термины для повторения</button>
        <span class="muted" id="deck-state">${saved} из ${total} уже в колоде</span>
      </div>` : ''}

    </div>
    <div id="practice-slot"></div>`;

  const deckState = root.querySelector('#deck-state');
  const refreshDeckState = async () => {
    if (deckState) deckState.textContent = `${await savedCount(topicId)} из ${total} уже в колоде`;
  };

  /*
   * Делегирование вешается на обёртку этой страницы, а не на #app: роутер
   * переиспользует #app между экранами, и слушатели копились бы с каждым
   * заходом в тему — один клик добавлял бы карточку дважды.
   */
  root.querySelector('.topic').addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) { copyText(copy.dataset.copy); return; }

    const term = e.target.closest('[data-add-term]');
    if (term) {
      await store.saveCard(termCard(topicId, Number(term.dataset.addTerm)));
      await store.markLearned(topicId, `term:${term.dataset.addTerm}`);
      term.closest('.term')?.classList.add('known');
      toast('Термин в карточках');
      refreshDeckState();
      return;
    }

    // Номер вопроса в паттерне — прокрутить к вопросу (не ссылкой: хэш занят роутером).
    const jump = e.target.closest('.pat-q');
    if (jump) {
      root.querySelector(`.quiz-item[data-n="${jump.dataset.q}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Sample Questions: первый тап по варианту — ответ, дальше варианты заперты.
    const opt = e.target.closest('.quiz-opt');
    const item = e.target.closest('.quiz-item');
    // Протянул мышью по тексту варианта, чтобы выделить слово, — это не ответ.
    if (opt && String(window.getSelection?.() || '').trim()) return;
    if (opt && item && !item.classList.contains('answered')) {
      const right = Number(item.dataset.correct);
      item.classList.add('answered');
      item.querySelectorAll('.quiz-opt').forEach((b) => {
        const i = Number(b.dataset.i);
        b.classList.toggle('ok', i === right);
        b.classList.toggle('wrong', b === opt && i !== right);
      });
      item.querySelector('.quiz-answer').hidden = false;
      return;
    }
    if (e.target.closest('.quiz-retry') && item) {
      item.classList.remove('answered');
      item.querySelectorAll('.quiz-opt').forEach((b) => b.classList.remove('ok', 'wrong'));
      item.querySelector('.quiz-answer').hidden = true;
    }
  });

  // Варианты — div с role="button": Enter и пробел должны работать как у кнопки.
  root.querySelector('.topic').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('quiz-opt')) {
      e.preventDefault();
      e.target.click();
    }
  });

  root.querySelector('.topic').addEventListener('change', async (e) => {
    const box = e.target.closest('.cur-check');
    if (!box) return;
    const list = await store.setDone(topicId, box.dataset.done, box.checked);
    box.closest('.cur-row')?.classList.toggle('done', box.checked);
    const p = courseProgress(t, list);
    const count = root.querySelector('[data-cur-count]');
    if (p && count) count.textContent = `${p.done} / ${p.total}`;
  });

  root.querySelector('#add-all')?.addEventListener('click', async () => {
    const { added } = await store.addCards(topicCards(topicId));
    toast(added ? `Добавлено карточек: ${added}` : 'Все карточки темы уже в колоде');
    refreshDeckState();
  });

  // Спрашивать по пустому конспекту нечего — панель появляется вместе с текстом.
  if (!isStub(t)) mountPractice(root.querySelector('#practice-slot'), { kind: 'topic', topicId });
}
