// Reinyecta alias de conveniencia en src/database/types.ts tras `supabase gen types`.
// `npm run db:types` regenera el archivo y borra estos exports; este script los repone.

import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../src/database/types.ts", import.meta.url);
const marker = "export type ProfileRow";

let content = readFileSync(file, "utf8");

if (content.includes(marker)) {
  console.log("Alias de tipos ya presentes.");
  process.exit(0);
}

const block = `
// ---------------------------------------------------------------------------
// Alias de conveniencia (reinyectados por scripts/append-type-aliases.mjs).
// ---------------------------------------------------------------------------
type PublicTables = Database["public"]["Tables"];

export type ProfileRow = PublicTables["profiles"]["Row"];
export type ProductRow = PublicTables["products"]["Row"];
export type Species = Database["public"]["Enums"]["species"];
`;

writeFileSync(file, `${content.trimEnd()}\n${block}`);
console.log("Alias de tipos agregados.");
