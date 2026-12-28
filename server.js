
const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get("/api/vaktija/:year", async (req, res) => {
  try {
    const year = Number(req.params.year);

    if (!Number.isInteger(year) || year < 2026 || year > 2100) {
  return res.status(400).json({
    error: "Nepodržana godina."
  });
}

    const url = `https://api.vaktija.ba/vaktija/v1/93/${year}`;

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Vaktija.ba trenutno ne vraća podatke."
      });
    }

    const data = await response.json();

    if (
      Number(data.id) !== 93 ||
      data.lokacija?.toLowerCase() !== "tuzla" ||
      Number(data.godina) !== year
    ) {
      return res.status(502).json({
        error: "Podaci nisu za Tuzlu."
      });
    }

    res.json(data);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Greška pri preuzimanju vaktije."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});
