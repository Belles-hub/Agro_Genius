// animação simples no botão

const loginForm = document.querySelector('.login-form');

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const button = document.querySelector('.btn-login');

  button.innerHTML = 'Entrando...';

  setTimeout(() => {
    button.innerHTML = 'Entrar';
    window.location.href = 'index.html';
  }, 1500);
});