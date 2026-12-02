// Caminhos de dados. Em produção (Railway), DATA_DIR aponta para um volume persistente:
// o banco SQLite e os uploads ficam lá e sobrevivem a novos deploys.
const path = require('path');
const fs = require('fs');

const repoRoot = path.join(__dirname, '..');
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : null;

const dbDir = dataDir ? path.join(dataDir, 'database') : path.join(repoRoot, 'database');
const uploadsDir = dataDir ? path.join(dataDir, 'uploads') : path.join(repoRoot, 'uploads');

function copyDirIfMissing(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirIfMissing(s, d);
    else if (!fs.existsSync(d)) fs.copyFileSync(s, d);
  }
}

/** No primeiro boot com volume: copia o banco e as mídias versionados para o volume (sem sobrescrever). */
function prepareDataDir() {
  if (!dataDir) return;
  fs.mkdirSync(dbDir, { recursive: true });
  const bundledDb = path.join(repoRoot, 'database', 'g11.sqlite');
  const targetDb = path.join(dbDir, 'g11.sqlite');
  if (!fs.existsSync(targetDb) && fs.existsSync(bundledDb)) fs.copyFileSync(bundledDb, targetDb);
  copyDirIfMissing(path.join(repoRoot, 'uploads'), uploadsDir);
}

prepareDataDir();

module.exports = { repoRoot, dataDir, dbDir, uploadsDir };
