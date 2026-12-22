const WHATS = '553598415608';
const linkWhats = t => `https://wa.me/${WHATS}?text=${encodeURIComponent(t)}`;
const mobile = matchMedia('(max-width:640px)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ================= INTRO: cavalo chegando + título ================= */
const intro = document.getElementById('intro');
const vIntro = document.getElementById('vIntro');
document.body.classList.add('na-intro');
let tocou = false;
const fimIntro = () => { if (!tocou) intro.classList.add('sem-video'); intro.classList.add('fim'); setTimeout(() => document.body.classList.remove('na-intro'), 900); };
vIntro.muted = true; vIntro.defaultMuted = true;
intro.classList.add('logo');
vIntro.addEventListener('playing', () => { tocou = true; intro.classList.remove('sem-video'); });
// mostra o título um pouco antes do cavalo parar
vIntro.addEventListener('timeupdate', () => { if (vIntro.duration && vIntro.currentTime > vIntro.duration - 1.5) fimIntro(); });
setTimeout(() => {
  // sempre deixa o vídeo (ou a foto do cavalo) visível, mesmo se o celular bloquear o vídeo automático
  intro.classList.add('rodando');
  vIntro.play().catch(fimIntro); // bloqueado (modo economia, navegador do app): foto do cavalo + título
  // internet lenta / vídeo travado: não deixa a pessoa esperando
  setTimeout(() => { if (!tocou || vIntro.currentTime < 0.3) fimIntro(); }, 4500);
}, 1300);
// se o vídeo foi bloqueado, o primeiro toque na tela já faz o cavalo correr
const toque = () => { if (!tocou && vIntro.paused) { vIntro.currentTime = 0; vIntro.play().catch(() => {}); } };
addEventListener('touchstart', toque, { once: true, passive: true });
addEventListener('click', toque, { once: true });
vIntro.addEventListener('ended', fimIntro);
vIntro.addEventListener('error', fimIntro);
setTimeout(fimIntro, 11000);
document.getElementById('pular').addEventListener('click', () => {
  tocou = true;
  if (vIntro.duration) vIntro.currentTime = vIntro.duration - 0.05;
  intro.classList.add('rodando'); fimIntro();
});

/* ================= CENAS: cada vídeo toca sozinho quando aparece ================= */
const cenas = [...document.querySelectorAll('.cena')];
const carregaVid = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const v = e.target.querySelector('video');
  if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); v.preload = 'auto'; }
  carregaVid.unobserve(e.target);
}), { rootMargin: '120% 0px' });
const tocaVid = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target.querySelector('video');
  e.target.classList.toggle('vis', e.isIntersecting);
  if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
}), { threshold: 0.35 });
cenas.forEach(c => { carregaVid.observe(c); tocaVid.observe(c); });
// celular em modo economia bloqueia o automático: qualquer toque destrava o vídeo que está na tela
addEventListener('touchstart', () => cenas.forEach(c => { if (c.classList.contains('vis')) { const v = c.querySelector('video'); if (v.paused && v.src) v.play().catch(() => {}); } }), { passive: true });
// intro também pausa quando sai da tela
new IntersectionObserver(e => { if (!e[0].isIntersecting) vIntro.pause(); }, { threshold: 0 }).observe(intro);

/* ================= RITMO: vídeo real por andamento ================= */
const ANDA = {
  passo: { kcal: '200 a 300', nome: 'Passo' },
  trote: { kcal: '350 a 450', nome: 'Trote' },
  galope: { kcal: '500 a 600', nome: 'Galope' },
  salto: { kcal: '500 a 600', nome: 'Salto' },
};
const vR = document.getElementById('vRitmo');
const dicaR = document.getElementById('dicaRitmo');
const kcalEl = document.getElementById('kcal');
new IntersectionObserver(e => { if (e[0].isIntersecting) vR.play().catch(() => {}); else vR.pause(); }, { threshold: 0.2 }).observe(vR);
document.querySelectorAll('#andamentos button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#andamentos button').forEach(x => x.classList.toggle('ativo', x === b));
  const a = b.dataset.a;
  kcalEl.textContent = ANDA[a].kcal; dicaR.textContent = ANDA[a].nome;
  kcalEl.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 350 });
  vR.classList.add('troca');
  setTimeout(() => {
    vR.poster = `video/${a}.webp`; vR.src = `video/${a}.mp4`;
    vR.play().catch(() => {});
    vR.addEventListener('playing', () => vR.classList.remove('troca'), { once: true });
    setTimeout(() => vR.classList.remove('troca'), 1200);
  }, 250);
}));

/* ================= QUIZ ================= */
const Q = {
  inicio: { passo: 'Pergunta 1 de 2', t: 'Para quem é?', op: [
    ['👧', 'Para o meu filho ou filha', 'filho'], ['🙋', 'Para mim', 'mim'], ['🐴', 'Para o meu cavalo', 'cavalo']] },
  filho: { passo: 'Pergunta 2 de 2', t: 'Qual a idade?', op: [
    ['🧒', 'De 4 a 12 anos', 'r_escolinha'], ['🧑', 'Adolescente (13 a 17)', 'r_adol']] },
  mim: { passo: 'Pergunta 2 de 2', t: 'Você já monta?', op: [
    ['🌱', 'Nunca montei', 'r_comecar'], ['🏇', 'Já monto e quero evoluir', 'r_pet'], ['🏆', 'Quero competir', 'r_competir']] },
  cavalo: { passo: 'Pergunta 2 de 2', t: 'O que ele precisa?', op: [
    ['🏠', 'Hospedagem', 'r_hosp'], ['🎯', 'Hospedagem + treinamento', 'r_hosptreino'], ['🌟', 'Formação de cavalo jovem', 'r_jovem']] },
  r_escolinha: { tag: 'Escolinha', t: 'Escolinha de Equitação', p: 'Por estágios: adestramento e salto até o 3º estágio e introdução ao Hipismo Completo no 4º, com cavalos super mansos e muita segurança. Hipismo desenvolve confiança, equilíbrio, coordenação e responsabilidade, e troca um pouco das telas pela natureza.', msg: 'Olá! Vim pelo site e quero matricular meu filho(a) na Escolinha de Equitação da Hípica Da Veiga. Pode me passar os horários e valores?' },
  r_adol: { tag: 'Adolescentes', t: 'Turma das quintas, 17h', p: 'Uma turma especial para adolescentes toda quinta-feira às 17h: aprender hipismo, fazer amizades, desenvolver confiança e viver uma experiência completamente diferente. Vagas super limitadas.', msg: 'Olá! Vim pelo site e quero saber da turma de adolescentes (quintas às 17h) da Hípica Da Veiga.' },
  r_comecar: { tag: 'Primeira vez', t: 'Aula experimental', p: 'Não precisa ter experiência, só vontade de começar. Conheça a estrutura, os cavalos e a metodologia numa aula experimental. Turmas para adultos com horários flexíveis.', msg: 'Olá! Vim pelo site, nunca montei e quero agendar uma aula experimental na Hípica Da Veiga.' },
  r_pet: { tag: 'Refinamento', t: 'PET & Clínicas', p: 'Para quem já tem experiência: o Programa de Treinamento Especial (PET) e as clínicas de hipismo trabalham técnica, postura, equilíbrio e evolução na montaria, de acordo com a sua necessidade.', msg: 'Olá! Vim pelo site, já monto e quero saber do PET (Programa de Treinamento Especial) e das clínicas da Hípica Da Veiga.' },
  r_competir: { tag: 'Alto rendimento', t: 'Time Da Veiga', p: 'Na Da Veiga incentivamos os cavaleiros a competir: é na pista que a evolução acontece de verdade. Treinamento com rotina estruturada e foco em performance, com o professor Carlos Renato Veiga.', msg: 'Olá! Vim pelo site e quero treinar para competir com a equipe da Hípica Da Veiga.' },
  r_hosp: { tag: 'Estabulagem', t: 'Hospedagem completa', p: 'Estrutura completa e cuidados diários para o seu cavalo, num ambiente tranquilo, a 4,6 km do centro de Três Pontas.', msg: 'Olá! Vim pelo site e quero saber sobre a hospedagem de cavalos na Hípica Da Veiga.' },
  r_hosptreino: { tag: 'Estabulagem + treino', t: 'Hospedagem com treinamento', p: 'Treinamento personalizado de acordo com o nível e as necessidades de cada animal. Mesmo quando você não está aqui, o treinamento continua com a nossa equipe.', msg: 'Olá! Vim pelo site e quero hospedar meu cavalo com treinamento na Hípica Da Veiga.' },
  r_jovem: { tag: 'Formação', t: 'Formação de cavalos', p: 'Da iniciação às pistas: cada etapa é feita com paciência, técnica e respeito ao tempo do cavalo, com foco em adestramento, salto ou Hipismo Completo.', msg: 'Olá! Vim pelo site e quero saber sobre a formação/treinamento de um cavalo jovem na Hípica Da Veiga.' },
};
const caixa = document.getElementById('quiz');
function mostra(k, hist = []) {
  const q = Q[k];
  if (q.op) {
    caixa.innerHTML = `<div class="anima"><span class="quiz-passo">${q.passo}</span><h3>${q.t}</h3><div class="opcoes">${q.op.map(o => `<button data-k="${o[2]}"><i>${o[0]}</i>${o[1]}</button>`).join('')}</div>${hist.length ? '<button class="voltar">voltar</button>' : ''}</div>`;
    caixa.querySelectorAll('.opcoes button').forEach(b => b.onclick = () => mostra(b.dataset.k, [...hist, k]));
  } else {
    caixa.innerHTML = `<div class="anima resultado"><span class="tag">${q.tag}</span><h3>${q.t}</h3><p>${q.p}</p><a class="btn btn-vinho" target="_blank" rel="noopener" href="${linkWhats(q.msg)}">Falar no WhatsApp</a><br><button class="voltar">recomeçar</button></div>`;
  }
  const v = caixa.querySelector('.voltar');
  if (v) v.onclick = () => q.op ? mostra(hist[hist.length - 1], hist.slice(0, -1)) : mostra('inicio');
}
mostra('inicio');

/* ================= PÓDIO ================= */
const PODIO = [
  ['ouro', 'Média 1 Profissional', 'Carlos Renato Veiga'],
  ['ouro', 'Preliminar Mirim', 'Helena Magalhães Ferrari'],
  ['prata', 'Média 2 Aberta', 'Helena Coimbra Veiga Brito'],
  ['prata', 'Média 1 Profissional', 'João Vitor Faria'],
  ['prata', 'Preliminar Profissional', 'João Vitor Faria'],
  ['prata', 'Iniciantes B', 'Julia Pinelli'],
  ['prata', 'Novatos', 'Miguel Marques de Brito'],
];
document.getElementById('podio').innerHTML = PODIO.map(([m, c, n]) =>
  `<div class="medalha revela"><span class="m ${m}">${m === 'ouro' ? '1º' : '2º'}</span><div><small>${c}</small><b>${n}</b></div></div>`).join('');

/* ================= detalhes ================= */
const topo = document.querySelector('.topo');
addEventListener('scroll', () => topo.classList.toggle('solido', scrollY > intro.offsetHeight - 80), { passive: true });
document.querySelectorAll('.cab, .card, .quiz, .hosp > *, .aerea, .equipe > *, .destaques figure, .final > *').forEach(e => e.classList.add('revela'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ok'); io.unobserve(e.target); } }), { threshold: 0.12 });
document.querySelectorAll('.revela').forEach(e => io.observe(e));
