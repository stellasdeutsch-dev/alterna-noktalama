/* ============================================================
   ALTERNA — noktalama işaretleri
   ============================================================ */

/* ---- ССЫЛКИ: поменяй здесь, и они подставятся во все кнопки ---- */
const LINKS = {
  checkout : 'https://app.lava.top/products/2cdbb9f8-e65b-443e-8d2c-4fea4c121e41'
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reveal-on-scroll only exists when JS + IO are available, so content can
   never get stuck invisible. */
const HAS_IO = 'IntersectionObserver' in window;
if (HAS_IO && !reduce) document.documentElement.classList.add('rv');

/* ---------- ссылки ---------- */
document.querySelectorAll('[data-cta]').forEach(a => {
  a.href = LINKS.checkout; a.target = '_blank'; a.rel = 'noopener';
});
document.getElementById('yr').textContent = new Date().getFullYear();

/* ---------- reading progress ---------- */
const bar = document.getElementById('progress');
const topbar = document.getElementById('topbar');
let ticking = false;

function onScroll(){
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`;

  // topbar color inversion over dark sections
  const probe = topbar.offsetHeight / 2;
  let dark = false;
  document.querySelectorAll('.sec--dark, .marquee--dark').forEach(s => {
    const r = s.getBoundingClientRect();
    if (r.top <= probe && r.bottom >= probe) dark = true;
  });
  topbar.classList.toggle('is-dark', dark);
  ticking = false;
}
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
onScroll();

/* ---------- hero intro ---------- */
requestAnimationFrame(() => document.getElementById('hero').classList.add('is-in'));

/* ---------- marquee: duplicate for seamless loop ---------- */
document.querySelectorAll('.marquee__track').forEach(t => {
  t.innerHTML += t.innerHTML;
});

/* ---------- reveal + one-shot animations ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

if (HAS_IO && !reduce) {
  document.querySelectorAll('[data-rv]').forEach((el, i) => {
    el.style.transitionDelay = (Math.min(i % 5, 4) * 0.06) + 's';
    io.observe(el);
  });
}

/* ---------- counters ---------- */
function animateCount(el){
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  if (reduce) { el.textContent = target.toLocaleString('ru-RU') + suffix; return; }
  const dur = 1500, t0 = performance.now();
  const step = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toLocaleString('ru-RU') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const ioCount = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    animateCount(e.target);
    ioCount.unobserve(e.target);
  });
}, { threshold: 0.6 });
if (HAS_IO) document.querySelectorAll('[data-count]').forEach(el => ioCount.observe(el));
else document.querySelectorAll('[data-count]').forEach(animateCount);

/* ---------- bars + donut ---------- */
function fillNow(el){
  if (el.dataset.w) el.style.width = el.dataset.w + '%';
  if (el.dataset.arc) {
    const c = 2 * Math.PI * el.r.baseVal.value;
    el.style.strokeDasharray = `${c * parseFloat(el.dataset.arc)} ${c}`;
  }
}
const ioFill = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    setTimeout(() => fillNow(e.target), 150);
    ioFill.unobserve(e.target);
  });
}, { threshold: 0.4 });
document.querySelectorAll('[data-w],[data-arc]').forEach(el => HAS_IO ? ioFill.observe(el) : fillNow(el));

/* ---------- videos: play only when visible ---------- */
function tryPlay(v){
  if (v.readyState >= 2) { v.play().catch(() => {}); return; }
  v.preload = 'auto';
  v.addEventListener('loadeddata', () => {
    if (v.dataset.visible === '1') v.play().catch(() => {});
  }, { once: true });
  v.load();
}
const ioVid = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.dataset.visible = '1'; tryPlay(v); }
    else { v.dataset.visible = '0'; v.pause(); }
  });
}, { threshold: 0.2, rootMargin: '150px 0px' });
if (HAS_IO) document.querySelectorAll('video[data-autoplay]').forEach(v => ioVid.observe(v));

/* ============================================================
   COMMA TOGGLE MACHINE
   ============================================================ */
const CM = [
  {
    mark: ',',
    words: ['Çocuk', '\u0000', 'doktoru', 'arıyor.'],
    off: { ru: 'Он ищет детского врача.',
           why: '<b>çocuk doktoru</b> — это одно понятие, «детский врач». Слова склеены, между ними ничего не стоит.' },
    on:  { ru: 'Ребёнок ищет врача.',
           why: 'Запятая отрезала <b>çocuk</b> от соседа и сделала его подлежащим. Ребёнок теперь сам кого-то ищет.' }
  },
  {
    mark: ',',
    words: ['Müdürün', '\u0000', 'sekreterine', 'söyledi.'],
    off: { ru: 'Он сказал секретарю директора.',
           why: '<b>müdürün sekreteri</b> — «секретарь директора». Директор тут не действует, он просто владелец секретаря.' },
    on:  { ru: 'Директор сказал своему секретарю.',
           why: 'Запятая выдернула <b>müdürün</b> вперёд и сделала его тем, кто говорит. Другой человек — другое действие.' }
  },
  {
    mark: '.',
    words: ['4', '\u0000', 'başkan'],
    off: { ru: '4 президента.',
           why: 'Без точки цифра просто считает. Четыре разных человека.' },
    on:  { ru: '4-й президент.',
           why: 'Точка после числа делает его порядковым. Один человек, четвёртый по счёту. И <b>Başkan</b> тут пишется с большой.' }
  }
];

const cmLine = document.getElementById('cmLine');
const cmRu   = document.getElementById('cmRu');
const cmWhy  = document.getElementById('cmWhy');
const cmHint = document.getElementById('cmHint');
const cmBtns = [...document.querySelectorAll('[data-cm]')];

let cmIdx = 0, cmOn = false;

function renderCM(animateMark){
  const d = CM[cmIdx];
  cmLine.innerHTML = '';
  d.words.forEach(w => {
    if (w === '\u0000') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cm__mark' + (cmOn ? ' is-on' : '');
      b.textContent = d.mark;
      b.setAttribute('aria-pressed', String(cmOn));
      b.setAttribute('aria-label', cmOn ? 'убрать знак' : 'поставить знак');
      b.addEventListener('click', () => { cmOn = !cmOn; renderCM(true); });
      cmLine.appendChild(b);
    } else {
      const s = document.createElement('span');
      s.className = 'cm__w';
      // the third example capitalises the noun once the dot makes it ordinal
      s.textContent = (cmIdx === 2 && w === 'başkan' && cmOn) ? 'Başkan' : w;
      cmLine.appendChild(s);
    }
  });
  const state = cmOn ? d.on : d.off;
  cmRu.textContent = state.ru;
  cmWhy.innerHTML  = state.why;
  cmHint.textContent = cmOn
    ? 'Нажми ещё раз, чтобы убрать знак'
    : 'Нажми на пунктирную клетку, чтобы поставить знак';
  cmBtns.forEach((b, i) => b.classList.toggle('is-on', i === cmIdx));
  if (animateMark && !reduce) {
    cmRu.animate([{opacity:0, transform:'translateY(6px)'},{opacity:1, transform:'none'}],
                 {duration:340, easing:'cubic-bezier(.16,1,.3,1)'});
  }
}
cmBtns.forEach((b, i) => b.addEventListener('click', () => { cmIdx = i; cmOn = false; renderCM(true); }));
renderCM(false);

/* flip it once by itself when it scrolls into view */
let cmAuto = true;
const ioCm = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting || !cmAuto || reduce) return;
    cmAuto = false;
    setTimeout(() => { cmOn = true;  renderCM(true); }, 1300);
    setTimeout(() => { cmOn = false; renderCM(true); }, 3400);
  });
}, { threshold: 0.5 });
if (HAS_IO) ioCm.observe(document.getElementById('cm'));

/* ============================================================
   QUIZ
   ============================================================ */
const QUESTIONS = [
  {
    q: 'Çocuk doktoru arıyor. Что здесь написано?',
    o: ['Ребёнок ищет врача', 'Он ищет детского врача', 'Врач ищет ребёнка'],
    a: 1,
    f: 'Запятой нет — значит <b>çocuk doktoru</b> склеилось в «детского врача». Поставь запятую после çocuk, и ребёнок сам пойдёт кого-то искать.'
  },
  {
    q: 'Как написать «4-й президент»?',
    o: ['4 başkan', '4, başkan', '4. Başkan'],
    a: 2,
    f: 'Точка после числа делает его порядковым. Без точки <b>4 başkan</b> — это четыре разных президента.'
  },
  {
    q: 'Elma, armut, portakal ___ mandalina sepette yer aldı.',
    o: ['ve — запятая перед ним не нужна', ', ve — нужны оба знака', 've, — сначала союз, потом запятая'],
    a: 0,
    f: 'Запятая разделяет однородные члены только там, где нет союза. Перед <b>ve</b> она не ставится.'
  },
  {
    q: 'Какой знак делит перечисление на подгруппы: «огурцы и помидоры ___ яблоки и груши»?',
    o: ['virgül  ,', 'noktalı virgül  ;', 'iki nokta  :'],
    a: 1,
    f: 'Внутри группы работает <i>ve</i>, а сами группы разделяет <b>noktalı virgül</b> — точка с запятой.'
  },
  {
    q: 'Uçak 11___20\'de havalandı. Что стоит между часами и минутами?',
    o: ['двоеточие', 'точка', 'запятая'],
    a: 1,
    f: 'В турецком время разделяется <b>точкой</b>, а не двоеточием: 11.20. Та же точка делит и даты: 29.10.2023.'
  },
  {
    q: 'Sizi geri arayacaklar, dedi. Зачем здесь запятая?',
    o: ['Это перечисление', 'Отделяет слова автора после прямой речи', 'Выделяет вводное слово'],
    a: 1,
    f: 'В турецком слова автора часто идут <b>после</b> реплики и отделяются запятой. Дословно: «вам перезвонят, сказал».'
  },
  {
    q: 'Какая частица тянет за собой soru işareti?',
    o: ['ki', 'mi / mı / mu / mü', 'de / da'],
    a: 1,
    f: 'Вопрос в турецком собирает частица <b>mi / mı / mu / mü</b>. Есть она — в конце будет знак вопроса, даже если фраза выглядит как утверждение.'
  },
  {
    q: 'Главное отличие турецкой запятой от русской:',
    o: ['Она разделяет, а не обособляет', 'Она ставится только в конце', 'Она заменяет двоеточие'],
    a: 0,
    f: 'В русском запятая <i>обособляет</i> оборот. В турецком она <b>разделяет</b>: говорит, что слово стоит само по себе и не приклеивается к соседу. Отсюда и все смены смысла.'
  }
];

const qText = document.getElementById('qText');
const qOpts = document.getElementById('qOpts');
const qFb = document.getElementById('qFb');
const qCount = document.getElementById('qCount');
const qScore = document.getElementById('qScore');
const qFill = document.getElementById('qFill');
const qLive = document.getElementById('qLive');
const qDone = document.getElementById('qDone');
const qFinal = document.getElementById('qFinal');
const qVerdict = document.getElementById('qVerdict');

let qi = 0, score = 0, locked = false;
const KEYS = ['A', 'B', 'C', 'D'];

function paintQuiz(){
  const d = QUESTIONS[qi];
  locked = false;
  qText.innerHTML = d.q.replace(/___/g, '<code>___</code>');
  qOpts.innerHTML = '';
  d.o.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = `<span>${opt}</span><span class="opt__k">${KEYS[i]}</span>`;
    b.addEventListener('click', () => answer(i, b));
    qOpts.appendChild(b);
  });
  qFb.innerHTML = '';
  qCount.textContent = `Вопрос ${qi + 1} из ${QUESTIONS.length}`;
  qScore.textContent = `Верно: ${score}`;
  qFill.style.width = (qi / QUESTIONS.length * 100) + '%';
}

function answer(i, btn){
  if (locked) return;
  locked = true;
  const d = QUESTIONS[qi];
  const buttons = [...qOpts.children];
  buttons.forEach((b, bi) => {
    b.disabled = true;
    if (bi === d.a) b.classList.add('is-right');
    else if (bi === i) b.classList.add('is-wrong');
  });
  if (i === d.a) score++;
  qScore.textContent = `Верно: ${score}`;
  qFill.style.width = ((qi + 1) / QUESTIONS.length * 100) + '%';
  qFb.innerHTML = (i === d.a ? '' : '<b>Не то. </b>') + d.f;

  setTimeout(() => {
    qi++;
    if (qi < QUESTIONS.length) paintQuiz();
    else finish();
  }, i === d.a ? 1500 : 3000);
}

function finish(){
  qLive.style.display = 'none';
  qDone.classList.add('is-on');
  qFinal.textContent = `${score}/${QUESTIONS.length}`;
  qCount.textContent = 'Готово';
  const v = score === QUESTIONS.length
    ? 'Идеально. Тема закрыта. Так закрываются и остальные 127.'
    : score >= 6
      ? 'Хорошо. Осталось довести до автоматизма — а это уже вопрос повторений, а не понимания.'
      : score >= 4
        ? 'Нормальный результат для первого раза. Прокрути урок вверх и пройди ещё раз — со второго захода почти всегда 7–8.'
        : 'Не расстраивайся. Турецкая пунктуация ломает почти всех, кто пришёл из русского. Перечитай урок — он никуда не денется.';
  qVerdict.textContent = v;
}

document.getElementById('qRetry').addEventListener('click', () => {
  qi = 0; score = 0;
  qDone.classList.remove('is-on');
  qLive.style.display = '';
  paintQuiz();
});

paintQuiz();

/* ============================================================
   ACCORDION
   ============================================================ */
document.querySelectorAll('#acc .acc__i').forEach(item => {
  const btn = item.querySelector('.acc__btn');
  const panel = item.querySelector('.acc__panel');
  btn.addEventListener('click', () => {
    const open = item.classList.contains('is-open');
    document.querySelectorAll('#acc .acc__i.is-open').forEach(o => {
      o.classList.remove('is-open');
      o.querySelector('.acc__panel').style.height = '0px';
    });
    if (!open) {
      item.classList.add('is-open');
      panel.style.height = panel.firstElementChild.offsetHeight + 'px';
    }
  });
});
addEventListener('resize', () => {
  const open = document.querySelector('#acc .acc__i.is-open');
  if (open) {
    const p = open.querySelector('.acc__panel');
    p.style.height = p.firstElementChild.offsetHeight + 'px';
  }
});

/* ============================================================
   MAGNETIC BUTTONS (pointer-fine only)
   ============================================================ */
if (matchMedia('(pointer:fine)').matches && !reduce) {
  document.querySelectorAll('.btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.16;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

/* ---------- smooth anchor with topbar offset ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    const t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    const y = t.getBoundingClientRect().top + scrollY - topbar.offsetHeight - 8;
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });
});
