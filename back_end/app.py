import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from core import gerar_resposta


# Pega o caminho da pasta onde o app.py está
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Carrega o .env da pasta back_end
load_dotenv(os.path.join(BASE_DIR, ".env"))


# Configurações do WhatsApp/Meta
WHATSAPP_TOKEN = os.getenv("WHATSAPP_TOKEN")
WHATSAPP_PHONE_NUMBER_ID = os.getenv("WHATSAPP_PHONE_NUMBER_ID")
VERIFY_TOKEN = os.getenv("VERIFY_TOKEN")


# Cria o servidor Flask
app = Flask(__name__)
CORS(app)


# Rota simples para testar no navegador
@app.route("/")
def home():
    return "AgroGenius rodando!"


# Rota usada pelo chat da página web
@app.route("/chat", methods=["POST"])
def chat():
    dados = request.get_json()

    mensagem = dados.get("mensagem")

    if not mensagem:
        return jsonify({
            "erro": "Digite uma mensagem."
        }), 400

    resposta = gerar_resposta(
        nome="Pedro",
        email="teste@email.com",
        cultivo="tomate",
        cidade="Tiangua",
        estado="CE",
        pergunta_usuario=mensagem
    )

    return jsonify({
        "resposta": resposta
    })


# Verificação do webhook da Meta
@app.route("/webhook", methods=["GET"])
def verificar_webhook():
    mode = request.args.get("hub.mode")
    token = request.args.get("hub.verify_token")
    challenge = request.args.get("hub.challenge")

    if mode == "subscribe" and token == VERIFY_TOKEN:
        return challenge, 200

    return "Token inválido", 403


# Recebe mensagem do WhatsApp
@app.route("/webhook", methods=["POST"])
def receber_whatsapp():
    dados = request.get_json()

    try:
        value = dados["entry"][0]["changes"][0]["value"]

        if "messages" not in value:
            return "ok", 200

        mensagem = value["messages"][0]
        numero_usuario = mensagem["from"]
        texto_usuario = mensagem["text"]["body"]

        resposta = processar_mensagem_whatsapp(texto_usuario, numero_usuario)

        enviar_whatsapp(numero_usuario, resposta)

    except Exception as erro:
        print("Erro ao processar mensagem:", erro)

    return "ok", 200


# Transforma a mensagem do WhatsApp em dados para o core.py
def processar_mensagem_whatsapp(texto, numero_usuario):
    partes = texto.split(";")

    if len(partes) < 3:
        return (
            "Olá! Eu sou o AgroGenius 🌱\n\n"
            "Envie sua análise nesse formato:\n\n"
            "cidade; estado; cultivo\n\n"
            "Exemplo:\n"
            "Tianguá; CE; tomate"
        )

    cidade = partes[0].strip()
    estado = partes[1].strip()
    cultivo = partes[2].strip()

    resposta = gerar_resposta(
        nome="Usuário WhatsApp",
        email=numero_usuario,
        cultivo=cultivo,
        cidade=cidade,
        estado=estado,
        pergunta_usuario=texto
    )

    return resposta


# Envia a resposta para o WhatsApp
def enviar_whatsapp(numero, texto):
    url = f"https://graph.facebook.com/v20.0/{WHATSAPP_PHONE_NUMBER_ID}/messages"

    headers = {
        "Authorization": f"Bearer {WHATSAPP_TOKEN}",
        "Content-Type": "application/json"
    }

    corpo = {
        "messaging_product": "whatsapp",
        "to": numero,
        "type": "text",
        "text": {
            "body": texto
        }
    }

    resposta = requests.post(url, headers=headers, json=corpo)

    print("Status envio WhatsApp:", resposta.status_code)
    print("Resposta Meta:", resposta.text)


if __name__ == "__main__":
    app.run()