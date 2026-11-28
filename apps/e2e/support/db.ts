import { readFile } from "node:fs/promises";

import { createConnection, type RowDataPacket } from "mysql2/promise";

export async function resetDatabase(): Promise<void> {
  const connection = await createConnection({
    host: process.env.MYSQL_HOST ?? "localhost",
    port: 3306,
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD,
    database: process.env.MYSQL_DATABASE ?? "tecnolink",
    multipleStatements: true,
    charset: "utf8mb4",
  });
  try {
    const [tables] = await connection.query<RowDataPacket[]>(
      "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'"
    );
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const { name } of tables) {
      await connection.query(`TRUNCATE TABLE \`${name}\``);
    }
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");
    await connection.query(
      await readFile(process.env.SEED_PATH ?? "/scripts/seed.sql", "utf8")
    );
  } finally {
    await connection.end();
  }
}
