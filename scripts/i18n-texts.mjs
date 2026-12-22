/**
 * Every English text of the public site, read from the code: the keys of the Korean and Japanese tables.
 *   node scripts/i18n-texts.mjs            lists the texts without translation, per language
 *   node scripts/i18n-texts.mjs --unused   lists the translations no longer used
 * tests/i18n.test.mjs uses the same list, so a new text without translation fails the tests.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.join(import.meta.dirname, "..", "src");
// Not translated: admin, the hidden game, share images, the scheduled jobs and the push texts.
const SKIP = /\/admin|Admin|monster-stage|\/api\/|\/og\/|\/story\/|lib\/push\/dispatch|ModerationQueue|EditorialLandingPreview|i18n\/tables/;
const isText = (node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
const worth = (text) => /\p{L}{2}/u.test(text) && !/^(https?:|\/|#[\da-f]{3,8}$|[a-z-]+\/[a-z])/.test(text);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, out);
    else if (/\.tsx?$/.test(entry.name) && !SKIP.test(file)) out.push(file);
  }
  return out;
}

/** Text of a function of the dictionaries, with its values marked by position: (n) => `${n} videos` gives "{0} videos". */
function functionTexts(node) {
  const names = node.parameters.map((item) => item.name.getText());
  const texts = [];
  const read = (value) => {
    if (ts.isParenthesizedExpression(value)) return read(value.expression);
    if (ts.isConditionalExpression(value)) { read(value.whenTrue); read(value.whenFalse); return; }
    if (isText(value)) texts.push(value.text);
    else if (ts.isTemplateExpression(value)) {
      const parts = value.templateSpans.map((span) => {
        const index = names.indexOf(span.expression.getText());
        return `${index === -1 ? `{?${span.expression.getText()}}` : `{${index}}`}${span.literal.text}`;
      });
      texts.push(value.head.text + parts.join(""));
    }
  };
  if (ts.isBlock(node.body)) node.body.statements.forEach((line) => { if (ts.isReturnStatement(line) && line.expression) read(line.expression); });
  else read(node.body);
  return texts;
}

/** Map of English text -> files that use it. */
export function siteTexts() {
  const found = new Map();
  const problems = [];
  for (const file of walk(ROOT)) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const name = path.relative(ROOT, file);
    const add = (text) => { if (worth(text)) found.set(text, [...(found.get(text) ?? []), name]); };
    const leaves = (node) => {
      if (isText(node)) add(node.text);
      else if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) for (const text of functionTexts(node)) { if (text.includes("{?")) problems.push(`${name}: ${text}`); add(text); }
      else if (ts.isObjectLiteralExpression(node)) node.properties.forEach((item) => { if (ts.isPropertyAssignment(item)) leaves(item.initializer); });
      else if (ts.isArrayLiteralExpression(node)) node.elements.forEach(leaves);
      else if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) leaves(node.expression);
      else if (ts.isConditionalExpression(node)) { leaves(node.whenTrue); leaves(node.whenFalse); }
    };
    const visit = (node) => {
      if (ts.isCallExpression(node) && node.expression.getText() === "t" && node.arguments.length >= 2) {
        const english = node.arguments[1];
        if (isText(english)) add(english.text);
        else if (ts.isConditionalExpression(english)) leaves(english);
        else problems.push(`${name}: ${node.getText().slice(0, 120)}`);
      }
      if ((ts.isPropertyAssignment(node) || ts.isVariableDeclaration(node)) && node.initializer) {
        const key = node.name.getText().replace(/["']/g, "");
        // "term" holds the words of the glossary, the same in Portuguese and English.
        if (key === "en" || key === "term" || /[a-z]En$/.test(key)) leaves(node.initializer);
      }
      // Names of the news and event categories: ["English", "Português"].
      if (name === "lib/editorial/copy.ts" && ts.isArrayLiteralExpression(node) && node.elements.length === 2 && node.elements.every(isText)) add(node.elements[0].text);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return { texts: found, problems };
}

if (process.argv[1] === import.meta.filename) {
  const { texts, problems } = siteTexts();
  const tables = { ko: (await import("../src/lib/i18n/tables/ko.ts")).default, ja: (await import("../src/lib/i18n/tables/ja.ts")).default };
  for (const [lang, table] of Object.entries(tables)) {
    if (process.argv.includes("--unused")) console.log(`${lang}, not used:`, Object.keys(table).filter((key) => !texts.has(key)));
    else {
      const missing = [...texts.keys()].filter((text) => !Object.hasOwn(table, text));
      console.log(`${lang}: ${texts.size - missing.length} of ${texts.size} texts translated`);
      for (const text of missing) console.log(`  ${JSON.stringify(text)}  (${texts.get(text)[0]})`);
    }
  }
  if (problems.length) console.log("Could not read:\n  " + problems.join("\n  "));
}
