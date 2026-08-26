import { checarAutenticacao } from '../utilitários/auth.js';
import { apiFetch } from '../js/api/client.js';
import { postEntradaEstoque } from '../js/api/services.js';
import { formatarData } from '../utilitários/formatters.js';

checarAutenticacao();

const formEntrada = document.getElementById('form-entrada-estoque');
const selectProdutos = document.getElementById('select-produto');
let produtosDisponiveis = [];

function atualizarCamposRastreio() {
    const produtoSelecionado = produtosDisponiveis.find((produto) => String(produto.id) === String(selectProdutos.value));
    const categorias = ['COMPONENTE_ELETRICO', 'PECA_ESTRUTURAL'];

    document.querySelectorAll('.rastreio-field').forEach((campo) => {
        const exibir = produtoSelecionado && categorias.includes(produtoSelecionado.categoria) && campo.dataset.categoria === produtoSelecionado.categoria;
        campo.style.display = exibir ? 'block' : 'none';
        const inputs = campo.querySelectorAll('input');
        inputs.forEach((input) => {
            input.required = exibir && !!produtoSelecionado;
            if (!exibir) input.value = '';
        });
    });
}

// Carrega lista de produtos para o dropdown <select>
async function carregarOpcoesProdutos() {
    try {
        const res = await apiFetch('/produtos');
        produtosDisponiveis = res.dados || [];
        selectProdutos.innerHTML = '<option value="">Selecione um produto</option>';
        
        produtosDisponiveis.forEach(prod => {
            selectProdutos.innerHTML += `<option value="${prod.id}">${prod.nome}</option>`;
        });

        atualizarCamposRastreio();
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
    const produtoSelecionado = produtosDisponiveis.find((produto) => String(produto.id) === String(produto_id));
    const payload = { produto_id, quantidade };

    if (produtoSelecionado?.categoria === 'COMPONENTE_ELETRICO') {
        const numeroSerie = document.getElementById('numero-serie')?.value.trim();
        const dataValidade = document.getElementById('data-validade')?.value;

        if (!numeroSerie || !dataValidade) {
            alert('Para baterias, é obrigatório informar numero_serie e data_validade.');
            return;
        }

        payload.itens_rastreaveis = [{ numero_serie: numeroSerie, data_validade: dataValidade }];
    }

    if (produtoSelecionado?.categoria === 'PECA_ESTRUTURAL') {
        const numeroSerie = document.getElementById('numero-serie-peca')?.value.trim();
        const lote = document.getElementById('lote')?.value.trim();

        if (!numeroSerie || !lote) {
            alert('Para motores e controladores, é obrigatório informar numero_serie e lote.');
            return;
        }

        payload.itens_rastreaveis = [{ numero_serie: numeroSerie, lote }];
    }

    try {
        await postEntradaEstoque(payload);
        alert('Entrada registrada com sucesso!');
        formEntrada.reset();
        atualizarCamposRastreio();
        carregarHistoricoEstoque();
    } catch (err) {
        alert(err.message);
    }
});

selectProdutos.addEventListener('change', atualizarCamposRastreio);

document.addEventListener('DOMContentLoaded', () => {
    carregarOpcoesProdutos();
    carregarHistoricoEstoque();
});