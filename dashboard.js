/**
 * dashboard.js — Painel Administrativo Bendita Pizza
 *
 * Seções:
 *  1.  Autenticação — protege a página contra acesso direto
 *  2.  Dados do usuário — preenche topbar e sidebar
 *  3.  Navegação entre abas (páginas)
 *  4.  Data/hora em tempo real
 *  5.  Cards de estatísticas animados (aba Dashboard)
 *  6.  Tabela de pedidos recentes (aba Dashboard)
 *  7.  Ranking de itens mais pedidos (aba Dashboard)
 *  8.  Capa da pizzaria — upload e localStorage
 *  9.  Logo da pizzaria — upload e localStorage
 * 10.  Nome da pizzaria — edição inline e localStorage
 * 11.  Categorias do cardápio — CRUD completo com localStorage
 * 12.  Sidebar mobile (hambúrguer)
 * 13.  Logout
 */

'use strict';

// ============================================================
// 1. AUTENTICAÇÃO
// Se o usuário não passou pelo login, volta para index.html
// ============================================================
const userEmail = sessionStorage.getItem('userEmail');
const userName  = sessionStorage.getItem('userName') || 'Administrador';

if (!userEmail) {
  window.location.href = 'index.html';
}

// ============================================================
// 2. DADOS DO USUÁRIO NO CABEÇALHO
// ============================================================
document.getElementById('userName').textContent  = userName;
document.getElementById('userEmail').textContent = userEmail;
document.getElementById('userAvatar').textContent = userName.charAt(0).toUpperCase();
document.getElementById('welcomeMsg').textContent =
  `Olá, ${userName}! Aqui está o resumo do dia na sua pizzaria.`;

// ============================================================
// 3. NAVEGAÇÃO ENTRE ABAS
// Cada .nav-item tem data-page="nome"; cada .page tem id="page-nome"
// ============================================================
const navItems = document.querySelectorAll('.nav-item');
const pages    = document.querySelectorAll('.page');
const topbarTitle = document.getElementById('topbarTitle');

// Nomes de exibição para cada aba
const pageTitles = {
  dashboard:    'Dashboard',
  cardapio:     'Cardápio',
  pedidos:      'Pedidos',
  clientes:     'Clientes',
  relatorios:   'Relatórios',
  configuracoes:'Configurações',
};

/**
 * Ativa a aba pelo nome (data-page).
 * Remove .active de todos, adiciona na aba correta.
 */
function navigateTo(pageName) {
  // Atualiza nav items
  navItems.forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageName);
  });

  // Exibe apenas a página correspondente
  pages.forEach(page => {
    page.classList.toggle('active', page.id === `page-${pageName}`);
  });

  // Atualiza título do topbar
  topbarTitle.textContent = pageTitles[pageName] || pageName;
}

// Clique nos itens da sidebar
navItems.forEach(item => {
  item.addEventListener('click', () => {
    navigateTo(item.dataset.page);
    closeSidebar(); // fecha no mobile
  });
});

// Abre automaticamente na aba "cardapio" ao carregar
navigateTo('cardapio');

// ============================================================
// 4. DATA E HORA EM TEMPO REAL
// ============================================================
function updateDateTime() {
  const now     = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' });
  const timeStr = now.toLocaleTimeString('pt-BR');
  const el = document.getElementById('welcomeDate');
  if (el) el.innerHTML = `📅 ${dateStr}<br>🕐 ${timeStr}`;
}
updateDateTime();
setInterval(updateDateTime, 1000);

// ============================================================
// 5. ANIMAÇÃO DOS CONTADORES DE ESTATÍSTICAS
// ============================================================
/**
 * Conta de `start` até `end` em `duration` ms com easing ease-out.
 */
function animateCounter(el, start, end, duration, prefix = '', suffix = '', decimals = 0) {
  if (!el) return;
  const startTime = performance.now();
  function step(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const v = start + (end - start) * (1 - Math.pow(1 - p, 3));
    el.textContent = prefix + v.toFixed(decimals) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Dispara os contadores com pequeno delay para efeito visual
setTimeout(() => {
  animateCounter(document.getElementById('statPedidos'),   0, 47,   1200);
  animateCounter(document.getElementById('statReceita'),   0, 2340, 1400, 'R$ ');
  animateCounter(document.getElementById('statClientes'),  0, 13,   1000);
  animateCounter(document.getElementById('statAvaliacao'), 0, 4.8,  1200, '', '', 1);
}, 500);

// ============================================================
// 6. TABELA DE PEDIDOS RECENTES (dados simulados)
// ============================================================
const pedidosSimulados = [
  { id:'#1042', cliente:'Ana Souza',      item:'Pizza Margherita', total:'R$ 48,00', status:'entregue'  },
  { id:'#1041', cliente:'Carlos Lima',    item:'Pizza Calabresa',  total:'R$ 52,00', status:'caminho'   },
  { id:'#1040', cliente:'Maria Oliveira', item:'Pizza 4 Queijos',  total:'R$ 65,00', status:'preparo'   },
  { id:'#1039', cliente:'João Pereira',   item:'Pizza Frango',     total:'R$ 55,00', status:'entregue'  },
  { id:'#1038', cliente:'Fernanda Costa', item:'Pizza Portuguesa', total:'R$ 58,00', status:'cancelado' },
];
const statusMap = {
  entregue:  { label:'Entregue',   css:'status-entregue'  },
  preparo:   { label:'Em Preparo', css:'status-preparo'   },
  caminho:   { label:'A Caminho',  css:'status-caminho'   },
  cancelado: { label:'Cancelado',  css:'status-cancelado' },
};

(function renderOrders() {
  const tbody = document.getElementById('ordersTable');
  if (!tbody) return;
  tbody.innerHTML = pedidosSimulados.map(p => {
    const s = statusMap[p.status];
    return `<tr>
      <td><strong>${p.id}</strong></td>
      <td>${p.cliente}</td>
      <td>${p.item}</td>
      <td><strong>${p.total}</strong></td>
      <td><span class="status ${s.css}">${s.label}</span></td>
    </tr>`;
  }).join('');
})();

// ============================================================
// 7. RANKING DE ITENS MAIS PEDIDOS (dados simulados)
// ============================================================
(function renderRanking() {
  const list = document.getElementById('rankingList');
  if (!list) return;
  const data = [
    { nome:'Pizza Calabresa',       qtd:128 },
    { nome:'Pizza Margherita',      qtd:115 },
    { nome:'Pizza 4 Queijos',       qtd:98  },
    { nome:'Pizza Portuguesa',      qtd:87  },
    { nome:'Pizza Frango/Catupiry', qtd:74  },
  ];
  const medals = ['gold','silver','bronze'];
  list.innerHTML = data.map((item, i) => `
    <li class="ranking-item">
      <span class="rank-pos ${medals[i] || ''}">${i + 1}</span>
      <span class="rank-name">${item.nome}</span>
      <span class="rank-qty">${item.qtd}x</span>
    </li>`).join('');
})();

// ============================================================
// 8. CAPA DA PIZZARIA — upload + localStorage
// ============================================================
const inputCover       = document.getElementById('inputCover');
const coverImg         = document.getElementById('coverImg');
const coverPlaceholder = document.getElementById('coverPlaceholder');

/**
 * Aplica uma imagem de capa a partir de uma string base64.
 */
function applyCover(dataUrl) {
  coverImg.src = dataUrl;
  coverImg.style.display = 'block';
  coverPlaceholder.style.display = 'none';
}

// Carrega capa salva no localStorage ao iniciar
const savedCover = localStorage.getItem('storeCover');
if (savedCover) applyCover(savedCover);

// Clique no placeholder também abre o seletor de arquivo
coverPlaceholder.addEventListener('click', () => inputCover.click());

// Quando o usuário seleciona um arquivo de capa
inputCover.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    applyCover(dataUrl);                        // atualiza na tela imediatamente
    localStorage.setItem('storeCover', dataUrl); // salva no localStorage
  };
  reader.readAsDataURL(file);
  e.target.value = ''; // reseta o input para permitir selecionar o mesmo arquivo novamente
});

// ============================================================
// 9. LOGO DA PIZZARIA — upload + localStorage
// ============================================================
const inputLogo  = document.getElementById('inputLogo');
const storeLogo  = document.getElementById('storeLogo');
const sidebarLogo = document.getElementById('sidebarLogo');

// Carrega logo salva ao iniciar
const savedLogo = localStorage.getItem('storeLogo');
if (savedLogo) {
  storeLogo.src  = savedLogo;
  if (sidebarLogo) sidebarLogo.src = savedLogo;
}

// Quando o usuário seleciona um arquivo de logo
inputLogo.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    storeLogo.src  = dataUrl;                      // atualiza logo do cardápio
    if (sidebarLogo) sidebarLogo.src = dataUrl;    // atualiza logo da sidebar
    localStorage.setItem('storeLogo', dataUrl);    // salva no localStorage
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

// ============================================================
// 10. NOME DA PIZZARIA — edição inline + localStorage
// ============================================================
const storeName   = document.getElementById('storeName');
const btnEditName = document.getElementById('btnEditName');
const btnSaveName = document.getElementById('btnSaveName');

// Carrega nome salvo ao iniciar
const savedName = localStorage.getItem('storeName');
if (savedName) storeName.textContent = savedName;

/** Ativa o modo de edição do nome */
function enableNameEdit() {
  storeName.contentEditable = 'true';
  storeName.focus();

  // Move o cursor para o final do texto
  const range = document.createRange();
  const sel   = window.getSelection();
  range.selectNodeContents(storeName);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);

  btnEditName.style.display = 'none';
  btnSaveName.style.display = 'flex';
}

/** Desativa o modo de edição e salva */
function saveNameEdit() {
  storeName.contentEditable = 'false';
  btnSaveName.style.display = 'none';
  btnEditName.style.display = 'flex';

  const newName = storeName.textContent.trim() || 'Bendita Pizza';
  storeName.textContent = newName;
  localStorage.setItem('storeName', newName);
}

btnEditName.addEventListener('click', enableNameEdit);
btnSaveName.addEventListener('click', saveNameEdit);

// Salva ao pressionar Enter (sem quebrar linha)
storeName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); saveNameEdit(); }
});

// ============================================================
// 11. CATEGORIAS DO CARDÁPIO — CRUD + localStorage
// ============================================================

/**
 * Estrutura de cada categoria:
 * { id: number, name: string }
 */

// Carrega categorias salvas ou usa padrão inicial
let categories = JSON.parse(localStorage.getItem('menuCategories') || 'null');
if (!categories) {
  // Categorias padrão para quem está começando
  categories = [
    { id: Date.now() + 1, name: 'Pizzas Tradicionais' },
    { id: Date.now() + 2, name: 'Pizzas Doces'        },
    { id: Date.now() + 3, name: 'Bebidas'             },
    { id: Date.now() + 4, name: 'Combos'              },
  ];
  saveCategories();
}

/** Persiste o array `categories` no localStorage */
function saveCategories() {
  localStorage.setItem('menuCategories', JSON.stringify(categories));
}

// Ícones padrão por posição (decorativo)
const catEmojis = ['🍕','🍫','🥤','📦','🥗','🍔','🍟','🍰','☕','🥩'];

// Referências do DOM para o formulário de categoria
const btnAddCategory    = document.getElementById('btnAddCategory');
const categoryForm      = document.getElementById('categoryForm');
const categoryInput     = document.getElementById('categoryInput');
const btnConfirmCategory= document.getElementById('btnConfirmCategory');
const btnCancelCategory = document.getElementById('btnCancelCategory');
const categoryList      = document.getElementById('categoryList');
const emptyCategories   = document.getElementById('emptyCategories');

// ID da categoria sendo editada (null = nenhuma)
let editingId = null;

/** Renderiza a lista completa de categorias no DOM */
function renderCategories() {
  categoryList.innerHTML = '';

  if (categories.length === 0) {
    emptyCategories.style.display = 'flex';
    return;
  }
  emptyCategories.style.display = 'none';

  categories.forEach((cat, index) => {
    const li = document.createElement('li');
    li.className  = 'category-item';
    li.dataset.id = cat.id;

    const emoji = catEmojis[index % catEmojis.length];

    // Modo normal (exibição) ou modo edição inline
    if (editingId === cat.id) {
      // ── MODO EDIÇÃO ──
      li.innerHTML = `
        <span class="cat-handle">⠿</span>
        <span class="cat-emoji">${emoji}</span>
        <input class="cat-edit-input" type="text" value="${escapeHtml(cat.name)}" maxlength="40" />
        <div class="cat-actions">
          <button class="cat-btn cat-btn-save" data-action="save" data-id="${cat.id}" title="Salvar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </button>
          <button class="cat-btn cat-btn-del" data-action="delete" data-id="${cat.id}" title="Excluir">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>`;

      // Foca o input e posiciona cursor no final
      setTimeout(() => {
        const inp = li.querySelector('.cat-edit-input');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 30);

    } else {
      // ── MODO NORMAL ──
      li.innerHTML = `
        <span class="cat-handle">⠿</span>
        <span class="cat-emoji">${emoji}</span>
        <span class="cat-name">${escapeHtml(cat.name)}</span>
        <span class="cat-count">0 itens</span>
        <div class="cat-actions">
          <button class="cat-btn cat-btn-edit" data-action="edit" data-id="${cat.id}" title="Editar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="cat-btn cat-btn-del" data-action="delete" data-id="${cat.id}" title="Excluir">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>`;
    }

    categoryList.appendChild(li);
  });
}

/** Escapa HTML para evitar XSS ao inserir texto do usuário no DOM */
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Mostrar / ocultar formulário de nova categoria ──

btnAddCategory.addEventListener('click', () => {
  editingId = null;            // garante que não é edição de existente
  categoryInput.value = '';
  categoryForm.style.display = 'block';
  categoryInput.focus();
});

btnCancelCategory.addEventListener('click', () => {
  categoryForm.style.display = 'none';
  categoryInput.value = '';
});

// Confirmar adição de nova categoria
btnConfirmCategory.addEventListener('click', addCategory);
categoryInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addCategory();
  if (e.key === 'Escape') { categoryForm.style.display = 'none'; categoryInput.value = ''; }
});

function addCategory() {
  const name = categoryInput.value.trim();
  if (!name) { categoryInput.focus(); return; }

  // Cria nova categoria com ID único baseado em timestamp
  categories.push({ id: Date.now(), name });
  saveCategories();
  renderCategories();

  // Fecha e limpa o formulário
  categoryForm.style.display = 'none';
  categoryInput.value = '';
}

// ── Delegação de eventos para editar / salvar / excluir ──
// Usamos delegação (um listener no pai) para lidar com itens criados dinamicamente

categoryList.addEventListener('click', (e) => {
  // Encontra o botão mais próximo com data-action
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id     = Number(btn.dataset.id);

  if (action === 'edit') {
    editingId = id;           // marca qual está sendo editada
    renderCategories();       // re-renderiza no modo edição
  }

  if (action === 'save') {
    // Pega o valor do input de edição inline
    const input = btn.closest('.category-item').querySelector('.cat-edit-input');
    const newName = input ? input.value.trim() : '';
    if (!newName) { if (input) input.focus(); return; }

    // Atualiza no array
    const cat = categories.find(c => c.id === id);
    if (cat) cat.name = newName;
    editingId = null;
    saveCategories();
    renderCategories();
  }

  if (action === 'delete') {
    // Confirmação antes de excluir
    if (!confirm('Deseja remover esta categoria?')) return;
    categories = categories.filter(c => c.id !== id);
    if (editingId === id) editingId = null;
    saveCategories();
    renderCategories();
  }
});

// Salva ao pressionar Enter dentro do input de edição inline
categoryList.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const input = e.target.closest('.cat-edit-input');
  if (!input) return;
  e.preventDefault();
  // Clica no botão de salvar da linha correspondente
  const saveBtn = input.closest('.category-item').querySelector('[data-action="save"]');
  if (saveBtn) saveBtn.click();
});

// Renderiza as categorias ao iniciar
renderCategories();

// ============================================================
// 12. SIDEBAR MOBILE — hambúrguer
// ============================================================
const sidebar        = document.getElementById('sidebar');
const hamburger      = document.getElementById('hamburger');
const sidebarOverlay = document.getElementById('sidebarOverlay');

function openSidebar() {
  sidebar.classList.add('open');
  sidebarOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', openSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar(); });

// ============================================================
// 13. LOGOUT
// ============================================================
document.getElementById('btnLogout').addEventListener('click', () => {
  if (!confirm('Deseja realmente sair do painel?')) return;
  sessionStorage.removeItem('userEmail');
  sessionStorage.removeItem('userName');
  window.location.href = 'index.html';
});
