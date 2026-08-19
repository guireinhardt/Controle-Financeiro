/**
 * ============================================================================
 * Controle Financeiro Pessoal - Lógica JavaScript (Vanilla ES6+)
 * ============================================================================
 * 
 * Funcionalidades principais:
 * - Persistência no LocalStorage
 * - Manipulação de DOM via createElement e métodos nativos de array (map, filter, reduce)
 * - Atualização dinâmica dos cards de resumo
 * - Filtros por mês/ano e categoria de despesa
 * - Gráfico de pizza de gastos via Chart.js
 * - Cadastro, edição e exclusão de lançamentos com validação de campos
 */

// Chave para armazenamento no LocalStorage do navegador
const STORAGE_KEY = 'controle_financeiro_transacoes';

// Dados em memória (Array de Objetos)
let transactions = [];

// Variável para controle de edição (null quando em modo de cadastro)
let editingId = null;

// Instância global do gráfico Chart.js
let chartInstance = null;

// Dados de teste iniciais (utilizados apenas se o LocalStorage estiver vazio na primeira abertura)
const INITIAL_DEMO_DATA = [
  {
    id: 'demo-1',
    descricao: 'Salário Mensal',
    valor: 4500.00,
    tipo: 'receita',
    categoria: '-',
    data: getRelativeDateStr(0)
  },
  {
    id: 'demo-2',
    descricao: 'Supermercado do Mês',
    valor: 650.50,
    tipo: 'despesa',
    categoria: 'Alimentação',
    data: getRelativeDateStr(-2)
  },
  {
    id: 'demo-3',
    descricao: 'Aluguel do Apê',
    valor: 1200.00,
    tipo: 'despesa',
    categoria: 'Moradia',
    data: getRelativeDateStr(-5)
  },
  {
    id: 'demo-4',
    descricao: 'Gasolina e Transporte',
    valor: 220.00,
    tipo: 'despesa',
    categoria: 'Transporte',
    data: getRelativeDateStr(-7)
  },
  {
    id: 'demo-5',
    descricao: 'Cinema e Jantar',
    valor: 180.00,
    tipo: 'despesa',
    categoria: 'Lazer',
    data: getRelativeDateStr(-10)
  }
];

// Helper para gerar data ISO relativa (para dados de teste)
function getRelativeDateStr(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

/* ==========================================================================
   Mapeamento de Elementos do DOM
   ========================================================================== */
const elements = {
  // Cards de Resumo
  totalBalance: document.getElementById('totalBalance'),
  totalIncome: document.getElementById('totalIncome'),
  totalExpense: document.getElementById('totalExpense'),

  // Formulário e Campos
  transactionForm: document.getElementById('transactionForm'),
  formTitle: document.getElementById('formTitle'),
  transactionId: document.getElementById('transactionId'),
  description: document.getElementById('description'),
  amount: document.getElementById('amount'),
  type: document.getElementById('type'),
  categoryGroup: document.getElementById('categoryGroup'),
  category: document.getElementById('category'),
  date: document.getElementById('date'),
  submitBtn: document.getElementById('submitBtn'),
  cancelEditBtn: document.getElementById('cancelEditBtn'),

  // Elementos de Erro
  descriptionError: document.getElementById('descriptionError'),
  amountError: document.getElementById('amountError'),
  typeError: document.getElementById('typeError'),
  categoryError: document.getElementById('categoryError'),
  dateError: document.getElementById('dateError'),

  // Filtros
  filterMonth: document.getElementById('filterMonth'),
  filterCategory: document.getElementById('filterCategory'),
  clearFiltersBtn: document.getElementById('clearFiltersBtn'),

  // Gráfico e Lista
  expenseChartCanvas: document.getElementById('expenseChart'),
  noChartData: document.getElementById('noChartData'),
  transactionsTableBody: document.getElementById('transactionsTableBody'),
  emptyListState: document.getElementById('emptyListState'),
  listCount: document.getElementById('listCount')
};

/* ==========================================================================
   Inicialização da Aplicação
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Define a data atual como padrão no formulário
  elements.date.value = new Date().toISOString().split('T')[0];

  // Carrega os dados do LocalStorage
  loadFromLocalStorage();

  // Configura os ouvintes de eventos do formulário e filtros
  setupEventListeners();

  // Renderização inicial de toda a interface
  updateApp();
});

/* ==========================================================================
   Persistência de Dados (LocalStorage)
   ========================================================================== */
/**
 * Carrega a lista de lançamentos do LocalStorage.
 * Caso não exista, inicializa com dados de demonstração amigáveis.
 */
function loadFromLocalStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      transactions = JSON.parse(data);
    } else {
      // Primeira execução: carrega os dados de teste e salva no LocalStorage
      transactions = [...INITIAL_DEMO_DATA];
      saveToLocalStorage();
    }
  } catch (error) {
    console.error('Erro ao ler do LocalStorage:', error);
    transactions = [];
  }
}

/**
 * Salva a lista atual de lançamentos no LocalStorage.
 */
function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Erro ao salvar no LocalStorage:', error);
  }
}

/* ==========================================================================
   Formatadores Utilitários
   ========================================================================== */
/**
 * Formata um valor numérico em moeda brasileira (R$).
 * @param {number} value 
 * @returns {string} Ex: "R$ 1.250,00"
 */
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

/**
 * Converte data em formato ISO (YYYY-MM-DD) para exibição em PT-BR (DD/MM/YYYY).
 * @param {string} isoDateStr 
 * @returns {string} Ex: "19/08/2026"
 */
function formatDate(isoDateStr) {
  if (!isoDateStr) return '';
  const [year, month, day] = isoDateStr.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Gera um ID único simples para cada lançamento.
 * @returns {string}
 */
function generateId() {
  return 'tx_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}

/* ==========================================================================
   Configuração de Eventos
   ========================================================================== */
function setupEventListeners() {
  // Alternância de visibilidade do campo Categoria de acordo com o Tipo
  elements.type.addEventListener('change', handleTypeChange);

  // Submissão do Formulário
  elements.transactionForm.addEventListener('submit', handleFormSubmit);

  // Botão de Cancelar Edição
  elements.cancelEditBtn.addEventListener('click', resetForm);

  // Mudança nos Filtros
  elements.filterMonth.addEventListener('change', updateApp);
  elements.filterCategory.addEventListener('change', updateApp);

  // Limpeza de Filtros
  elements.clearFiltersBtn.addEventListener('click', () => {
    elements.filterMonth.value = 'all';
    elements.filterCategory.value = 'all';
    updateApp();
  });
}

/**
 * Habilita/Desabilita o seletor de categorias se for Receita ou Despesa.
 */
function handleTypeChange() {
  if (elements.type.value === 'receita') {
    elements.category.disabled = true;
    elements.categoryGroup.style.opacity = '0.5';
  } else {
    elements.category.disabled = false;
    elements.categoryGroup.style.opacity = '1';
  }
}

/* ==========================================================================
   Validação e Submissão do Formulário
   ========================================================================== */
/**
 * Valida os dados informados no formulário.
 * @returns {boolean} Retorna true se os dados forem válidos.
 */
function validateForm() {
  let isValid = true;

  // Limpa mensagens anteriores
  elements.descriptionError.textContent = '';
  elements.amountError.textContent = '';
  elements.dateError.textContent = '';
  
  elements.description.classList.remove('is-invalid');
  elements.amount.classList.remove('is-invalid');
  elements.date.classList.remove('is-invalid');

  // Validação da Descrição
  const descriptionValue = elements.description.value.trim();
  if (!descriptionValue) {
    elements.descriptionError.textContent = 'A descrição é obrigatória.';
    elements.description.classList.add('is-invalid');
    isValid = false;
  }

  // Validação do Valor
  const amountValue = parseFloat(elements.amount.value);
  if (isNaN(amountValue) || amountValue <= 0) {
    elements.amountError.textContent = 'Informe um valor numérico maior que zero.';
    elements.amount.classList.add('is-invalid');
    isValid = false;
  }

  // Validação da Data
  if (!elements.date.value) {
    elements.dateError.textContent = 'Selecione uma data válida.';
    elements.date.classList.add('is-invalid');
    isValid = false;
  }

  return isValid;
}

/**
 * Trata o envio do formulário (Cadastro ou Edição).
 */
function handleFormSubmit(e) {
  e.preventDefault();

  if (!validateForm()) return;

  const typeValue = elements.type.value;
  const newTransaction = {
    id: editingId ? editingId : generateId(),
    descricao: elements.description.value.trim(),
    valor: parseFloat(elements.amount.value),
    tipo: typeValue,
    categoria: typeValue === 'receita' ? '-' : elements.category.value,
    data: elements.date.value
  };

  if (editingId) {
    // Atualiza lançamento existente na lista
    transactions = transactions.map(tx => tx.id === editingId ? newTransaction : tx);
  } else {
    // Adiciona novo lançamento na lista
    transactions.push(newTransaction);
  }

  // Persiste e atualiza a interface
  saveToLocalStorage();
  resetForm();
  updateApp();
}

/**
 * Prepara o formulário para edição de um lançamento existente.
 * @param {string} id 
 */
function editTransaction(id) {
  const transaction = transactions.find(tx => tx.id === id);
  if (!transaction) return;

  editingId = transaction.id;
  elements.transactionId.value = transaction.id;
  elements.description.value = transaction.descricao;
  elements.amount.value = transaction.valor;
  elements.type.value = transaction.tipo;
  elements.date.value = transaction.data;

  handleTypeChange();
  if (transaction.tipo === 'despesa') {
    elements.category.value = transaction.categoria;
  }

  // Atualiza título e botões do formulário
  elements.formTitle.textContent = 'Editar Lançamento';
  elements.submitBtn.textContent = 'Atualizar Lançamento';
  elements.cancelEditBtn.style.display = 'inline-flex';

  // Rola até o formulário de forma suave
  elements.transactionForm.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Remove um lançamento cadastrado.
 * @param {string} id 
 */
function deleteTransaction(id) {
  if (confirm('Tem certeza de que deseja excluir este lançamento?')) {
    transactions = transactions.filter(tx => tx.id !== id);
    saveToLocalStorage();

    // Se estiver editando o item excluído, reseta o formulário
    if (editingId === id) {
      resetForm();
    }

    updateApp();
  }
}

/**
 * Reseta o formulário para o estado inicial.
 */
function resetForm() {
  editingId = null;
  elements.transactionForm.reset();
  elements.transactionId.value = '';
  elements.date.value = new Date().toISOString().split('T')[0];
  elements.type.value = 'despesa';
  handleTypeChange();

  elements.formTitle.textContent = 'Novo Lançamento';
  elements.submitBtn.textContent = 'Salvar Lançamento';
  elements.cancelEditBtn.style.display = 'none';

  // Limpa validações visuais
  elements.descriptionError.textContent = '';
  elements.amountError.textContent = '';
  elements.dateError.textContent = '';
  elements.description.classList.remove('is-invalid');
  elements.amount.classList.remove('is-invalid');
  elements.date.classList.remove('is-invalid');
}

/* ==========================================================================
   Filtros Dinâmicos
   ========================================================================== */
/**
 * Preenche o select de filtro Mês/Ano dinamicamente com base nas datas das transações.
 */
function populateMonthFilter() {
  const currentSelectedMonth = elements.filterMonth.value;
  
  // Extrai meses/anos únicos em formato "YYYY-MM"
  const monthSet = new Set();
  transactions.forEach(tx => {
    if (tx.data) {
      const yearMonth = tx.data.substring(0, 7); // Ex: "2026-08"
      monthSet.add(yearMonth);
    }
  });

  // Ordena os meses (mais recentes primeiro)
  const sortedMonths = Array.from(monthSet).sort().reverse();

  // Limpa as opções atuais exceto "Todos os meses"
  elements.filterMonth.replaceChildren();

  const defaultOption = document.createElement('option');
  defaultOption.value = 'all';
  defaultOption.textContent = 'Todos os meses';
  elements.filterMonth.appendChild(defaultOption);

  sortedMonths.forEach(yearMonth => {
    const [year, month] = yearMonth.split('-');
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
    
    // Nome do mês em português (ex: "Agosto 2026")
    const monthName = dateObj.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
    const formattedLabel = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const option = document.createElement('option');
    option.value = yearMonth;
    option.textContent = formattedLabel;
    elements.filterMonth.appendChild(option);
  });

  // Restaura a seleção anterior se ainda for válida
  if (sortedMonths.includes(currentSelectedMonth) || currentSelectedMonth === 'all') {
    elements.filterMonth.value = currentSelectedMonth;
  } else {
    elements.filterMonth.value = 'all';
  }
}

/**
 * Retorna o array de lançamentos filtrado de acordo com as seleções do usuário.
 * @returns {Array} Array.filter aplicado
 */
function getFilteredTransactions() {
  const selectedMonth = elements.filterMonth.value;
  const selectedCategory = elements.filterCategory.value;

  return transactions.filter(tx => {
    // Filtro por Mês/Ano
    const matchesMonth = (selectedMonth === 'all') || (tx.data && tx.data.startsWith(selectedMonth));

    // Filtro por Categoria de Despesa
    const matchesCategory = (selectedCategory === 'all') || (tx.tipo === 'despesa' && tx.categoria === selectedCategory);

    return matchesMonth && matchesCategory;
  });
}

/* ==========================================================================
   Atualização da Interface (Cards, Tabela, Gráfico)
   ========================================================================== */
/**
 * Atualiza todos os componentes da tela de acordo com os filtros aplicados.
 */
function updateApp() {
  // 1. Atualiza as opções do filtro de meses
  populateMonthFilter();

  // 2. Obtém os lançamentos filtrados
  const filteredTransactions = getFilteredTransactions();

  // 3. Recalcula os cards de resumo
  updateSummaryCards(filteredTransactions);

  // 4. Renderiza a tabela de lançamentos
  renderTransactionsTable(filteredTransactions);

  // 5. Atualiza o gráfico de pizza de despesas
  updateChart(filteredTransactions);
}

/**
 * Atualiza os cards de Saldo Atual, Entradas e Saídas usando Array.prototype.reduce.
 * @param {Array} list Lançamentos filtrados
 */
function updateSummaryCards(list) {
  // Soma total de receitas
  const totalIncome = list
    .filter(tx => tx.tipo === 'receita')
    .reduce((acc, tx) => acc + tx.valor, 0);

  // Soma total de despesas
  const totalExpense = list
    .filter(tx => tx.tipo === 'despesa')
    .reduce((acc, tx) => acc + tx.valor, 0);

  // Saldo líquido
  const totalBalance = totalIncome - totalExpense;

  // Atualização dos elementos no DOM com formatação de moeda
  elements.totalBalance.textContent = formatCurrency(totalBalance);
  elements.totalIncome.textContent = formatCurrency(totalIncome);
  elements.totalExpense.textContent = formatCurrency(totalExpense);

  // Ajusta cor do saldo (positivo ou negativo)
  if (totalBalance < 0) {
    elements.totalBalance.style.color = 'var(--color-expense)';
  } else {
    elements.totalBalance.style.color = 'var(--color3)';
  }
}

/**
 * Renderiza a tabela de lançamentos com manipulação direta do DOM via createElement.
 * @param {Array} list Lançamentos filtrados
 */
function renderTransactionsTable(list) {
  const tbody = elements.transactionsTableBody;
  
  // Limpa o conteúdo anterior da tabela
  tbody.replaceChildren();

  // Ordenação por data (mais recente primeiro)
  const sortedList = [...list].sort((a, b) => new Date(b.data) - new Date(a.data));

  elements.listCount.textContent = `${sortedList.length} lançamento${sortedList.length !== 1 ? 's' : ''}`;

  if (sortedList.length === 0) {
    elements.emptyListState.style.display = 'block';
    return;
  }

  elements.emptyListState.style.display = 'none';

  // Criação dos elementos da tabela de forma segura (sem innerHTML excessivo)
  sortedList.forEach(tx => {
    const tr = document.createElement('tr');

    // 1. Coluna Tipo (Badge)
    const tdType = document.createElement('td');
    const badgeType = document.createElement('span');
    badgeType.className = `badge ${tx.tipo === 'receita' ? 'badge-receita' : 'badge-despesa'}`;
    badgeType.textContent = tx.tipo === 'receita' ? 'Receita' : 'Despesa';
    tdType.appendChild(badgeType);
    tr.appendChild(tdType);

    // 2. Coluna Descrição
    const tdDesc = document.createElement('td');
    tdDesc.textContent = tx.descricao;
    tr.appendChild(tdDesc);

    // 3. Coluna Categoria
    const tdCat = document.createElement('td');
    if (tx.tipo === 'despesa') {
      const badgeCat = document.createElement('span');
      badgeCat.className = 'badge badge-category';
      badgeCat.textContent = tx.categoria;
      tdCat.appendChild(badgeCat);
    } else {
      tdCat.textContent = '-';
    }
    tr.appendChild(tdCat);

    // 4. Coluna Data
    const tdDate = document.createElement('td');
    tdDate.textContent = formatDate(tx.data);
    tr.appendChild(tdDate);

    // 5. Coluna Valor (Com sinal e cor diferenciada)
    const tdAmount = document.createElement('td');
    tdAmount.className = tx.tipo === 'receita' ? 'amount-income' : 'amount-expense';
    const prefix = tx.tipo === 'receita' ? '+ ' : '- ';
    tdAmount.textContent = prefix + formatCurrency(tx.valor);
    tr.appendChild(tdAmount);

    // 6. Coluna Ações (Editar e Excluir)
    const tdActions = document.createElement('td');
    tdActions.className = 'text-center';

    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'action-buttons';

    // Botão Editar
    const btnEdit = document.createElement('button');
    btnEdit.type = 'button';
    btnEdit.className = 'btn-action btn-edit';
    btnEdit.textContent = 'Editar';
    btnEdit.title = 'Editar este lançamento';
    btnEdit.addEventListener('click', () => editTransaction(tx.id));

    // Botão Excluir
    const btnDelete = document.createElement('button');
    btnDelete.type = 'button';
    btnDelete.className = 'btn-action btn-delete';
    btnDelete.textContent = 'Excluir';
    btnDelete.title = 'Excluir este lançamento';
    btnDelete.addEventListener('click', () => deleteTransaction(tx.id));

    actionsContainer.appendChild(btnEdit);
    actionsContainer.appendChild(btnDelete);
    tdActions.appendChild(actionsContainer);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  });
}

/* ==========================================================================
   Gráfico de Pizza com Chart.js
   ========================================================================== */
/**
 * Atualiza ou cria o gráfico de pizza exibindo a distribuição de despesas por categoria.
 * @param {Array} list Lançamentos filtrados
 */
function updateChart(list) {
  // Filtra apenas as despesas do conjunto atual
  const expenses = list.filter(tx => tx.tipo === 'despesa');

  if (expenses.length === 0) {
    elements.expenseChartCanvas.style.display = 'none';
    elements.noChartData.style.display = 'block';
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  elements.expenseChartCanvas.style.display = 'block';
  elements.noChartData.style.display = 'none';

  // Categorias padrão de despesa
  const categories = ['Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Outros'];

  // Agrupa os totais de cada categoria usando Array.prototype.reduce
  const categoryTotals = categories.map(cat => {
    return expenses
      .filter(tx => tx.categoria === cat)
      .reduce((sum, tx) => sum + tx.valor, 0);
  });

  // Paleta de cores harmoniosa para as categorias baseada no tema
  const chartColors = [
    '#006666', // Alimentação (Tom principal)
    '#008584', // Moradia (Tom secundário)
    '#26a69a', // Transporte (Verde água)
    '#80cbc4', // Lazer (Menta suave)
    '#b2dfdb'  // Outros (Claro)
  ];

  // Se a instância já existir, atualiza dados e reconstrói
  if (chartInstance) {
    chartInstance.data.labels = categories;
    chartInstance.data.datasets[0].data = categoryTotals;
    chartInstance.update();
  } else {
    // Cria nova instância do Chart.js
    const ctx = elements.expenseChartCanvas.getContext('2d');
    chartInstance = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: categories,
        datasets: [{
          data: categoryTotals,
          backgroundColor: chartColors,
          borderColor: '#ffffff',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: {
                family: "'Inter', sans-serif",
                size: 12
              },
              padding: 12
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const val = context.raw || 0;
                return `${label}: ${formatCurrency(val)}`;
              }
            }
          }
        }
      }
    });
  }
}
