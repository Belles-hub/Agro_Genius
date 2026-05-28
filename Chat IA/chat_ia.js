document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("chatForm");
  const input = document.getElementById("userInput");
  const chatBox = document.getElementById("chatBox");

  if(!form || !input || !chatBox){
    console.log("Erro: elementos do chat não encontrados.");
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const text = input.value.trim();

    if(text === "") return;

    addMessage(text, "user");

    input.value = "";

    addMessage("⏳ Analisando dados climáticos e agrícolas... aguarde.", "ia");

    try{

      const resposta = await fetch("http://127.0.0.1:5000/chat", {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          mensagem:text
        })
      });

      const dados = await resposta.json();

      const mensagensIA = document.querySelectorAll(".message.ia");
      const ultimaIA = mensagensIA[mensagensIA.length - 1];

      const conteudoIA = ultimaIA.querySelector(".message-content");

      if(!resposta.ok){
        conteudoIA.textContent =
          dados.erro || "❌ Erro ao processar a resposta da IA.";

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

    });

  });

});