# Agro_Genius🌱

AgroGenius é uma plataforma web voltada para o apoio ao produtor rural, utilizando inteligência artificial, dados climáticos e recursos digitais para auxiliar na tomada de decisões no campo.

A proposta do projeto é oferecer uma experiência simples e prática, permitindo que o agricultor converse com uma IA agrícola, consulte informações sobre clima, solo, irrigação, pragas e receba recomendações com base no cultivo e nas condições da região.

---

## Sobre o projeto

O AgroGenius foi desenvolvido com o objetivo de facilitar o acesso à informação agrícola de forma rápida e inteligente, e auxiliando o agricultor a prática agrícola orgânica ao evitar o uso de agrotóxicos.

A plataforma conta com uma IA chamada Chico Byte, capaz de responder dúvidas relacionadas à lavoura e utilizar dados reais de clima, como temperatura, umidade, previsão de chuva e histórico climático, para gerar respostas mais úteis ao produtor.

Além disso, o projeto também possui uma interface web com páginas de cadastro, login, chat com IA, histórico, dúvidas, informações e recursos visuais voltados para o ambiente agrícola.

---

## Funcionalidades

- Chat com IA agrícola
- Respostas baseadas em clima, umidade, temperatura e cultivo
- Consulta de dados climáticos usando API externa
- Análise de risco agrícola
- Recomendações sobre irrigação, solo, pragas e plantio
- Interface web responsiva
- Integração com backend em Flask
- Possibilidade de integração com WhatsApp Cloud API
- Mapa interativo com Leaflet
- Organização de histórico e páginas informativas

---

## Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript
- Leaflet.js

### Back-end

- Python
- Flask
- Flask-CORS
- Requests
- Firebase Admin SDK
- Groq API
- OpenWeather API
- NASA POWER API

### Banco de dados

- Firebase Firestore
- APIs climáticas externas
- Meta WhatsApp Cloud API

## Como executar localmente

1. Entre em `back_end` e copie `.env.example` para `.env`, preenchendo as chaves (OpenWeather, Groq, etc.).
2. Coloque o JSON da conta de serviço do Firebase em `back_end/chave.json` (não é versionado).
3. Execute `back_end/iniciar_backend.bat` (Windows) ou:

```bash
cd back_end
pip install -r requirements.txt
python app.py
```

O backend sobe em `http://localhost:5000`. As páginas ficam em `Front_end/`.

O deploy do backend no Render está descrito em `render.yaml`; as variáveis marcadas com `sync: false` devem ser preenchidas no painel do Render.

> Nunca envie `.env` ou `chave.json` ao GitHub.

### Autores e Contribuiçoes 

-Izabelle Ximenes (Back_end)                                                              

-Maria Júlia Ferreira (Front_end)
GitHub:https://github.com/Juli1ds

