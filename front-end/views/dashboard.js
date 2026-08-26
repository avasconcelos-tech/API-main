import { checarAutenticacao, obterUsuarioLogado, removerToken } from '../utilitários/auth.js';
import { apiFetch } from '../js/api/client.js';
import { formatarMoeda } from '../utilitários/formatters.js';

// Valida acesso
checarAutenticacao();

document.getElementById('btn-logout').addEventListener('click', () => {
    removerToken();
    window.location.href = '/login.html';
});

async function carregarDashboard() {
    const usuario = obterUsuarioLogado();
    if (usuario) {
        document.getElementById('nome-usuario').textContent = usuario.email;
    }

    try {
        const resposta = await apiFetch('/produtos');
        const produtos = resposta.dados || [];
        const estoqueCritico = produtos.filter((produto) => produto.estoque_atual <= produto.estoque_minimo).length;
        const valorTotalEstoque = produtos.reduce(
            (total, produto) => total + (Number(produto.custo) || 0) * (Number(produto.estoque_atual) || 0),
            0
        );

        document.getElementById('total-produtos').textContent = produtos.length;
        document.getElementById('estoque-critico').textContent = estoqueCritico;
        document.getElementById('valor-estoque').textContent = formatarMoeda(valorTotalEstoque);
    } catch (err) {
        console.error('Erro ao carregar métricas:', err);
    }
}

document.addEventListener('DOMContentLoaded', carregarDashboard);