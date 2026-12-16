import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Identum, StateEnum, InvalidStateRuleException } from '../src/index.js';

/**
 * Cross-language parity tests.
 *
 * The canonical ground truth lives in the repository-root `parity-vectors.json`,
 * loaded by BOTH packages — this file and packages/php/tests/Unit/ParityTest.php.
 * Add or change cases ONLY in that JSON so PHP and TypeScript can never drift.
 */

/** The same IE validated with the state written in different ways. */
interface IeStateCase {
    input: string;
    state: string | number;
    uf: string | null;
}

interface ParityCase {
    input: string;
    valid: boolean;
    state?: string;
    reason?: string | null;
}

/**
 * Walks up from this file to the nearest `parity-vectors.json`. A fixed relative path breaks
 * when the tests run from a copy of the package, such as the Stryker sandbox under
 * `packages/js/.stryker-tmp/`, which sits two levels deeper than `packages/js/tests`.
 */
function findVectors(start: string): string {
    let dir = start;
    for (;;) {
        const candidate = join(dir, 'parity-vectors.json');
        if (existsSync(candidate)) {
            return candidate;
        }
        const parent = dirname(dir);
        if (parent === dir) {
            throw new Error('parity-vectors.json not found above ' + start);
        }
        dir = parent;
    }
}

const vectorsPath = findVectors(dirname(fileURLToPath(import.meta.url)));
const vectors = JSON.parse(readFileSync(vectorsPath, 'utf-8')) as Record<string, ParityCase[]>;

const verb = (valid: boolean): string => (valid ? 'accepts' : 'rejects');

/** Asserts validity and, when the vector pins one, the machine-readable reason. */
function assertCase(actual: { valid: boolean; reason: string | null }, c: ParityCase): void {
    expect(actual.valid).toBe(c.valid);
    if ('reason' in c) {
        expect(actual.reason).toBe(c.reason);
    }
}

describe('Parity — same input, same output in PHP and TypeScript', () => {
    const simple: Record<string, (input: string) => { valid: boolean; reason: string | null }> = {
        CPF: (i) => Identum.cpf(i).validate(),
        CNPJ: (i) => Identum.cnpj(i).validate(),
        CNH: (i) => Identum.cnh(i).validate(),
        CEP: (i) => Identum.cep(i).validate(),
        CNS: (i) => Identum.cns(i).validate(),
        PIS: (i) => Identum.pis(i).validate(),
        RENAVAM: (i) => Identum.renavam(i).validate(),
        'Plate (Mercosul)': (i) => Identum.placa(i).validate(),
        'Voter Title': (i) => Identum.tituloEleitor(i).validate(),
        Certidão: (i) => Identum.certidao(i).validate(),
        Cartão: (i) => Identum.cartao(i).validate(),
        PIX: (i) => Identum.pix(i).validate(),
    };

    const aliasByLabel: Record<string, string> = {
        CPF: 'cpf',
        CNPJ: 'cnpj',
        CNH: 'cnh',
        CEP: 'cep',
        CNS: 'cns',
        PIS: 'pis',
        RENAVAM: 'renavam',
        'Plate (Mercosul)': 'placa',
        'Voter Title': 'tituloEleitor',
        Certidão: 'certidao',
        Cartão: 'cartao',
        PIX: 'pix',
    };

    for (const [label, run] of Object.entries(simple)) {
        describe(label, () => {
            for (const c of vectors[aliasByLabel[label]]) {
                it(`${verb(c.valid)} ${c.input}`, () => assertCase(run(c.input), c));
            }
        });
    }

    describe('IE', () => {
        for (const c of vectors.ie) {
            const state = StateEnum[c.state as keyof typeof StateEnum];
            it(`${verb(c.valid)} ${c.input} (${c.state})`, () =>
                assertCase(Identum.ie(c.input, state).validate(), c));
        }
    });

    describe('IE state input', () => {
        const cases = (vectors as unknown as { ieState: IeStateCase[] }).ieState;
        for (const [i, c] of cases.entries()) {
            const outcome = c.uf === null ? 'rejects' : `reads as ${c.uf}`;
            it(`#${i} ${outcome} state ${JSON.stringify(c.state)}`, () => {
                if (c.uf === null) {
                    expect(() => Identum.ie(c.input, c.state)).toThrow(InvalidStateRuleException);
                    return;
                }

                const result = Identum.ie(c.input, c.state).validate();
                expect(result.valid).toBe(true);
                expect(result.meta?.uf).toBe(c.uf);
            });
        }
    });
});
