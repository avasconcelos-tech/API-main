import { checarAutenticacao, obterUsuarioLogado, removerToken } from '../utils/auth.js';
import { apiFetch } from '../api/client.js';
import { formatarMoeda } from '../utils/formatters.js';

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
        // Exemplo de chamadas para endpoints de resumo da Dashboard
        const resumo = await apiFetch('/dashboard/resumo');

        document.getElementById('total-produtos').textContent = resumo.totalProdutos || 0;
        document.getElementById('estoque-critico').textContent = resumo.estoqueCritico || 0;
        document.getElementById('valor-estoque').textContent = formatarMoeda(resumo.valorTotalEstoque);
    } catch (err) {
        console.error('Erro ao carregar métricas:', err);
    }
}

document.addEventListener('DOMContentLoaded', carregarDashboard);