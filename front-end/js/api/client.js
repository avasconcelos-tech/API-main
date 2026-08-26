import { API_BASE_URL } from './config.js';
import { obterToken, removerToken } from '../../utilitários/auth.js';

export async function apiFetch(endpoint, options = {}) {
    const token = obterToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json();

    if (!response.ok) {
        if (response.status === 401) {
            removerToken();
            window.location.href = '/login.html';
        }
        throw new Error(data.mensagem || 'Erro ao comunicar com o servidor');
    }

    return data;
}