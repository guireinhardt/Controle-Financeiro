# Controle Financeiro Pessoal

Aplicação web responsiva e intuitiva para controle de finanças pessoais desenvolvida com tecnologias web fundamentais (HTML5, CSS3 e JavaScript puro). A ferramenta permite que o usuário registre receitas e despesas, acompanhe o saldo em cards de resumo recalculados automaticamente, visualize a distribuição de gastos através de um gráfico de pizza interativo e filtre lançamentos por mês/ano e categoria, armazenando todos os dados localmente no navegador via `LocalStorage`.

---

## 🚀 Funcionalidades

- **Cadastro de Lançamentos**: Adição de receitas e despesas com descrição, valor, tipo (Receita/Despesa), categoria (para despesas) e data do lançamento.
- **Validação de Campos**: Garantia de preenchimento obrigatório, impedindo valores negativos, nulos ou campos em branco.
- **Edição e Exclusão**: Permite alterar os dados de lançamentos existentes ou removê-los com atualização imediata de toda a interface.
- **Cards de Resumo Financeiro**:
  - **Saldo Atual** (Total de Receitas − Total de Despesas).
  - **Total de Entradas** (Soma das receitas).
  - **Total de Saídas** (Soma das despesas).
- **Filtros Dinâmicos**: Filtragem combinada por mês/ano e por categoria de despesa, atualizando dinamicamente a lista, os cards e o gráfico utilizando `Array.prototype.filter`.
- **Gráfico de Distribuição de Gastos**: Gráfico de pizza interativo gerado via **Chart.js** (CDN) que exibe a proporção de despesas por categoria (*Alimentação, Moradia, Transporte, Lazer, Outros*).
- **Persistência de Dados**: Salvamento e recuperação automática de lançamentos via `LocalStorage` do navegador.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estruturação semântica da aplicação.
- **CSS3**: Estilização baseada em variáveis CSS, layout responsivo com Flexbox e CSS Grid, e efeitos visuais sutis.
- **JavaScript (ES6+)**: Lógica de negócios pura (Vanilla JS), manipulação segura do DOM (`createElement`), e uso de métodos de array (`map`, `filter`, `reduce`).
- **Chart.js (via CDN)**: Renderização do gráfico de pizza de gastos.

---

## 💻 Como Executar Localmente

A aplicação foi desenvolvida em JavaScript puro e não requer nenhuma etapa de compilação (*build*) ou instalação de dependências.

1. Baixe ou clone este repositório para o seu computador.
2. Navegue até a pasta do projeto: `controlefinanceiro/`.
3. Clique duas vezes no arquivo `index.html` (ou clique com o botão direito e escolha **Abrir com** o navegador de sua preferência: Chrome, Edge, Firefox, etc.).

> **Opcional (Servidor Local)**: Caso prefira rodar via servidor HTTP local, você pode utilizar a extensão *Live Server* do VS Code ou o comando `python -m http.server 8000` pelo terminal na pasta do projeto.

---

## 🔗 Links do Projeto

- **Repositório GitHub**: [Adicione aqui o link do repositório]
- **Aplicação Publicada (Firebase Hosting)**: [Adicione aqui o link da aplicação no Firebase]

---

## 📁 Estrutura do Projeto

```text
controlefinanceiro/
├── index.html       # Estrutura semântica HTML da aplicação
├── style.css        # Variáveis de cores, layout responsivo e estilos
├── script.js        # Lógica da aplicação, manipuladores do DOM, LocalStorage e Chart.js
├── .gitignore       # Arquivo de ignorados para git/firebase/IDE
└── README.md        # Documentação e instruções do projeto
```

---

## 🤖 Prompts Utilizados no Vibecoding

Abaixo estão registrados os principais prompts e direcionamentos utilizados durante o desenvolvimento assistido por IA nesta aplicação.

> *Nota: Esta seção deve ser complementada pelo aluno com os prompts adicionais e ajustes específicos utilizados durante seu processo de criação.*

| # | Objetivo / Escopo | Prompt Resumido |
|---|---|---|
| 1 | **Desenvolvimento da Aplicação Principal** | "Desenvolva uma aplicação web (HTML, CSS e JavaScript puro) para controle financeiro pessoal. O objetivo é permitir que o usuário registre receitas e despesas, visualize resumos financeiros, acompanhe gastos por categoria e persista dados no LocalStorage. Inclua formulário com validações, cards de resumo, filtros por mês e categoria, gráfico de pizza via Chart.js e lista com edição/exclusão." |
| 2 | **Restrição de Execução sem Shell** | "Não execute nenhum comando via shell/terminal. Traga as instruções de como abrir e testar no navegador diretamente pelo index.html ou como subir o servidor caso desejado. Mantenha os textos em PT-BR." |
| 3 | **Criação de Documentação e Configurações** | "Crie os arquivos `.gitignore` (ignorando node_modules, .firebase, vscode, etc.) e `README.md` completo com descrição, funcionalidades, tecnologias, modo de execução local, placeholders de links e a seção de registro de prompts do Vibecoding." |

---
