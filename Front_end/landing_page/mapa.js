const mapa = L.map("mapa", {
  center: [-3.7327, -40.9917],
  zoom: 13,
  zoomControl: false
});

const camadaSatelite = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Tiles © Esri"
  }
);

const camadaTopografia = L.tileLayer(
  "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  {
    attribution: "Map data © OpenStreetMap contributors"
  }
);

const camadaHistorico = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    attribution: "© OpenStreetMap contributors"
  }
);

let camadaAtual = camadaSatelite;

camadaAtual.addTo(mapa);

L.circleMarker([-3.7327, -40.9917], {
  radius: 9,
  color: "white",
  weight: 3,
  fillColor: "#35d936",
  fillOpacity: 1
})
.addTo(mapa)
.bindPopup("Região estável - Tianguá");

L.circleMarker([-3.7350, -40.9870], {
  radius: 9,
  color: "white",
  weight: 3,
  fillColor: "#ffc400",
  fillOpacity: 1
})
.addTo(mapa)
.bindPopup("Região em alerta");

L.circleMarker([-3.7385, -40.9920], {
  radius: 9,
  color: "white",
  weight: 3,
  fillColor: "#ff4040",
  fillOpacity: 1
})
.addTo(mapa)
.bindPopup("Região crítica");

const btnSatelite = document.getElementById("tab-satellite");
const btnTopografia = document.getElementById("tab-topografia");
const btnHistorico = document.getElementById("tab-historico");

function trocarCamada(novaCamada, botaoAtivo) {
  if (camadaAtual) {
    mapa.removeLayer(camadaAtual);
  }

  camadaAtual = novaCamada;

  camadaAtual.addTo(mapa);

  document.querySelectorAll(".map-tab").forEach(botao => {
    botao.classList.remove("active");
  });

  botaoAtivo.classList.add("active");
}

btnSatelite.addEventListener("click", () => {
  trocarCamada(camadaSatelite, btnSatelite);
});

btnTopografia.addEventListener("click", () => {
  trocarCamada(camadaTopografia, btnTopografia);
});

btnHistorico.addEventListener("click", () => {
  trocarCamada(camadaHistorico, btnHistorico);
});