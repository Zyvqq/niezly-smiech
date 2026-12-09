const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.ADMIN_PASSWORD) {
  console.error("Brak ADMIN_PASSWORD");
  process.exit(1);
}

app.use(express.json());
app.use(express.static(__dirname));

app.listen(PORT, "0.0.0.0", () => {
  console.log("NiezłyŚmiech działa!");
});
