// Render.com runtime config injection: sets the server-side API proxy URL
// (server-side axios calls need an absolute URL; client calls stay relative).
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

config.serverRuntimeConfig = config.serverRuntimeConfig || {};
config.serverRuntimeConfig.backend = {
    ...(config.serverRuntimeConfig.backend || {}),
    baseUrl: process.env.API_PROXY_URL || '',
};

fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
console.log('[render] config.json updated, API_PROXY_URL=' + (process.env.API_PROXY_URL || '(unset)'));
