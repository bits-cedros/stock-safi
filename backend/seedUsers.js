// seedUsers.js
const bcrypt = require("bcryptjs");
const db = require("./db/db");

async function seed() {
  const users = [
    { username: "admin1", password: "123456", role_id: 1 },
    { username: "admin2", password: "123456", role_id: 1 },
    { username: "super1", password: "123456", role_id: 2 },
    { username: "super2", password: "123456", role_id: 2 },
    { username: "super3", password: "123456", role_id: 2 },
    { username: "user1", password: "123456", role_id: 3 },
    { username: "user2", password: "123456", role_id: 3 },
    { username: "user3", password: "123456", role_id: 3 },
    { username: "user4", password: "123456", role_id: 3 },
  ];

  for (const u of users) {
    const hashedPassword = await bcrypt.hash(u.password, 10);
    await db.query(
      "INSERT INTO users (username, password, role_id) VALUES (?, ?, ?)",
      [u.username, hashedPassword, u.role_id]
    );
  }

  console.log("Usuarios insertados correctamente");
  process.exit();
}

seed();
