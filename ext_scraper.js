function getStreams(tmdbId, mediaType, season, episode) {
    return fetch(`https://themoviedb.org{mediaType === 'movie' ? 'movie' : 'tv'}/${tmdbId}?api_key=YOUR_KEY`)
        .then(res => res.json())
        .then(meta => {
            const cleanTitle = (meta.title || meta.name).toLowerCase().replace(/[^a-z0-9\s]/g, "");
            let searchQuery = cleanTitle;
            if (mediaType === "series") {
                searchQuery += ` S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
            }

            return fetch(`https://ext.to{encodeURIComponent(searchQuery)}`, {
                headers: { 'User-Agent': 'Mozilla/5.0' }
            });
        })
        .then(response => response.text())
        .then(html => {
            const streams = [];
            const regex = /<a href="\/torrent\/([^"]+)" title="([^"]+)"/g;
            let match;

            while ((match = regex.exec(html)) !== null) {
                let hash = match[1].split("-").pop().replace(".html", ""); 
                if (hash.length === 40) {
                    streams.push({
                        name: "Ext.to Source",
                        title: match[2],
                        url: `magnet:?xt=urn:btih:${hash}`,
                        behaviorHints: { isMagnet: true }
                    });
                }
            }
            return streams;
        })
        .catch(() => []);
}
module.exports = { getStreams };
