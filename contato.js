(() => {
  if (document.getElementById('contato-widget')) return;
  const API = (window.CV_CONFIG && window.CV_CONFIG.api) || '';
  const apiConfigurada = (/^https:\/\/\S+/.test(API) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(API)) && !API.includes('COLE_AQUI');

  const wrapper = document.createElement('div');
  wrapper.id = 'contato-widget';
  wrapper.innerHTML = `
    <button class="contato-abrir" type="button" aria-haspopup="dialog" aria-controls="contato-dialog" aria-expanded="false">
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 9.5a6.5 6.5 0 0 1-6.5 6.5H4l-1-3.2A6.5 6.5 0 1 1 17 9.5Z"/></svg>
      Contato
    </button>
    <dialog class="contato-dialog" id="contato-dialog" aria-labelledby="contato-titulo">
      <div class="contato-caixa">
        <div class="contato-cabecalho">
          <div>
            <h2 id="contato-titulo">Fale comigo</h2>
            <p>Deixe seu nome, contato e mensagem. Respondo assim que possível. Caso deseje, pode entrar em contato diretamente pelo meu WhatsApp: <a href="https://wa.me/5551999101799" target="_blank" rel="noopener noreferrer">(51) 99910-1799</a></p>
          </div>
          <button class="contato-fechar" type="button" aria-label="Fechar formulário de contato">&times;</button>
        </div>
        <form class="contato-form" id="contato-form" novalidate>
          <label>Nome <input name="nome" required maxlength="80" autocomplete="name"></label>
          <label>E-mail <input name="email" type="email" required maxlength="120" autocomplete="email"></label>
          <label>Telefone (opcional) <input name="telefone" type="tel" maxlength="30" autocomplete="tel" placeholder="(51) 99999-9999"></label>
          <label class="contato-opcao">
            <input name="whatsapp" type="checkbox">
            Prefiro contato por WhatsApp
          </label>
          <label>Mensagem <textarea name="mensagem" required maxlength="2000" rows="4" placeholder="Deixe seu recado..."></textarea></label>
          <button type="submit">Enviar mensagem</button>
          <p class="contato-status" id="contato-status" role="status"></p>
        </form>
      </div>
    </dialog>`;
  document.body.appendChild(wrapper);

  const abrir = wrapper.querySelector('.contato-abrir');
  const dialog = wrapper.querySelector('.contato-dialog');
  const fechar = wrapper.querySelector('.contato-fechar');
  const form = wrapper.querySelector('#contato-form');
  const status = wrapper.querySelector('#contato-status');
  const botao = form.querySelector('button[type="submit"]');
  const emailValido = valor => /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(valor);
  let enviando = false;

  function preencherDoCurriculo() {
    try {
      const salvo = JSON.parse(localStorage.getItem('cvAcesso') || 'null');
      if (salvo && salvo.nome && !form.nome.value.trim()) form.nome.value = salvo.nome;
      if (salvo && salvo.email && !form.email.value.trim()) form.email.value = salvo.email;
    } catch {}
  }

  function abrirFormulario() {
    preencherDoCurriculo();
    status.textContent = '';
    if (typeof dialog.show === 'function') dialog.show();
    else dialog.setAttribute('open', '');
    abrir.setAttribute('aria-expanded', 'true');
    if (!form.nome.value.trim()) form.nome.focus();
    else if (!form.email.value.trim()) form.email.focus();
    else if (!form.mensagem.value.trim()) form.mensagem.focus();
  }

  function fecharFormulario() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    abrir.setAttribute('aria-expanded', 'false');
  }

  abrir.addEventListener('click', () => {
    if (dialog.open) fecharFormulario();
    else abrirFormulario();
  });
  fechar.addEventListener('click', fecharFormulario);
  document.addEventListener('pointerdown', e => {
    if (dialog.open && !dialog.contains(e.target) && !abrir.contains(e.target)) fecharFormulario();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && dialog.open) fecharFormulario();
  });

  form.onsubmit = async e => {
    e.preventDefault();
    if (enviando) return;
    const nome = form.nome.value.trim().replace(/\s+/g, ' ');
    const email = form.email.value.trim().toLowerCase();
    const telefone = form.telefone.value.trim();
    const whatsapp = form.whatsapp.checked;
    const mensagem = form.mensagem.value.trim();

    if (!nome) { status.textContent = 'Informe seu nome.'; form.nome.focus(); return; }
    if (!emailValido(email)) { status.textContent = 'Informe um e-mail válido.'; form.email.focus(); return; }
    if (whatsapp && !telefone) { status.textContent = 'Informe um telefone para contato por WhatsApp.'; form.telefone.focus(); return; }
    if (telefone && telefone.replace(/\D/g, '').length < 8) { status.textContent = 'Informe um telefone válido.'; form.telefone.focus(); return; }
    if (!mensagem) { status.textContent = 'Escreva sua mensagem.'; form.mensagem.focus(); return; }
    if (!apiConfigurada) { status.textContent = 'O envio de mensagens ainda está em configuração. Tente novamente mais tarde.'; return; }

    enviando = true;
    botao.disabled = true;
    status.textContent = 'Enviando mensagem...';
    try {
      const resposta = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ acao: 'contato', nome, email, telefone, whatsapp, mensagem })
      });
      if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
      const dados = await resposta.json();
      if (!dados || !dados.ok) {
        status.textContent = (dados && dados.erro) || 'Não foi possível enviar a mensagem. Tente novamente.';
        return;
      }
      form.mensagem.value = '';
      form.telefone.value = '';
      form.whatsapp.checked = false;
      status.textContent = 'Mensagem enviada! Obrigado pelo contato.';
    } catch (erro) {
      status.textContent = 'Não foi possível enviar a mensagem agora. Verifique sua conexão e tente novamente.';
    } finally {
      enviando = false;
      botao.disabled = false;
    }
  };
})();
