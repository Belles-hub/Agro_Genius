import { auth } from "../firebase-config.js";

import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// Pega o formulário de login
const loginForm = document.querySelector(".login-form");

// Pega o botão de login
const button = document.querySelector(".btn-login");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.querySelector("#email").value;
  const senha = document.querySelector("#senha").value;

  button.innerHTML = "Entrando...";

  try {
    // Faz login real usando o Firebase Authentication
    await signInWithEmailAndPassword(auth, email, senha);

    button.innerHTML = "Entrar";

    alert("Login realizado com sucesso!");

    // Depois do login, manda o usuário para a página principal ou chat
    window.location.href = "../landing_page/index.html";

  } catch (erro) {
    console.error("Erro ao fazer login:", erro);

    button.innerHTML = "Entrar";

    if (erro.code === "auth/user-not-found") {
      alert("Usuário não encontrado.");
    } else if (erro.code === "auth/wrong-password") {
      alert("Senha incorreta.");
    } else if (erro.code === "auth/invalid-email") {
      alert("E-mail inválido.");
    } else if (erro.code === "auth/invalid-credential") {
      alert("E-mail ou senha incorretos.");
    } else {
      alert("Erro ao entrar. Veja o console.");
    }
  }
});