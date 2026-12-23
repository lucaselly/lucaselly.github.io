(() => {
  const botao = document.querySelector('.botao');
  const menu = document.getElementById('menu');

  if (!botao || !menu) return;

  let fixo = false;
  let espera;

  try {
    fixo = sessionStorage.getItem('menuFixo') === '1';
  } catch {}

  const mostrar = aberto => {
    clearTimeout(espera);
    document.body.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
  };

  const fixar = valor => {
    fixo = valor;
    botao.setAttribute('aria-pressed', String(valor));
    try {
      sessionStorage.setItem('menuFixo', valor ? '1' : '0');
    } catch {}
    mostrar(valor);
  };

  for (const el of [botao, menu]) {
    el.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') mostrar(true);
    });
    el.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && !fixo) {
        espera = setTimeout(() => mostrar(false), 200);
      }
    });
  }

  botao.addEventListener('click', () => fixar(!fixo));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') fixar(false);
  });

  fixar(fixo);
})();
