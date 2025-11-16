let idEmEdicao = null;
const STORAGE_KEY = 'listaProdutos';
const formProduto = document.getElementById('form-produto');
const botaoSalvar = document.getElementById('botao-salvar');

const getProdutos = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

const saveProdutos = (produtos) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
};

const formatBRL = (valor) => `R$ ${parseFloat(valor).toFixed(2).replace('.', ',')}`;

function renderTabela() {
    const produtos = getProdutos();
    const tbody = document.querySelector('#tabela-produtos tbody');
    tbody.innerHTML = '';

    produtos.forEach((produto) => {
        const row = tbody.insertRow();
        const lucroUnitario = produto.preco - produto.custo;

        row.insertCell(0).textContent = produto.id;
        row.insertCell(1).textContent = produto.nome;
        row.insertCell(2).textContent = formatBRL(produto.custo);
        row.insertCell(3).textContent = formatBRL(produto.preco);

        const lucroCell = row.insertCell(4);
        lucroCell.textContent = formatBRL(lucroUnitario);
        lucroCell.style.color = lucroUnitario > 0 ? '#4CAF50' : '#FF0000';

        row.insertCell(5).textContent = produto.fornecedor || "—";

        const acoesCell = row.insertCell(6);
        acoesCell.classList.add('acoes');

        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';
        btnEditar.onclick = () => carregarParaEdicao(produto.id);
        btnEditar.className = 'botao-editar';

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.onclick = () => excluirProduto(produto.id);
        btnExcluir.className = 'botao-excluir';

        acoesCell.appendChild(btnEditar);
        acoesCell.appendChild(btnExcluir);
    });
}

formProduto.addEventListener('submit', function(e) {
    e.preventDefault();

    const nome = document.getElementById('nome-produto').value.trim();
    const preco = parseFloat(document.getElementById('preco-produto').value);
    const custo = parseFloat(document.getElementById('custo-produto').value);
    const fornecedor = document.getElementById('fornecedor').value.trim();

    if (!nome || !fornecedor || isNaN(preco) || preco < 0 || isNaN(custo) || custo < 0) {
        alert("Por favor, preencha todos os campos corretamente.");
        return;
    }

    let produtos = getProdutos();

    if (idEmEdicao !== null) {
        const index = produtos.findIndex(p => p.id === idEmEdicao);
        if (index !== -1) {
            produtos[index].nome = nome;
            produtos[index].preco = preco;
            produtos[index].custo = custo;
            produtos[index].fornecedor = fornecedor;
            idEmEdicao = null;
            botaoSalvar.textContent = 'Cadastrar Produto';
        }
    } else {
        const novoId = produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1;
        const novoProduto = {
            id: novoId,
            nome: nome,
            preco: preco,
            custo: custo,
            fornecedor: fornecedor
        };
        produtos.push(novoProduto);
    }

    saveProdutos(produtos);
    this.reset();
    renderTabela();
});

function carregarParaEdicao(id) {
    const produtos = getProdutos();
    const produto = produtos.find(p => p.id === id);

    if (produto) {
        document.getElementById('nome-produto').value = produto.nome;
        document.getElementById('preco-produto').value = produto.preco;
        document.getElementById('custo-produto').value = produto.custo;
        document.getElementById('fornecedor').value = produto.fornecedor || "";

        idEmEdicao = id;
        botaoSalvar.textContent = 'Salvar Edição';
    }
}

function excluirProduto(id) {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
        let produtos = getProdutos();
        produtos = produtos.filter(p => p.id !== id);

        saveProdutos(produtos);
        renderTabela();
    }
}

document.addEventListener('DOMContentLoaded', renderTabela);
