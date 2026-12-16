import { describe, it, expect } from 'vitest';
import { Identum } from '../src/index.js';
import { StateEnum } from '../src/assets/ie/state-enum.js';
import { InvalidStateRuleException } from '../src/exceptions/invalid-state-rule-exception.js';

/*
 * generate() is non-deterministic, so it is verified by a property:
 * every generated value must pass the matching validator (isValid()).
 */

describe('Identum generators produce valid documents', () => {
    const simple: Array<[string, () => string, (v: string) => boolean]> = [
        ['CPF', () => Identum.generateCpf(), (v) => Identum.cpf(v).isValid()],
        ['CNPJ', () => Identum.generateCnpj(), (v) => Identum.cnpj(v).isValid()],
        ['CNH', () => Identum.generateCnh(), (v) => Identum.cnh(v).isValid()],
        ['CEP', () => Identum.generateCep(), (v) => Identum.cep(v).isValid()],
        ['CNS', () => Identum.generateCns(), (v) => Identum.cns(v).isValid()],
        ['PIS', () => Identum.generatePis(), (v) => Identum.pis(v).isValid()],
        ['RENAVAM', () => Identum.generateRenavam(), (v) => Identum.renavam(v).isValid()],
        ['Plate', () => Identum.generatePlaca(), (v) => Identum.placa(v).isValid()],
        [
            'Voter Title',
            () => Identum.generateTituloEleitor(),
            (v) => Identum.tituloEleitor(v).isValid(),
        ],
    ];

    for (const [label, gen, val] of simple) {
        it(`generates valid ${label} values (50 samples)`, () => {
            for (let i = 0; i < 50; i++) {
                expect(val(gen())).toBe(true);
            }
        });
    }

    it('generates a valid IE for every state (5 samples each)', () => {
        for (const code of Object.values(StateEnum)) {
            for (let i = 0; i < 5; i++) {
                const value = Identum.generateIe(code);
                expect(Identum.ie(value, code).isValid()).toBe(true);
            }
        }
    });

    it('throws for an unknown state in generateIe()', () => {
        expect(() => Identum.generateIe(0)).toThrow(InvalidStateRuleException);
    });

    it('honors the formatted flag where a mask exists', () => {
        expect(Identum.generateCpf(true)).toMatch(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
        expect(Identum.generateCnpj(true)).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
        expect(Identum.generateCep(true)).toMatch(/^\d{5}-\d{3}$/);
        expect(Identum.generatePis(true)).toMatch(/^\d{3}\.\d{5}\.\d{2}-\d$/);
        expect(Identum.generateCns(true)).toMatch(/^\d{3} \d{4} \d{4} \d{4}$/);
    });

    it('generates unmasked by default', () => {
        expect(Identum.generateCpf()).toMatch(/^\d{11}$/);
        expect(Identum.generateCnpj()).toMatch(/^\d{14}$/);
        expect(Identum.generateCep()).toMatch(/^\d{8}$/);
        expect(Identum.generateCns()).toMatch(/^\d{15}$/);
        expect(Identum.generatePis()).toMatch(/^\d{11}$/);
    });

    describe('cartão', () => {
        const brands = ['visa', 'mastercard', 'amex', 'elo', 'hipercard'] as const;

        for (const brand of brands) {
            it(`generates ${brand} numbers detected as ${brand} (50 samples)`, () => {
                for (let i = 0; i < 50; i++) {
                    const result = Identum.cartao(Identum.generateCartao(brand)).validate();
                    expect(result.valid).toBe(true);
                    expect(result.meta?.brand).toBe(brand);
                }
            });
        }

        it('generates Visa by default, unmasked', () => {
            const value = Identum.generateCartao();
            expect(value).toMatch(/^4[789]\d{14}$/);
            expect(Identum.cartao(value).validate().meta?.brand).toBe('visa');
        });

        it('uses every BIN prefix of the brand, at the brand length', () => {
            const expected: Record<string, [string[], number]> = {
                visa: [['47', '48', '49'], 16],
                mastercard: [['51', '52', '53', '54'], 16],
                amex: [['34', '37'], 15],
                elo: [['504175', '627780', '636368'], 16],
                hipercard: [['606282', '637095'], 16],
            };

            for (const [brand, [prefixes, length]] of Object.entries(expected)) {
                const seen = new Set<string>();
                for (let i = 0; i < 300; i++) {
                    const value = Identum.generateCartao(brand as 'visa');
                    expect(value).toHaveLength(length);
                    seen.add(prefixes.find((prefix) => value.startsWith(prefix)) ?? value);
                }
                expect([...seen].sort()).toEqual(prefixes);
            }
        });

        it('computes the check digit for every possible remainder', () => {
            const digits = new Set<string>();
            for (let i = 0; i < 400; i++) {
                digits.add(Identum.generateCartao().slice(-1));
            }
            expect(digits.size).toBe(10);
        });

        it('honors the formatted flag', () => {
            expect(Identum.generateCartao('visa', true)).toMatch(/^\d{4} \d{4} \d{4} \d{4}$/);
            expect(Identum.generateCartao('amex', true)).toMatch(/^3[47]\d{2} \d{6} \d{5}$/);
        });

        it('throws a RangeError for an unknown brand', () => {
            expect(() => Identum.generateCartao('discover' as 'visa')).toThrow(
                new RangeError('Unknown card brand: discover'),
            );
            expect(() => Identum.generateCartao('toString' as 'visa')).toThrow(RangeError);
        });
    });

    describe('PIX', () => {
        const types = ['cpf', 'cnpj', 'email', 'phone', 'evp'] as const;

        for (const type of types) {
            it(`generates valid ${type} keys detected as ${type} (50 samples)`, () => {
                for (let i = 0; i < 50; i++) {
                    const result = Identum.pix(Identum.generatePix(type)).validate();
                    expect(result.valid).toBe(true);
                    expect(result.meta?.keyType).toBe(type);
                }
            });
        }

        it('generates a lower-case version-4 UUID by default', () => {
            for (let i = 0; i < 50; i++) {
                expect(Identum.generatePix()).toMatch(
                    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
                );
            }
        });

        it('uses the documented shapes', () => {
            expect(Identum.generatePix('cpf')).toMatch(/^\d{11}$/);
            expect(Identum.generatePix('cnpj')).toMatch(/^\d{14}$/);
            expect(Identum.generatePix('email')).toMatch(/^pix\d{8}@example\.com$/);
            expect(Identum.generatePix('phone')).toMatch(/^\+55[1-9]{2}9\d{8}$/);
        });

        it('uses every real area code (DDD) and no other in phone keys', () => {
            const expected =
                '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(
                    ' ',
                );
            const seen = new Set<string>();
            for (let i = 0; i < 2000; i++) {
                seen.add(Identum.generatePix('phone').slice(3, 5));
            }
            expect([...seen].sort()).toEqual(expected);
        });

        it('covers every UUID variant digit', () => {
            const variants = new Set<string>();
            for (let i = 0; i < 400; i++) {
                variants.add(Identum.generatePix('evp')[19]);
            }
            expect([...variants].sort()).toEqual(['8', '9', 'a', 'b']);
        });

        it('throws a RangeError for an unknown type', () => {
            expect(() => Identum.generatePix('iban' as 'evp')).toThrow(
                new RangeError('Unknown PIX key type: iban'),
            );
        });
    });

    describe('certidão', () => {
        it('generates valid matrículas (50 samples)', () => {
            for (let i = 0; i < 50; i++) {
                expect(Identum.certidao(Identum.generateCertidao()).isValid()).toBe(true);
            }
        });

        it('uses acervo 01, RCPN 55, a year from 1976 to 2025 and a known book type', () => {
            for (let i = 0; i < 50; i++) {
                const value = Identum.generateCertidao();
                expect(value).toMatch(/^\d{6}0155(19[7-9]\d|20[0-2]\d)[123457]\d{17}$/);
                const year = Number(value.slice(10, 14));
                expect(year).toBeGreaterThanOrEqual(1976);
                expect(year).toBeLessThanOrEqual(2025);
                expect(Identum.certidao(value).validate().meta?.type).not.toBeNull();
            }
        });
    });
});
