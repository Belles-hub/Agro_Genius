// animação simples ao enviar

const form = document.querySelector('.register-form');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  alert('Conta criada com sucesso!');
});