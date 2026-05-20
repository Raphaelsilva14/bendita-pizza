/**
 * script.js — Bendita Pizza Login
 * Validação de formulário, toggle de senha, modal de recuperação
 * e redirecionamento para o painel administrativo.
 */

// ============================================================
// SELETORES — pegamos os elementos do HTML pelo ID
// ============================================================
const loginForm     = document.getElementById('loginForm');
const emailInput    = document.getElementById('email');
const passwordInput = document.getElementById('password');
const emailGroup    = document.getElementById('emailGroup');
const passwordGroup = document.getElementById('passwordGroup');
const emailError    = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const btnLogin      = document.getElementById('btnLogin');

const togglePw      = document.getElementById('togglePw');

const forgotLink    = document.getElementById('forgotLink');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalClose    = document.getElementById('modalClose');
const btnReset      = document.getElementById('btnReset');
const resetEmail    = document.getElementById('resetEmail');

// ============================================================
// CREDENCIAIS SIMULADAS (substituir por chamada de API real)
// Em produção, NUNCA valide credenciais no frontend!
// ============================================================
const FAKE_EMAIL    = 'admin@benditapizza.com';
const FAKE_PASSWORD = '123456';

// ============================================================
// UTILITÁRIOS DE VALIDAÇÃO
// ============================================================

/** Testa se o email tem formato válido usando Regex */
function isValidEmail(value) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(value.trim());
}

/**
 * Adiciona ou remove a classe 'has-error' no grupo do campo.
 * O CSS usa essa classe para exibir a mensagem de erro.
 */
function setFieldError(group, errorEl, message, hasError) {
  if (hasError) {
    group.classList.add('has-error');
    if (message) errorEl.textContent = message;
  } else {
    group.classList.remove('has-error');
  }
}

/** Valida todos os campos; retorna true somente se tudo estiver ok */
function validateForm() {
  let valid = true;

  // --- Validação do e-mail ---
  if (!emailInput.value.trim()) {
    setFieldError(emailGroup, emailError, 'O e-mail é obrigatório.', true);
    valid = false;
  } else if (!isValidEmail(emailInput.value)) {
    setFieldError(emailGroup, emailError, 'Por favor, insira um e-mail válido.', true);
    valid = false;
  } else {
    setFieldError(emailGroup, emailError, '', false);
  }

  // --- Validação da senha ---
  if (!passwordInput.value) {
    setFieldError(passwordGroup, passwordError, 'A senha não pode estar vazia.', true);
    valid = false;
  } else if (passwordInput.value.length < 6) {
    setFieldError(passwordGroup, passwordError, 'A senha deve ter ao menos 6 caracteres.', true);
    valid = false;
  } else {
    setFieldError(passwordGroup, passwordError, '', false);
  }

  return valid;
}

// ============================================================
// LIMPAR ERRO AO DIGITAR (UX progressiva)
// O erro some assim que o usuário corrige o campo
// ============================================================
emailInput.addEventListener('input', () => {
  if (emailGroup.classList.contains('has-error') && isValidEmail(emailInput.value)) {
    setFieldError(emailGroup, emailError, '', false);
  }
});

passwordInput.addEventListener('input', () => {
  if (passwordGroup.classList.contains('has-error') && passwordInput.value.length >= 6) {
    setFieldError(passwordGroup, passwordError, '', false);
  }
});

// ============================================================
// SUBMISSÃO DO FORMULÁRIO — evento principal de login
// ============================================================
loginForm.addEventListener('submit', async (e) => {
  // 1. Impede o recarregamento padrão da página
  e.preventDefault();

  // 2. Valida os campos; para aqui se houver erros
  if (!validateForm()) return;

  // 3. Ativa o estado de carregamento no botão
  btnLogin.classList.add('loading');
  btnLogin.disabled = true;

  try {
    // --------------------------------------------------------
    // SIMULAÇÃO DE AUTENTICAÇÃO (substitua pelo fetch real)
    //
    // Exemplo de integração com backend:
    //
    // const response = await fetch('/api/auth/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     email: emailInput.value.trim(),
    //     password: passwordInput.value,
    //   }),
    // });
    // if (!response.ok) throw new Error('Credenciais inválidas.');
    // const data = await response.json();
    // sessionStorage.setItem('userName', data.name);
    // window.location.href = 'dashboard.html';
    // --------------------------------------------------------

    // Simula latência de rede (remova em produção)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const emailOk    = emailInput.value.trim() === FAKE_EMAIL;
    const passwordOk = passwordInput.value      === FAKE_PASSWORD;

    if (emailOk && passwordOk) {
      // 4a. Login bem-sucedido:
      //     Salva o e-mail na sessão para usar no dashboard
      sessionStorage.setItem('userEmail', emailInput.value.trim());
      sessionStorage.setItem('userName', 'Administrador');

      // 5. Redireciona para o painel administrativo
      window.location.href = 'dashboard.html';

    } else {
      // 4b. Credenciais incorretas: mostra erro nos campos
      setFieldError(emailGroup,    emailError,    'E-mail ou senha incorretos.', true);
      setFieldError(passwordGroup, passwordError, 'E-mail ou senha incorretos.', true);
    }

  } catch (err) {
    console.error('Erro ao fazer login:', err);
    alert('❌ Erro de conexão. Tente novamente mais tarde.');
  } finally {
    // Restaura o botão independentemente do resultado
    btnLogin.classList.remove('loading');
    btnLogin.disabled = false;
  }
});

// ============================================================
// TOGGLE MOSTRAR / OCULTAR SENHA
// ============================================================
const eyeOpenSVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;

const eyeClosedSVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>`;

togglePw.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  togglePw.innerHTML = isPassword ? eyeClosedSVG : eyeOpenSVG;
  togglePw.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
});

// ============================================================
// MODAL — ESQUECEU A SENHA
// ============================================================

function openModal() {
  modalBackdrop.classList.add('open');
  resetEmail.focus();
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalBackdrop.classList.remove('open');
  document.body.style.overflow = '';
  resetEmail.value = '';
}

forgotLink.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);

// Fecha ao clicar fora do modal
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// Fecha com tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
});

// Botão de envio de recuperação de senha
btnReset.addEventListener('click', async () => {
  const email = resetEmail.value.trim();

  if (!email || !isValidEmail(email)) {
    resetEmail.style.borderColor = '#C0392B';
    resetEmail.focus();
    return;
  }
  resetEmail.style.borderColor = '';

  btnReset.classList.add('loading');
  btnReset.disabled = true;

  try {
    // TODO: await fetch('/api/auth/forgot-password', { method:'POST', body: JSON.stringify({email}) });
    await new Promise((r) => setTimeout(r, 1400));
    alert(`📧 Instruções enviadas para ${email}!`);
    closeModal();
  } catch (err) {
    alert('❌ Erro ao enviar. Tente novamente mais tarde.');
  } finally {
    btnReset.classList.remove('loading');
    btnReset.disabled = false;
  }
});
