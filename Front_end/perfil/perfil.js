import { auth, db } from "../firebase-config.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const saveButton = document.querySelector("#saveProfile");

const profileName = document.querySelector("#profileName");
const profileNome = document.querySelector("#profileNome");
const profileEmail = document.querySelector("#profileEmail");
const profileTelefone = document.querySelector("#profileTelefone");
const profileCidade = document.querySelector("#profileCidade");

const farmsGrid = document.getElementById("farmsGrid");
const saveFarm = document.getElementById("saveFarm");

let usuarioAtual = null;

onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) {
    alert("Você precisa estar logado para acessar o perfil.");
    window.location.href = "../loginPage/login.html";
    return;
  }

  usuarioAtual = usuario;

  try {
    const refUsuario = doc(db, "usuarios", usuario.uid);
    const documento = await getDoc(refUsuario);

    if (documento.exists()) {
      const perfil = documento.data();

      profileName.innerText = perfil.nome || "Usuário";
      profileNome.value = perfil.nome || "";
      profileEmail.value = perfil.email || usuario.email || "";
      profileTelefone.value = perfil.telefone || "";

      if (perfil.cidade && perfil.estado) {
        profileCidade.value = `${perfil.cidade} - ${perfil.estado}`;
      } else {
        profileCidade.value = perfil.cidade || "";
      }

    } else {
      await setDoc(refUsuario, {
        nome: "",
        email: usuario.email || "",
        telefone: "",
        cidade: "",
        estado: "",
        criadoEm: serverTimestamp()
      });

      profileName.innerText = "Usuário";
      profileNome.value = "";
      profileEmail.value = usuario.email || "";
      profileTelefone.value = "";
      profileCidade.value = "";
    }

  } catch (erro) {
    console.error("Erro ao carregar perfil:", erro);
    alert("Erro ao carregar dados do perfil: " + erro.message);
  }
});

saveButton.addEventListener("click", async () => {
  if (!usuarioAtual) {
    alert("Usuário ainda não carregou.");
    return;
  }

  const cidadeEstado = profileCidade.value.trim();

  if (cidadeEstado === "") {
    alert("Preencha a cidade e o estado. Exemplo: Tianguá - CE");
    return;
  }

  let cidade = cidadeEstado;
  let estado = "";

  if (cidadeEstado.includes("-")) {
    const partes = cidadeEstado.split("-");
    cidade = partes[0].trim();
    estado = partes[1].trim().toUpperCase();
  }

  if (cidade === "" || estado === "") {
    alert("Digite nesse formato: Tianguá - CE");
    return;
  }

  try {
    const refUsuario = doc(db, "usuarios", usuarioAtual.uid);

    await setDoc(refUsuario, {
      nome: profileNome.value.trim(),
      email: profileEmail.value.trim(),
      telefone: profileTelefone.value.trim(),
      cidade: cidade,
      estado: estado,
      atualizadoEm: serverTimestamp()
    }, { merge: true });

    profileName.innerText = profileNome.value || "Usuário";

    saveButton.innerText = "Salvo!";

    setTimeout(() => {
      saveButton.innerText = "Salvar";
    }, 2000);

  } catch (erro) {
    console.error("Erro ao salvar perfil:", erro);
    alert("Erro ao salvar perfil: " + erro.message);
  }
});

/* CADASTRAR FAZENDAS */

if (saveFarm) {
  saveFarm.addEventListener("click", async () => {
    if (!usuarioAtual) {
      alert("Usuário ainda não carregou.");
      return;
    }

    const name = document.getElementById("farmName").value.trim();
    const location = document.getElementById("farmLocation").value.trim();
    const size = document.getElementById("farmSize").value.trim();
    const crop = document.getElementById("farmCrop").value.trim();

    if (
      name === "" ||
      location === "" ||
      size === "" ||
      crop === ""
    ) {
      alert("Preencha todos os campos da fazenda.");
      return;
    }

    try {
      await addDoc(collection(db, "usuarios", usuarioAtual.uid, "fazendas"), {
        nome: name,
        localizacao: location,
        tamanho: size,
        cultivo: crop,
        criadoEm: serverTimestamp()
      });

      const farmCard = document.createElement("div");
      farmCard.classList.add("farm-card");

      farmCard.innerHTML = `
        <div class="farm-top">
          <div class="farm-status"></div>
          <span>Monitoramento ativo</span>
        </div>

        <h3>${name}</h3>

        <div class="farm-info">
          <p>📍 ${location}</p>
          <p>🌱 ${crop}</p>
          <p>📏 ${size}</p>
        </div>

        <button class="farm-btn">
          Gerenciar
        </button>
      `;

      farmsGrid.appendChild(farmCard);

      document.getElementById("farmName").value = "";
      document.getElementById("farmLocation").value = "";
      document.getElementById("farmSize").value = "";
      document.getElementById("farmCrop").value = "";

      alert("Fazenda cadastrada com sucesso!");

    } catch (erro) {
      console.error("Erro ao cadastrar fazenda:", erro);
      alert("Erro ao cadastrar fazenda: " + erro.message);
    }
  });
}