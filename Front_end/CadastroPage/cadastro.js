console.log("cadastro.js carregou");
import { auth, db } from "../firebase-config.js";

import { createUserWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const form = document.querySelector(".register-form");

function formatarTelefone(numero) {
  let telefone = numero.replace(/\D/g, "");

  if (!telefone.startsWith("55")) {
    telefone = "55" + telefone;
  }

  return "+" + telefone;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.querySelector("#nome").value;
  const email = document.querySelector("#email").value;
  const telefoneDigitado = document.querySelector("#telefone").value;
  const senha = document.querySelector("#senha").value;
  const confirmarSenha = document.querySelector("#confirmar-senha").value;

  if (senha !== confirmarSenha) {
    alert("As senhas não são iguais.");
    return;
  }

  const telefone = formatarTelefone(telefoneDigitado);

  try {
    const contaCriada = await createUserWithEmailAndPassword(auth, email, senha);

    const usuario = contaCriada.user;

    await updateProfile(usuario, {
      displayName: nome
    });

    await setDoc(doc(db, "usuarios", usuario.uid), {
      uid: usuario.uid,
      nome: nome,
      email: email,
      telefone: telefone,
      alertas: {
        sms: true,
        seca: true,
        chuva: true,
        calor: true
      },
      criadoEm: serverTimestamp()
    });

    alert("Conta criada com sucesso!");

    window.location.href = "../loginPage/login.html";

  } catch (erro) {
    console.error("Erro ao criar conta:", erro);

    if (erro.code === "auth/email-already-in-use") {
      alert("Esse e-mail já está cadastrado.");
    } else if (erro.code === "auth/weak-password") {
      alert("A senha precisa ter pelo menos 6 caracteres.");
    } else if (erro.code === "auth/invalid-email") {
      alert("E-mail inválido.");
    } else {
      alert("Erro ao criar conta. Veja o console.");
    }
  }
});