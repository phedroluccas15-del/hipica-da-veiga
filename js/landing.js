const WHATS = '553598415608';
const body = document.body;

/* ---------- modo: aulas x hospedagem ---------- */
const botoes = document.querySelectorAll('.modos button');
function modo(m) {
  body.dataset.modo = m;
  botoes.forEach(b => b.classList.toggle('ativo', b.dataset.m === m));
  history.replaceState(null, '', m === 'hosp' ? '#hospedagem' : location.pathname);
}
botoes.forEach(b => b.addEventListener('click', () => modo(b.dataset.m)));
if (location.hash === '#hospedagem') modo('hosp');

/* ---------- promoção de dezembro (some sozinha em 01/01/2027) ---------- */
const fimPromo = new Date('2027-01-01T00:00:00-03:00');
const promo = document.getElementById('promo'), seloPromo = document.getElementById('seloPromo');
function contaPromo() {
  const ms = fimPromo - new Date();
  if (ms <= 0) { promo.remove(); seloPromo.remove(); return false; }
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24;
  document.getElementById('falta').textContent = d > 0 ? `faltam ${d} dia${d > 1 ? 's' : ''} e ${h}h` : `últimas ${h}h`;
  return true;
}
if (contaPromo()) setInterval(contaPromo, 60000);

/* ---------- formulário -> WhatsApp ---------- */
document.getElementById('formLp').addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  let t;
  if (body.dataset.modo === 'hosp') {
    t = `Olá! Sou ${f.nome} e vim pela página da Hípica Da Veiga.\nTenho interesse em: ${f.servico}` + (f.cavalo ? `\nCavalo: ${f.cavalo}` : '') + `\nPode me passar valores e disponibilidade?`;
  } else {
    t = `Olá! Sou ${f.nome} e vim pela página de Matrículas 2027 da Hípica Da Veiga.\nA aula é: ${f.quem}` + (f.idade ? `\nIdade: ${f.idade}` : '') + `\nExperiência: ${f.exp}\nQuero agendar uma aula experimental e saber horários e valores.`;
  }
  window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(t)}`, '_blank');
});

/* ---------- vídeo do topo: aula (Quero montar) ou baia (Tenho um cavalo) ---------- */
const vids = document.querySelectorAll('.lp-hero video');
function tocaHero() {
  vids.forEach(v => {
    const ativo = v.dataset.m === (body.dataset.modo || 'aulas');
    v.classList.toggle('ativo', ativo);
    if (ativo) v.play().catch(() => {}); else v.pause();
  });
}
botoes.forEach(b => b.addEventListener('click', tocaHero));
tocaHero();
