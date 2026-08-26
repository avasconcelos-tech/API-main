import { checarAutenticacao } from '../utilitários/auth.js';
import { apiFetch } from '../js/api/client.js';
import { postEntradaEstoque } from '../js/api/services.js';
import { formatarData } from '../utilitários/formatters.js';

checarAutenticacao();

const formEntrada = document.getElementById('form-entrada-estoque');
const selectProdutos = document.getElementById('select-produto');

// Carrega lista de produtos para o dropdown <select>
async function carregarOpcoesProdutos() {
    try {
        const res = await apiFetch('/produtos');
        selectProdutos.innerHTML = '<option value="">Selecione um produto</option>';
        
        res.dados.forEach(prod => {
            selectProdutos.innerHTML += `<option value="${prod.id}">${prod.nome}</option>`;
        });
    } catch (err) {
        alert('Erro ao carregar lista de produtos: ' + err.message);
    }
}

// Carrega o histórico de movimentações na tabela
async function carregarHistoricoEstoque() {
    try {
        const res = await apiFetch('/estoque/movimentacoes');
        const tbody = document.getElementById('tbody-estoque');
        tbody.innerHTML = '';

        res.dados.forEach(mov => {
            tbody.innerHTML += `
                <tr>
                    <td>${mov.id}</td>
                    <td>${mov.produto_nome}</td>
                    <td>${mov.tipo}</td>
                    <td>${mov.quantidade}</td>
                    <td>${formatarData(mov.criado_em)}</td>
                </tr>
            `;
        });
    } catch (err) {
        console.error('Erro ao listar movimentações:', err);
    }
}

// Handler de envio do formulário de Entrada de Estoque
formEntrada.addEventListener('submit', async (e) => {
    e.preventDefault();

    const produto_id = selectProdutos.value;
    const quantidade = parseInt(document.getElementById('quantidade').value, 10);

    try {
        await postEntradaEstoque({ produto_id, quantidade });
        alert('Entrada registrada com sucesso!');
        formEntrada.reset();
        carregarHistoricoEstoque();
    } catch (err) {
        alert(err.message);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    carregarOpcoesProdutos();
    carregarHistoricoEstoque();
});