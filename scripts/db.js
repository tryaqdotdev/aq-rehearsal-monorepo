const mysql = require("mysql2/promise");

exports.connect = () => mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: "rehearsal",
  password: "rehearsal",
  database: "rehearsal",
});
