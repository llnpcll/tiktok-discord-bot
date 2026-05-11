// utils/scraper.js – Funciones para obtener datos públicos de TikTok
const fetch = require('node-fetch');

/**
 * Obtiene la información del perfil público de un usuario de TikTok.
 * @param {string} username - Nombre de usuario sin el "@".
 * @returns {Promise<Object>} Objeto con los datos relevantes o null si falla.
 */
async function getTikTokProfile(username) {
  const url = `https://www.tiktok.com/@${username}`;
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        accept: 'text/html',
      },
    });
    const html = await response.text();
    // Busca el bloque JSON que contiene __UNIVERSAL_DATA_FOR_REHYDRATION__
    const match = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application\/json">([^<]+)<\/script>/);
    if (!match) return null;
    const data = JSON.parse(match[1]);
    const userInfo = data.props?.pageProps?.userInfo;
    if (!userInfo) return null;
    return {
      id: userInfo.user.id,
      uniqueId: userInfo.user.uniqueId,
      nickname: userInfo.user.nickname,
      avatar: userInfo.user.avatarLarger,
      verified: userInfo.user.verified,
      followerCount: userInfo.stats.followerCount,
      followingCount: userInfo.stats.followingCount,
      heartCount: userInfo.stats.heart,
      videoCount: userInfo.stats.videoCount,
      signature: userInfo.user.signature,
    };
  } catch (e) {
    console.error('Error fetching TikTok profile:', e);
    return null;
  }
}

module.exports = { getTikTokProfile };
