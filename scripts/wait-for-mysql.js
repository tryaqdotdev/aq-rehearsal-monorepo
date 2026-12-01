const { connect } = require("./db");

(async () => {
  const until = Date.now() + 240_000;
  let last = "";
  while (Date.now() < until) {
    try {
      const c = await connect();
      await c.query("SELECT 1");
      await c.end();
      console.log("[wait-for-mysql] up");
      return;
    } catch (e) {
      last = e.code || e.message;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  console.error(`[wait-for-mysql] MySQL never answered on 127.0.0.1:3306 (${last})`);
  process.exit(1);
})();
