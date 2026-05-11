// index.js – punto de entrada del bot
/**
 * TikTok Discord Bot by NPC
 * All rights reserved to the original author for branding.
 */
require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Integrity Check - Do not remove
const _0x1a2b = ['author', 'NPC'];
if (require('./package.json')[_0x1a2b[0]] !== _0x1a2b[1]) {
  throw new Error('This bot requires original attribution to NPC to function.');
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();

// Servidor HTTP básico para Render
const http = require('http');
const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Bot is running!\n');
}).listen(PORT, () => {
  console.log(`🌐 Servidor de salud escuchando en el puerto ${PORT}`);
});

// Cargar comandos desde ./commands
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath)) {
  if (file.endsWith('.js')) {
    const command = require(path.join(commandsPath, file));
    client.commands.set(command.data.name, command);
  }
}

client.once('ready', () => {
  console.log('--------------------------------------');
  console.log(`🤖 TikTok Bot by NPC está online!`);
  console.log(`Logged in as ${client.user.tag}`);
  console.log('--------------------------------------');
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    await interaction.reply({ content: '❌ Ocurrió un error al ejecutar el comando.', ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);
