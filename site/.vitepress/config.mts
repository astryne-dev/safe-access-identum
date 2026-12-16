import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';

const repo = 'https://github.com/felipesauer/safeaccess-identum';

export default defineConfig({
    title: 'Safe Access Identum',
    description:
        'Brazilian document validation for PHP and TypeScript: CPF, CNPJ, CNH, CEP, CNS, PIS, IE (27 states), RENAVAM, Mercosul plate, voter title, payment card, PIX key and certificate.',
    base: '/safeaccess-identum/',
    lang: 'en-US',
    cleanUrls: true,
    sitemap: { hostname: 'https://felipesauer.github.io/safeaccess-identum/' },
    lastUpdated: true,
    head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/safeaccess-identum/logo.svg' }]],
    vite: {
        resolve: {
            alias: {
                // The playground runs the library from source, so the site always
                // shows the behaviour of the commit it was built from.
                '@safeaccess/identum': fileURLToPath(
                    new URL('../../packages/js/src/index.ts', import.meta.url),
                ),
            },
        },
    },
    themeConfig: {
        logo: '/logo.svg',
        nav: [
            { text: 'Guide', link: '/guide/getting-started' },
            { text: 'Documents', link: '/guide/documents' },
            { text: 'API', link: '/api/reference' },
            { text: 'Playground', link: '/playground' },
            {
                text: 'Packages',
                items: [
                    {
                        text: 'npm: @safeaccess/identum',
                        link: 'https://www.npmjs.com/package/@safeaccess/identum',
                    },
                    {
                        text: 'Packagist: safeaccess/identum',
                        link: 'https://packagist.org/packages/safeaccess/identum',
                    },
                ],
            },
        ],
        sidebar: [
            {
                text: 'Guide',
                items: [
                    { text: 'Getting started', link: '/guide/getting-started' },
                    { text: 'Validation results', link: '/guide/validation' },
                    { text: 'Supported documents', link: '/guide/documents' },
                    {
                        text: 'Format, strip and generate',
                        link: '/guide/formatting-and-generators',
                    },
                    { text: 'Migrating from 0.1.x', link: '/guide/migration' },
                ],
            },
            {
                text: 'Reference',
                items: [
                    { text: 'API reference', link: '/api/reference' },
                    { text: 'Playground', link: '/playground' },
                ],
            },
        ],
        socialLinks: [{ icon: 'github', link: repo }],
        editLink: {
            pattern: `${repo}/edit/main/site/:path`,
            text: 'Edit this page on GitHub',
        },
        search: { provider: 'local' },
        footer: {
            message: 'Released under the MIT License.',
            copyright: 'Copyright © Felipe Sauer',
        },
    },
});
