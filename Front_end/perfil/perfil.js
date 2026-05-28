const saveButton = document.querySelector(".btn-primary");

saveButton.addEventListener("click", () => {

  saveButton.innerText = "Salvo!";

  setTimeout(() => {
    saveButton.innerText = "Salvar";
  }, 2000);

});

/* CADASTRAR FAZENDAS */

const farmsGrid = document.getElementById("farmsGrid");
const saveFarm = document.getElementById("saveFarm");

saveFarm.addEventListener("click", () => {

  const name = document.getElementById("farmName").value;
  const location = document.getElementById("farmLocation").value;
  const size = document.getElementById("farmSize").value;
  const crop = document.getElementById("farmCrop").value;

  if(
    name === "" ||
    location === "" ||
    size === "" ||
    crop === ""
  ){
    alert("Preencha todos os campos.");
    return;
  }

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

});