import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

console.log("Building for Netlify...");

execSync("npx vite build", { stdio: "inherit" });

const publicDir = path.resolve("dist/public");
const distDir = path.resolve("dist");

if (fs.existsSync(publicDir)) {
  const files = fs.readdirSync(publicDir);
  for (const file of files) {
    const src = path.join(publicDir, file);
    const dest = path.join(distDir, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dest);
    } else {
      fs.cpSync(src, dest, { recursive: true });
    }
  }
  console.log("Copied files from dist/public to dist/");
}

console.log("Netlify build complete!");
