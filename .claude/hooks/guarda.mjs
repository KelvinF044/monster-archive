#!/usr/bin/env node
// Trava dos agentes. Uso:
//   node guarda.mjs --hook                hook PreToolUse de .claude/settings.json (lê o pedido no stdin)
//   node guarda.mjs --conferir <agente>   lista o que a branch mudou fora da área do agente
//   node guarda.mjs --dono <arquivo>      mostra o dono de um arquivo
// O hook só vale no terminal: as conversas do projeto na nuvem não rodam hooks do
// repositório, e nem carregam agentes que tenham hooks no próprio arquivo.
// É um reforço das regras, não uma barreira de segurança: o Bash pode escrever
// arquivos de outras formas, e por isso o testador também roda --conferir.
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const areas = JSON.parse(readFileSync(path.join(root, ".claude/areas.json"), "utf8"));
delete areas._leia;

const escape = (text) => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
const rules = Object.entries(areas).flatMap(([owner, patterns]) =>
  patterns.map((pattern) => ({
    owner,
    size: pattern.replaceAll("*", "").length,
    test: new RegExp("^" + escape(pattern).replaceAll("*", "[^/]*") + (pattern.endsWith("/") ? "" : "$")),
  })),
).sort((a, b) => b.size - a.size);

export const ownerOf = (file) => rules.find((rule) => rule.test.test(file))?.owner ?? null;

// Resolves links in the deepest folder that already exists, so a link can't lead out.
function realFile(file) {
  let base = path.resolve(root, file);
  const rest = [];
  for (;;) {
    try { return path.join(realpathSync(base), ...rest); } catch {
      const parent = path.dirname(base);
      if (parent === base) return path.resolve(root, file);
      rest.unshift(path.basename(base));
      base = parent;
    }
  }
}

function checkEdit(agent, file) {
  if (!file) return ["deny", "Pedido de edição sem o caminho do arquivo."];
  const full = realFile(file);
  if (agent === "marketing" && full.startsWith(realFile("/mnt/project-files/marketing") + "/")) return null;
  const relative = path.relative(realpathSync(root), full);
  if (relative.startsWith("..")) {
    return full.startsWith("/tmp/") && agent !== "marketing" && agent !== "diretor" ? null : ["deny", `${file} fica fora do projeto.`];
  }
  const owner = ownerOf(relative);
  if (owner === agent) return null;
  if (owner === "comum") return ["ask", `${relative} é um arquivo comum a todas as áreas. O agente ${agent} quer editar; precisa do ok do Kelvin.`];
  if (owner === "bloqueado") return ["deny", `${relative} está bloqueado por enquanto (Monster Stage, quiz e ranking).`];
  return ["deny", `${relative} é da área "${owner ?? "sem dono"}", não de "${agent}". Pare e avise o diretor.`];
}

// "git" plus its own options, so the word is only matched as the subcommand.
const GIT = String.raw`\bgit(?:\s+(?:-[Cc]\s+\S+|-\S+))*\s+`;

const branch = () => {
  try { return execFileSync("git", ["branch", "--show-current"], { cwd: root, encoding: "utf8" }).trim(); } catch { return ""; }
};

function checkCommand(agent, command) {
  const text = command.replace(/\\\n/g, " ").replace(/["']/g, "");
  const pushes = [...text.matchAll(new RegExp(GIT + String.raw`push\b([^;&|\n]*)`, "g"))];
  for (const [, args] of pushes) {
    const words = args.trim().split(/\s+/).filter(Boolean);
    if (words.some((word) => /^(-f|--force\S*|--mirror|--all|--delete|-d)$/.test(word) || word.startsWith("+"))) return ["deny", "Push forçado, em massa ou que apaga branch não é permitido."];
    const refs = words.filter((word) => !word.startsWith("-")).slice(1);
    const targets = refs.length ? refs.map((ref) => ref.split(":").pop()) : ["HEAD"];
    if (targets.some((ref) => /^(refs\/heads\/)?(main|master)$/.test(ref) || (ref === "HEAD" && /^(main|master)?$/.test(branch())))) return ["deny", "Push na main publica o site. Só com o ok do Kelvin, fora dos agentes."];
  }
  if (/\bgh\b[^;&|\n]*(\bmerge|auto_merge|git\/refs|\/contents\/|\/dispatches)/.test(text)) return ["deny", "Juntar um PR ou mexer na main pelo GitHub publica o site. Só com o ok do Kelvin."];
  if (/\bvercel\b[^;&|\n]*(--prod|\bpromote|\brollback)/.test(text)) return ["deny", "Publicação só com o ok do Kelvin."];
  if (/\bsupabase\b[^;&|\n]*\b(push|reset|up|repair)\b/.test(text) || /(^|[;&|\s])(psql|pg_restore)\s/.test(text)) return ["deny", "Mudança no banco só com o ok do Kelvin, e quem aplica não é um agente."];
  if (agent === "testador" && (new RegExp(GIT + String.raw`(add|commit|push|stash|reset|restore|checkout|switch|merge|rebase|clean|rm|mv|apply)\b`).test(text) || /\b(sed|perl)\b[^;&|\n]*\s-i|--fix\b/.test(text))) return ["deny", "O testador só testa e relata; não altera arquivos nem a branch."];
  return null;
}

function hook() {
  let verdict;
  try {
    const { tool_name: tool, tool_input: input = {}, agent_type: agent } = JSON.parse(readFileSync(0, "utf8"));
    if (!(agent in areas)) return; // conversa comum ou agente de outro lugar
    verdict = tool === "Bash" ? checkCommand(agent, input.command ?? "") : checkEdit(agent, input.file_path ?? input.notebook_path);
  } catch (error) {
    verdict = ["deny", `A trava falhou (${error.message}). Avise o Kelvin.`];
  }
  if (!verdict) return;
  const [permissionDecision, permissionDecisionReason] = verdict;
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, permissionDecisionReason } }));
}

function conferir(agent) {
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
  const files = new Set([...git("diff", "--name-only", "--no-renames", "-z", "origin/main...HEAD"), ...git("diff", "--name-only", "--no-renames", "-z", "HEAD"), ...git("ls-files", "--others", "--exclude-standard", "-z")]);
  const outside = [...files].filter((file) => ownerOf(file) !== agent);
  console.log(`${files.size} arquivo(s) alterado(s); ${outside.length} fora da área de ${agent}.`);
  for (const file of outside) console.log(`- ${file} (${ownerOf(file) ?? "sem dono"})`);
  process.exitCode = outside.length ? 1 : 0;
}

const [first, second] = process.argv.slice(2);
if (first === "--conferir" && second in areas) conferir(second);
else if (first === "--dono" && second) console.log(ownerOf(second) ?? "sem dono");
else if (first === "--hook") hook();
else { console.error(`Agente desconhecido: ${first ?? ""} ${second ?? ""}`); process.exitCode = 2; }
