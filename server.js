const express = require("express");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let users = [];

// Load existing users if users.json exists
if (fs.existsSync("users.json")) {
  users = JSON.parse(fs.readFileSync("users.json"));
}

// Signup route
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  // Check if user exists
  if (users.find(u => u.username === username)) {
    return res.send("User already exists. Try another username.");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Save user
  users.push({ username, password: hashedPassword });
  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

  res.send("Signup successful! <a href='/index.html'>Login here</a>");
});

// Login route
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);

  if (!user) {
    return res.send("User not found!");
  }

  // Compare passwords
  const validPass = await bcrypt.compare(password, user.password);

  if (validPass) {
    res.send(`Welcome, ${username}!`);
  } else {
    res.send("Invalid credentials!");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
