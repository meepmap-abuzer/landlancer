// Bundle local image data to keep WebGL textures usable without an HTTP server.
import { readFileSync as file, writeFileSync as save } from "node:fs";
import { resolve } from "node:path";
const output = resolve(process.argv[2] || "../Lancer.html");
const read = (path) => file(path, "utf8");
const url = (path) =>
  "data:" +
  (path.endsWith(".mp3")
    ? "audio/mpeg"
    : path.endsWith(".png")
      ? "image/png"
      : "image/webp") +
  ";base64," +
  file(path).toString("base64");
const assets = Object.fromEntries(
  [
    "assets/pixel/maker-guide-stable-v6.png",
    "assets/pixel/maker-idle-stable-v6.png",
    "summer/day.webp",
    "summer/dusk.webp",
    "summer/august.mp3",
    "summer/balcony.mp3",
    "summer/yards.mp3",
    ...[
      "aero",
      "forma",
      "lot",
      "moss",
      "loyalty",
      "maverick",
      "gift-roulette",
      "tailcare",
    ].map((id) => "summer/" + id + "-cover.webp"),
  ].map((path) => [path, url(path)]),
);
const css = read("summer/style.css").replace(
  /url\(([^)]+)\)/g,
  (_, name) => "url(" + url("summer/" + name) + ")",
);
const script = read("summer/ui.js").replace(/<\/script/gi, "<\\/script");
const html = read("index.html")
  .replace(
    '<link rel="stylesheet" href="showcase/icons.css">',
    () => "<style>" + read("showcase/icons.css") + "</style>",
  )
  .replace(
    '<link rel="stylesheet" href="summer/style.css">',
    () => "<style>" + css + "</style>",
  )
  .replace('<script defer src="./summer/ui.js"></script>', "")
  .replace(
    'href="/personal/logo.webp"',
    'href="' + url("personal/logo.webp") + '"',
  )
  .replace(
    /src="(summer\/[^"]+webp)"/g,
    (_, name) => 'src="' + assets[name] + '"',
  )
  .replaceAll('href="showcase/', 'href="landlancer/showcase/')
  .replace(
    "</body>",
    () =>
      '<script>window.summerBase="landlancer/";window.summerFiles=' +
      JSON.stringify(assets) +
      ";</script><script>" +
      script +
      "</script></body>",
  );
save(output, html);
