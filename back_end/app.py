import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from core import gerar_resposta
from twilio.rest import Client
import firebase_admin
from firebase_admin import credentials, firestore, auth as firebase_auth
from twilio.twiml.messaging_response import MessagingResponse

# Pega o caminho da pasta onde o app.py está
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Carrega o .env da pasta back_end
load_dotenv(os.path.join(BASE_DIR, ".env"))

# Configurações do WhatsApp/Meta
WHATSAPP_TOKEN = os.getenv("WHATSAPP_TOKEN")
WHATSAPP_PHONE_NUMBER_ID = os.getenv("WHATSAPP_PHONE_NUMBER_ID")
VERIFY_TOKEN = os.getenv("VERIFY_TOKEN")

# Configurações da Twilio/SMS
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")
CHAVE_DEMO = os.getenv("CHAVE_DEMO")

# Inicializa o cliente da Twilio
twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

# Inicializa o Firebase Admin
CAMINHO_FIREBASE = os.path.join(BASE_DIR, "chave.json")

if not firebase_admin._apps:
    cred = credentials.Certificate(CAMINHO_FIREBASE)
    firebase_admin.initialize_app(cred)

db_firestore = firestore.client()

# Cria o servidor Flask
app = Flask(__name__)
CORS(app)

# Rota simples para testar no navegador
@app.route("/")
def home():
    return "AgroGenius rodando!"

# Busca usuário no Firestore pelo UID do Firebase Auth
def buscar_usuario_por_uid(uid):
    documento = db_firestore.collection("usuarios").document(uid).get()

    if documento.exists:
        return documento.to_dict()

    return None

# Normaliza número de telefone para comparar com o Firestore
def normalizar_telefone(numero):
    numero = str(numero)
    numero = numero.replace("whatsapp:", "")
    numero = numero.replace("+", "")
    numero = "".join(filter(str.isdigit, numero))

    if not numero.startswith("55"):
        numero = "55" + numero

    return "+" + numero

# Busca usuário no Firestore pelo telefone
def buscar_usuario_por_telefone(telefone):
    telefone_formatado = normalizar_telefone(telefone)

    usuarios = db_firestore.collection("usuarios").where(
        "telefone", "==", telefone_formatado
    ).limit(1).stream()

    for usuario in usuarios:
        return usuario.to_dict()

    return None

@app.route("/chat", methods=["POST"])
def chat():
    dados = request.get_json()

    mensagem = dados.get("mensagem")

    if not mensagem:
        return jsonify({
            "erro": "Digite uma mensagem."
        }), 400

    token = request.headers.get("Authorization")

    if not token:
        return jsonify({
            "erro": "Usuário não autenticado."
        }), 401

    token = token.replace("Bearer ", "")

    try:
        token_decodificado = firebase_auth.verify_id_token(token)
        uid = token_decodificado["uid"]

        perfil = buscar_usuario_por_uid(uid)

        if not perfil:
            return jsonify({
                "erro": "Perfil do usuário não encontrado."
            }), 404

        def pegar_campo(nome_campo, padrao):
            valor = perfil.get(nome_campo)

            if valor is None:
                return padrao

            if str(valor).strip() == "":
                return padrao

            return str(valor).strip()

        resposta = gerar_resposta(
            nome=pegar_campo("nome", "usuário"),
            email=pegar_campo("email", "não informado"),
            cultivo=pegar_campo("cultivo", "não informado"),
            cidade=pegar_campo("cidade", "não informada"),
            estado=pegar_campo("estado", "não informado"),
            pergunta_usuario=mensagem
        )

        return jsonify({
            "resposta": resposta
        })

    except Exception as erro:
        print("Erro no chat:", erro)

        return jsonify({
            "erro": "Erro ao processar mensagem.",
            "detalhes": str(erro)
        }), 500

@app.route("/twilio-whatsapp", methods=["POST"])
def twilio_whatsapp():
    texto_usuario = request.form.get("Body", "")
    numero_usuario = request.form.get("From", "")

    if texto_usuario.strip() == "":
        resposta_twilio = MessagingResponse()
        resposta_twilio.message("Mensagem vazia. Envie uma pergunta para o Chico Byte.")
        return str(resposta_twilio)

    perfil = buscar_usuario_por_telefone(numero_usuario)

    if perfil:
        nome = perfil.get("nome", "usuário")
        email = perfil.get("email", numero_usuario)
        cultivo = perfil.get("cultivo", "não informado")
        cidade = perfil.get("cidade", "não informada")
        estado = perfil.get("estado", "não informado")
    else:
        nome = "Usuário WhatsApp"
        email = numero_usuario
        cultivo = "não informado"
        cidade = "não informada"
        estado = "não informado"

    resposta_ia = gerar_resposta(
        nome=nome,
        email=email,
        cultivo=cultivo,
        cidade=cidade,
        estado=estado,
        pergunta_usuario=texto_usuario
    )

    resposta_twilio = MessagingResponse()
    resposta_twilio.message(resposta_ia)

    return str(resposta_twilio)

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

        if mensagem.get("type") != "text":
            enviar_whatsapp(numero_usuario, "Por enquanto, eu só consigo responder mensagens de texto.")
            return "ok", 200

        texto_usuario = mensagem["text"]["body"]

        resposta = processar_mensagem_whatsapp(texto_usuario, numero_usuario)

        enviar_whatsapp(numero_usuario, resposta)

    except Exception as erro:
        print("Erro ao processar mensagem:", erro)

    return "ok", 200

# Usa a mesma IA do chat no WhatsApp
def processar_mensagem_whatsapp(texto, numero_usuario):
    perfil = buscar_usuario_por_telefone(numero_usuario)

    if perfil:
        nome = perfil.get("nome", "usuário")
        email = perfil.get("email", numero_usuario)
        cultivo = perfil.get("cultivo", "não informado")
        cidade = perfil.get("cidade", "não informada")
        estado = perfil.get("estado", "não informado")
    else:
        nome = "Usuário WhatsApp"
        email = numero_usuario
        cultivo = "não informado"
        cidade = "não informada"
        estado = "não informado"

    resposta = gerar_resposta(
        nome=nome,
        email=email,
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
    app.run(debug=True, port=5000)