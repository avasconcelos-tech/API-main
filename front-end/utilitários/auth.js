const TOKEN_KEY = 'bikecity_token';

export function salvarToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function obterToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function removerToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// Decodifica o payload do JWT para ler o perfil (GERENTE, OPERACIONAL, etc.)
export function obterUsuarioLogado() {
    const token = obterToken();
    if (!token) return null;
    try {
        const payloadBase64 = token.split('.')[1];
        return JSON.parse(atob(payloadBase64));
    } catch (e) {
        return null;
    }
}

// Expulsa o usuário para a tela de login se ele não tiver token
export function checarAutenticacao() {
    if (!obterToken()) {
        window.location.href = '/login.html';
    }
}