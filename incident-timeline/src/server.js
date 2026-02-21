const app = require('./app');
const config = require('./config');

const PORT = config.server.port;

app.listen(PORT, () => {
  console.log(`Incident Timeline API listening on port ${PORT}`);
});
