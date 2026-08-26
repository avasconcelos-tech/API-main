import { postLogin } from '../js/api/services.js';
import { salvarToken } from '../utilitários/auth.js';

const formLogin = document.getElementById('form-login');

formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const btnSubmit = document.getElementById('btn-entrar');

    try {
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Carregando...';

        const data = await postLogin(email, senha);
        salvarToken(data.dados.token);

        // Redireciona para a tela inicial protegida
        window.location.href = '/dashboard.html';
    } catch (error) {
        alert(error.message || 'Falha ao autenticar.');
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Entrar';
    }
});