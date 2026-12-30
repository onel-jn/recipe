import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { RECIPES } from "./src/data/recipes";
import { SITE, shareUrl } from "./src/lib/site";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** 레시피마다 r/<id>/index.html을 만들어 카카오톡 등에서 그 음식의 미리보기가 뜨게 한다 */
const sharePages = (): Plugin => ({
  name: "share-pages",
  transformIndexHtml: (html) => html.replaceAll("__SITE__", SITE),
  closeBundle() {
    const html = readFileSync("dist/index.html", "utf8");
    for (const r of RECIPES) {
      const values: Record<string, string> = {
        "og:type": "article",
        "og:url": shareUrl(r.id),
        "og:title": `${r.name} 레시피`,
        "og:description": r.intro,
        "og:image": SITE + (r.image || "og-image.png"),
        "og:image:alt": r.name,
      };
      let page = html
        .replace("<head>", `<head>\n<base href="../../">\n<meta name="page" content="${r.id}">`)
        .replace(/<title>.*?<\/title>/, `<title>${escape(r.name)} | Recipe</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, `$1${escape(r.intro)}`)
        .replace(/(<link rel="canonical" href=")[^"]*/, `$1${shareUrl(r.id)}`);
      for (const [key, value] of Object.entries(values))
        page = page.replace(new RegExp(`(<meta property="${key}" content=")[^"]*`), `$1${escape(value)}`);
      if (r.image) page = page.replace(/<meta property="og:image:(width|height)"[^>]*>\n/g, "");
      mkdirSync(`dist/r/${r.id}`, { recursive: true });
      writeFileSync(`dist/r/${r.id}/index.html`, page);
    }
  },
});

export default defineConfig({
  base: "./", // 어느 주소에 올려도 열리게 상대 경로를 쓴다
  plugins: [react(), sharePages()],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
