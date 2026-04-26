const bcrypt = require("bcryptjs");

bcrypt.hash("SuperAdmin2026!", 10).then(hash => {
  console.log(hash);
});