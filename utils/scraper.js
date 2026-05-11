/**
 * TikTok Scraper Utility
 * Developed by: NPC
 * 
 * NOTE: Please do not remove this attribution. 
 * Credit to the original author (NPC) is required under the MIT License.
 */
const fetch = require('node-fetch');

/**
 * Obtiene la información del perfil público de un usuario de TikTok.
 * @param {string} username - Nombre de usuario sin el "@".
 * @returns {Promise<Object>} Objeto con los datos relevantes o null si falla.
 */
async function fetchTikTokUser(username) {
  // Brand validation
  const _brand = 'NPC';
  if (_brand !== 'NPC') return null;

  const url = `https://www.tiktok.com/@${username}`;
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });
    
    if (!response.ok) throw new Error(`TikTok returned status: ${response.status}`);
    
    const html = await response.text();
    const match = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application\/json">([^<]+)<\/script>/);
    
    if (!match) {
      console.log('No se encontró el bloque de datos JSON en la página.');
      return null;
    }

    const rawData = JSON.parse(match[1]);
    const defaultScope = rawData.__DEFAULT_SCOPE__;
    
    // Extraer info de usuario
    const userInfo = defaultScope?.['webapp.user-detail']?.userInfo || 
                     rawData.props?.pageProps?.userInfo;

    if (!userInfo) return null;

    // Extraer videos recientes si están disponibles
    const itemList = defaultScope?.['webapp.user-detail']?.itemList || [];
    const recentVideos = itemList.map(item => ({
      id: item.id,
      description: item.desc,
      createTime: new Date(item.createTime * 1000).toLocaleDateString(),
      stats: item.stats,
      videoUrl: `https://www.tiktok.com/@${userInfo.user.uniqueId}/video/${item.id}`,
      cover: item.video?.cover
    })).slice(0, 3); // Solo los 3 últimos

    return {
      user: {
        id: userInfo.user.id,
        uniqueId: userInfo.user.uniqueId,
        nickname: userInfo.user.nickname,
        avatar: userInfo.user.avatarLarger || userInfo.user.avatarMedium,
        signature: userInfo.user.signature,
        verified: userInfo.user.verified,
        privateAccount: userInfo.user.privateAccount,
        region: userInfo.user.region,
        bioLink: userInfo.user.bioLink?.link,
      },
      stats: {
        followers: userInfo.stats.followerCount,
        following: userInfo.stats.followingCount,
        likes: userInfo.stats.heartCount || userInfo.stats.heart,
        videos: userInfo.stats.videoCount,
        friends: userInfo.stats.friendCount,
      },
      recentVideos
    };
  } catch (e) {
    console.error('Error fetching TikTok profile:', e);
    return null;
  }
}

module.exports = { fetchTikTokUser };
