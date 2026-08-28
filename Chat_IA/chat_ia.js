
import { auth } from "../Front_end/firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("chatForm");
  const input = document.getElementById("userInput");
  const chatBox = document.getElementById("chatBox");

  let usuarioLogado = null;

  onAuthStateChanged(auth, (usuario) => {
    usuarioLogado = usuario;

    if(!usuarioLogado){
      console.log("Nenhum usuário logado.");
    }else{
      console.log("Usuário logado:", usuarioLogado.email);
    }
  });

  if(!form || !input || !chatBox){
    console.log("Erro: elementos do chat não encontrados.");
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const text = input.value.trim();

    if(text === "") return;

    if(!usuarioLogado){
      alert("Você precisa estar logado para usar o Chico Byte.");
      return;
    }

    addMessage(text, "user");

    input.value = "";

    addMessage("⏳ Analisando dados climáticos e agrícolas... aguarde.", "ia");

    try{

      const token = await usuarioLogado.getIdToken();

      const resposta = await fetch(`${window.AGROGENIUS_API_BASE}/chat`, {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization": `Bearer ${token}`
        },
        body:JSON.stringify({
          mensagem:text
        })
      });

      const dados = await resposta.json().catch(() => ({}));

      const mensagensIA = document.querySelectorAll(".message.ia");
      const ultimaIA = mensagensIA[mensagensIA.length - 1];

        const conteudoIA = ultimaIA?.querySelector(".message-content");

        if (!conteudoIA) return;

        if(!resposta.ok){
      conteudoIA.textContent =
        dados.detalhes || dados.erro || "❌ Erro ao processar a resposta da IA.";

      console.log("Erro vindo do Flask:", dados);

      return;
    }
      if(dados.erro){
        conteudoIA.textContent = dados.erro;
        return;
      }

      conteudoIA.textContent = dados.resposta;

    }catch(erro){

      console.log("ERRO REAL:", erro);

      const mensagensIA = document.querySelectorAll(".message.ia");
      const ultimaIA = mensagensIA[mensagensIA.length - 1];

      const conteudoIA = ultimaIA.querySelector(".message-content");

      conteudoIA.textContent =
        "❌ Erro ao conectar com o servidor da IA.";

    }

  });

  function addMessage(text, type){

    const message = document.createElement("div");

    message.classList.add("message", type);

    message.innerHTML = `
      <div class="message-avatar">
        ${type === "ia" ? "IA" : "VO"}
      </div>

      <div class="message-content"></div>
    `;

    message.querySelector(".message-content").textContent = text;

    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;

  }

  const quickButtons = document.querySelectorAll(".quick-btn");

quickButtons.forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.innerText;
    input.focus();

    form.dispatchEvent(new Event("submit", {
      bubbles: true,
      cancelable: true
    }));
  });
});
});