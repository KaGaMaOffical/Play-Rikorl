// Render migrations runner: programmatic knex (avoids CLI/config validation issues).
const knexFactory = require('knex');
const config = require('/app/knexfile.js');

// Render Postgres uses a cert node-postgres doesn't trust — disable verification.
if (config.connection && typeof config.connection === 'string') {
  const u = new URL(config.connection);
  config.connection = {
    host: u.hostname,
    port: Number(u.port) || 5432,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''),
    ssl: { rejectUnauthorized: false },
  };
} else if (config.connection) {
  config.connection.ssl = { rejectUnauthorized: false };
}

console.log('[migrate] client=' + config.client + ' db=' + (config.connection && config.connection.database ? config.connection.database : config.connection));

const knex = knexFactory(config);
knex.migrate
  .latest()
  .then((result) => {
    console.log('[migrate] done, applied:', Array.isArray(result) ? result[1].length : result);
    return knex.destroy();
  })
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[migrate] FAILED:', err && err.message ? err.message : err);
    process.exit(1);
  });
