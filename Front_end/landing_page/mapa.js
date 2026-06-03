// Cria o mapa centralizado no Brasil
const mapa = L.map("mapa").setView([-14.235, -51.925], 4);

// Camada de satélite
const camadaSatelite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles © Esri"
});

// Camada topográfica
const camadaTopografia = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenTopoMap",
    maxZoom: 17
});

// Camada real de seca da ANA/SNIRH
const camadaSecaHistorica = L.tileLayer.wms("https://www.snirh.gov.br/arcgis/services/SUM/secas/MapServer/WMSServer", {
    layers: "2",
    format: "image/png",
    transparent: true,
    attribution: "ANA/SNIRH"
});

// Começa com satélite + dados de seca
camadaSatelite.addTo(mapa);
camadaSecaHistorica.addTo(mapa);

// Pega os botões
const btnSatelite = document.querySelector("#btn-satelite");
const btnTopografia = document.querySelector("#btn-topografia");
const btnHistorico = document.querySelector("#btn-historico");
const painelAlerta = document.querySelector("#painel-alerta");

// Função para trocar o visual do mapa
function trocarMapa(tipo) {
    mapa.removeLayer(camadaSatelite);
    mapa.removeLayer(camadaTopografia);

    btnSatelite.classList.remove("ativo");
    btnTopografia.classList.remove("ativo");

    if (tipo === "satelite") {
        camadaSatelite.addTo(mapa);
        btnSatelite.classList.add("ativo");
    }

    if (tipo === "topografia") {
        camadaTopografia.addTo(mapa);
        btnTopografia.classList.add("ativo");
    }

    // Garante que a camada de seca fique por cima
    if (mapa.hasLayer(camadaSecaHistorica)) {
        camadaSecaHistorica.bringToFront();
    }
}

// Botão Satélite
btnSatelite.addEventListener("click", () => {
    trocarMapa("satelite");
});

// Botão Topografia
btnTopografia.addEventListener("click", () => {
    trocarMapa("topografia");
});

// Botão Histórico liga/desliga a camada real de seca
btnHistorico.addEventListener("click", () => {
    if (mapa.hasLayer(camadaSecaHistorica)) {
        mapa.removeLayer(camadaSecaHistorica);
        btnHistorico.classList.remove("ativo");
    } else {
        camadaSecaHistorica.addTo(mapa);
        camadaSecaHistorica.bringToFront();
        btnHistorico.classList.add("ativo");
    }
});

// Classifica o risco pelo número de registros históricos
function classificarRisco(registros) {
    if (registros === 0) {
        return {
            nivel: "Estável",
            classe: "baixo",
            texto: "Sem registro histórico de seca no período analisado."
        };
    }

    if (registros <= 5) {
        return {
            nivel: "Alerta",
            classe: "medio",
            texto: "Município com registros de seca. Precisa de monitoramento."
        };
    }

    return {
        nivel: "Crítico",
        classe: "alto",
        texto: "Município com recorrência alta de seca no histórico."
    };
}

// Ao clicar no mapa, consulta a API real da ANA/SNIRH
mapa.on("click", async (evento) => {
    const lat = evento.latlng.lat;
    const lng = evento.latlng.lng;

    const url = new URL("https://www.snirh.gov.br/arcgis/rest/services/SUM/secas/MapServer/2/query");

    url.search = new URLSearchParams({
        f: "json",
        geometry: `${lng},${lat}`,
        geometryType: "esriGeometryPoint",
        inSR: "4326",
        spatialRel: "esriSpatialRelIntersects",
        outFields: "NM_MUNICIP,NM_ESTADO,SECAS2003A,SECAS2015,SECAS2016",
        returnGeometry: "false"
    });

    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();

        if (!dados.features || dados.features.length === 0) {
            L.popup()
                .setLatLng(evento.latlng)
                .setContent("Nenhum município encontrado nesse ponto.")
                .openOn(mapa);

            return;
        }

        const info = dados.features[0].attributes;

        const municipio = info.NM_MUNICIP;
        const estado = info.NM_ESTADO;
        const registros = Number(info.SECAS2003A || 0);

        const risco = classificarRisco(registros);

        L.popup()
            .setLatLng(evento.latlng)
            .setContent(`
                <strong>${municipio} - ${estado}</strong><br>
                Risco: <strong>${risco.nivel}</strong><br>
                Registros de seca: <strong>${registros}</strong><br>
                <small>${risco.texto}</small>
            `)
            .openOn(mapa);

        painelAlerta.className = `painel-alerta ${risco.classe}`;
        painelAlerta.innerHTML = `
            <strong>${risco.nivel}</strong>
            <p>${municipio} - ${estado}</p>
            <p>${risco.texto}</p>
            <span>Registros históricos de seca: ${registros}</span>
        `;
    } catch (erro) {
        console.error("Erro ao buscar dados da ANA/SNIRH:", erro);

        L.popup()
            .setLatLng(evento.latlng)
            .setContent("Erro ao consultar os dados de seca.")
            .openOn(mapa);
    }
});

// Estado inicial dos botões
btnSatelite.classList.add("ativo");
btnHistorico.classList.add("ativo");