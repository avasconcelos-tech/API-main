import { apiFetch } from './client.js';
import { API_BASE_URL } from './config.js';
import { obterToken } from '../../utilitários/auth.js';

// --- AUTENTICAÇÃO ---
export function postLogin(email, senha) {
    return apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha })
    });
}

// --- PRODUTOS ---
export function getProdutos() {
    return apiFetch('/produtos');
}

export function postProduto(dadosProduto) {
    return apiFetch('/produtos', {
        method: 'POST',
        body: JSON.stringify(dadosProduto)
    });
}

// Upload de imagem do produto (FormData/multipart)
export async function uploadImagemProduto(produtoId, file) {
    const formData = new FormData();
    formData.append('imagem', file);

    const response = await fetch(`${API_BASE_URL}/produtos/${produtoId}/imagem`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${obterToken()}`
        },
        body: formData
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.mensagem);
    return data;
}

// --- ESTOQUE ---
export function postEntradaEstoque(dados) {
    return apiFetch('/estoque/entradas', {
        method: 'POST',
        body: JSON.stringify(dados)
    });
}

export function inativarProduto(produtoId) {
    return apiFetch(`/produtos/${produtoId}`, { method: 'DELETE' });
}