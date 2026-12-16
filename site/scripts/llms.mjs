// Writes llms.txt and llms-full.txt (https://llmstxt.org) into the built site,
// next to a plain Markdown copy of every page, so language models can read the
// docs without parsing HTML. Runs after `vitepress build site`.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(siteDir, '.vitepress', 'dist');
const siteUrl = 'https://felipesauer.github.io/safeaccess-identum';

// Pages in reading order, grouped as in the sidebar. The playground is
// interactive only, so it is left out.
const sections = [
    [
        'Guide',
        [
            'guide/getting-started.md',
            'guide/validation.md',
            'guide/documents.md',
            'guide/formatting-and-generators.md',
            'guide/migration.md',
        ],
    ],
    ['Reference', ['api/reference.md']],
];

const summary =
    'Brazilian document validation for PHP 8.2+ (safeaccess/identum on Packagist) and TypeScript on Node.js 22+ (@safeaccess/identum on npm), with the same API in both: CPF, CNPJ (including the alphanumeric format), CNH, CEP, CNS, PIS/PASEP, IE for all 27 states, RENAVAM, Mercosul plate, voter title, payment card, PIX key and civil-registry certificate. Zero production dependencies.';

function stripFrontmatter(markdown) {
    return markdown.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
}

function titleOf(markdown, file) {
    return markdown.match(/^#\s+(.+)$/m)?.[1].trim() ?? file;
}

function firstParagraph(markdown) {
    const body = markdown.replace(/^#\s+.+$/m, '').trim();
    const para = body.split(/\n\s*\n/).find((p) => p.trim() && !/^([|:<#-]|```)/.test(p.trim()));
    return para
        ? para
              .replace(/\s+/g, ' ')
              .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
              .trim()
        : '';
}

// Make site-relative links absolute so they work outside the site.
function absolutize(markdown, file) {
    return markdown.replace(/\]\((?!https?:|#)([^)]+)\)/g, (_, target) => {
        const [path, hash = ''] = target.split('#');
        const resolved = path.startsWith('/') ? path.slice(1) : join(dirname(file), path);
        const clean = resolved.replace(/\.md$/, '').replace(/^\.\//, '');
        return `](${siteUrl}/${clean}${hash ? `#${hash}` : ''})`;
    });
}

async function listMarkdown(dir) {
    const out = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'public' || entry.name === 'scripts')
            continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) out.push(...(await listMarkdown(full)));
        else if (entry.name.endsWith('.md')) out.push(relative(siteDir, full));
    }
    return out;
}

const listed = new Set(sections.flatMap(([, files]) => files));
const unlisted = (await listMarkdown(siteDir)).filter(
    (f) => !listed.has(f) && f !== 'index.md' && f !== 'playground.md',
);
if (unlisted.length > 0) {
    throw new Error(`llms.mjs: add these pages to a section: ${unlisted.join(', ')}`);
}

const index = [`# Safe Access Identum`, '', `> ${summary}`, ''];
const full = [`# Safe Access Identum`, '', `> ${summary}`, ''];

for (const [section, files] of sections) {
    index.push(`## ${section}`, '');
    for (const file of files) {
        const markdown = stripFrontmatter(await readFile(join(siteDir, file), 'utf8'));
        const body = absolutize(markdown, file);
        const url = `${siteUrl}/${file}`;

        index.push(`- [${titleOf(markdown, file)}](${url}): ${firstParagraph(body)}`);
        full.push(body.replace(/^#\s+(.+)$/m, `# $1\n\nSource: ${url}`), '');

        await mkdir(dirname(join(distDir, file)), { recursive: true });
        await writeFile(join(distDir, file), `${body}\n`);
    }
    index.push('');
}

index.push(
    '## Optional',
    '',
    '- [Repository](https://github.com/felipesauer/safeaccess-identum): source, issues and changelog',
    '- [Playground](https://felipesauer.github.io/safeaccess-identum/playground): try any document in the browser',
    '',
);

await writeFile(join(distDir, 'llms.txt'), index.join('\n'));
await writeFile(join(distDir, 'llms-full.txt'), `${full.join('\n').trim()}\n`);
console.log(`llms.txt and llms-full.txt written with ${listed.size} pages.`);
