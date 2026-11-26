// Scaffolds problems/<id>-<slug>/ (solution.ts, cases.txt) from a LeetCode problem URL or slug,
// then prints the problem statement so judge.ts can be written from it.
//   node runtime/new.ts "https://leetcode.com/problems/two-sum/?envType=..."
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PROBLEMS_DIR = resolve(import.meta.dirname, '..', 'problems');
const UNSUPPORTED_TYPE = /ListNode|TreeNode|Node\b/;

const arg = process.argv[2] ?? '';
const slug = (arg.match(/problems\/([a-z0-9-]+)/)?.[1] ?? arg).trim();
if (!/^[a-z0-9-]+$/.test(slug)) fail('Usage: npm run new "<leetcode problem URL or slug>"');

const res = await fetch('https://leetcode.com/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0' },
  body: JSON.stringify({
    query: `query q($titleSlug: String!) { question(titleSlug: $titleSlug) {
      questionFrontendId title difficulty isPaidOnly content exampleTestcaseList metaData codeSnippets { langSlug code } } }`,
    variables: { titleSlug: slug },
  }),
});
if (!res.ok) fail(`LeetCode API returned HTTP ${res.status}`);
const q = (await res.json()).data?.question;
if (!q) fail(`Problem not found: ${slug}`);
if (!q.content) fail(`${q.title} is premium-only: the statement is not public.`);

const meta = JSON.parse(q.metaData);
const types: string[] = [...(meta.params ?? []).map((p: { type: string }) => p.type), meta.return?.type ?? ''];
if (meta.classname || meta.systemdesign) fail(`${q.title} is a design (class) problem: the runtime only supports single functions.`);
if (types.some((t) => UNSUPPORTED_TYPE.test(t))) fail(`${q.title} uses ${types.join(', ')}: ListNode/TreeNode are not supported yet.`);
if (meta.return?.type === 'void') fail(`${q.title} modifies its input in place (returns void): not supported yet.`);

const snippet: string | undefined = q.codeSnippets?.find((s: { langSlug: string }) => s.langSlug === 'typescript')?.code;
if (!snippet) fail(`${q.title} has no TypeScript snippet.`);

const dir = join(PROBLEMS_DIR, `${q.questionFrontendId}-${slug}`);
if (existsSync(dir)) fail(`Already exists: ${dir}`);
mkdirSync(dir, { recursive: true });

const url = `https://leetcode.com/problems/${slug}`;
writeFileSync(join(dir, 'solution.ts'), `// ${url}\n// Remove \`export\` when pasting into LeetCode.\nexport ${snippet.trim()}\n`);
const paramNames = meta.params.map((p: { name: string }) => p.name).join(', ');
writeFileSync(
  join(dir, 'cases.txt'),
  `# One JSON value per line, in parameter order: ${paramNames}\n${q.exampleTestcaseList.join('\n\n')}\n`,
);

console.log(`Created ${dir}`);
console.log(`${q.questionFrontendId}. ${q.title} (${q.difficulty})`);
console.log(`Signature: ${JSON.stringify(meta)}\n`);
console.log(htmlToText(q.content));

function htmlToText(html: string): string {
  return html
    .replace(/<sup>/g, '^')
    .replace(/<li>/g, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
