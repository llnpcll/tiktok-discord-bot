// commands/tiktok.js – comando slash que devuelve datos de TikTok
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
      if (!data || !data.userInfo) {
        await interaction.editReply('⚠️ No se pudo obtener información del usuario.');
        return;
      }
      const { user, stats } = data.userInfo;
      const embed = new EmbedBuilder()
        .setTitle(`${user.nickname} (@${user.uniqueId})`)
        .setURL(`https://www.tiktok.com/@${user.uniqueId}`)
        .setThumbnail(user.avatarLarger)
        .addFields(
          { name: 'Followers', value: `${stats.followerCount}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Following', value: `${stats.followingCount}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Likes', value: `${stats.heartCount}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true },
          { name: 'Videos', value: `${stats.videoCount}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','), inline: true }
        )
        .setFooter({ text: 'Datos obtenidos de TikTok (públicos)' })
        .setColor(0xFF0050);
      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error(err);
      await interaction.editReply('❌ Ocurrió un error al obtener los datos.');
    }
  },
};
