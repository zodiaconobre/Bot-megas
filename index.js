const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('Bot de Megas Online!'));
app.listen(port, () => console.log('Servidor activo na porta ' + port));

async function iniciarBot() {
    const { state, saveCreds } = await useMultiFileAuthState('sessao_bot');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    });

    if (!sock.authState.creds.registered) {
        const numeroBot = process.env.NUMERO_BOT; 
        if (numeroBot) {
            setTimeout(async () => {
                let code = await sock.requestPairingCode(numeroBot);
                console.log('====================================');
                console.log('CÓDIGO PARA CONECTAR O WHATSAPP:', code);
                console.log('====================================');
            }, 4000);
        } else {
            console.log('AVISO: Falta colocar o NUMERO_BOT nas configurações do Render!');
        }
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const jid = msg.key.remoteJid;
        const texto = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').toLowerCase().trim();

        if (texto === '/tabela' || texto === 'tabela') {
            await sock.sendMessage(jid, { 
                text: '📶 *TABELA DE MEGAS* 📶\n\n• 1GB - 20 MT\n• 2GB - 35 MT\n• 5GB - 80 MT\n\nEscreva */pagar* para ver os dados de transferência.' 
            });
        }

        if (texto === '/pagar' || texto === '/mpesa') {
            await sock.sendMessage(jid, { 
                text: '💳 *FORMAS DE PAGAMENTO*\n\n• *M-Pesa:* 84XXXXXXX (Nome)\n• *e-Mola:* 86XXXXXXX (Nome)\n\nEnvie o comprovativo aqui no grupo após transferir!' 
            });
        }
    });
}

iniciarBot();
