// commands/tiktok.js – comando slash que devuelve datos de TikTok
/**
 * Developed by NPC
 * Credit must remain in this file and in the bot's output.
 */
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { fetchTikTokUser } = require('../utils/scraper');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tiktok')
    .setDescription('Obtiene información del perfil de TikTok')
    .addStringOption(option =>
      option.setName('usuario')
        .setDescription('Nombre de usuario de TikTok')
        .setRequired(true)
    ),
  async execute(interaction) {
    const username = interaction.options.getString('usuario');
    await interaction.deferReply();
    try {
      const data = await fetchTikTokUser(username);
      if (!data || !data.user) {
        await interaction.editReply('⚠️ No se pudo obtener información del usuario. Asegúrate de que el nombre sea correcto y la cuenta no esté restringida.');
        return;
      }
      const { user, stats, recentVideos } = data;
      
      const embed = new EmbedBuilder()
        .setTitle(`${user.nickname} (@${user.uniqueId}) ${user.verified ? '✅' : ''}`)
        .setURL(`https://www.tiktok.com/@${user.uniqueId}`)
        .setThumbnail(user.avatar)
        .setDescription(user.signature || '*Sin biografía*')
        .addFields(
          { name: 'Seguidores', value: `${stats.followers || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Siguiendo', value: `${stats.following || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Likes', value: `${stats.likes || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Videos', value: `${stats.videos || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Región', value: user.region || 'N/A', inline: true },
          { name: 'Enlace Bio', value: user.bioLink || 'N/A', inline: true }
        )
        .setFooter({ text: `Desarrollado por NPC | ID: ${user.id}` })
        .setTimestamp()
        .setColor(user.verified ? 0x209CEE : 0xFF0050);

      if (recentVideos && recentVideos.length > 0) {
        const videosText = recentVideos.map(v => 
          `🔹 [${v.description.substring(0, 30)}...]( ${v.videoUrl} ) - 👁️ ${v.stats.playCount}`
        ).join('\n');
        embed.addFields({ name: 'Últimos Videos', value: videosText });
      }

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error(err);
      await interaction.editReply('❌ Ocurrió un error al obtener los datos.');
    }
  },
};
