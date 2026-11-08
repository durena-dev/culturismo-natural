// Convierte cada .svg de una carpeta a .png al doble de resolución, con sharp.
// Uso: node to_png.js <ruta_a_sharp> <carpeta>
const [, , sharpPath, dir] = process.argv;
const sharp = require(sharpPath);
const fs = require("fs");
const path = require("path");

(async () => {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".svg"))) {
    const input = path.join(dir, file);
    const output = input.replace(/\.svg$/, ".png");
    const info = await sharp(input, { density: 192 }).png().toFile(output);
    console.log(file, "->", path.basename(output), `${info.width}x${info.height}`);
  }
})();
