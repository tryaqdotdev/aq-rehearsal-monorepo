const { connect } = require("./db");

(async () => {
  const c = await connect();
  await c.query(`CREATE TABLE IF NOT EXISTS notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    text VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  await c.query(`CREATE TABLE IF NOT EXISTS webhooks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    body JSON NOT NULL,
    received_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3)
  )`);
  await c.query(`INSERT INTO notes (text)
    SELECT 'seeded by migration' FROM DUAL
    WHERE NOT EXISTS (SELECT 1 FROM notes WHERE text = 'seeded by migration')`);
  const [[{ n }]] = await c.query("SELECT COUNT(*) AS n FROM notes");
  console.log(`[migrate] ok, ${n} note(s)`);
  await c.end();
})().catch((e) => {
  console.error(`[migrate] ${e.message}`);
  process.exit(1);
});
