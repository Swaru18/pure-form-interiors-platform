// The standalone server does not include static files. Put them beside it.
import fs from "node:fs";
fs.cpSync("public", ".next/standalone/public", { recursive: true });
fs.cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
