import { describe, it, expect } from 'vitest';
import { Identum } from '../src/index.js';
import { ValidationException } from '../src/exceptions/validation-exception.js';
import { StateEnum } from '../src/assets/ie/state-enum.js';
import type { ValidatableDocument } from '../src/contracts/abstract-validatable-document.js';

// Plain JavaScript callers (form bodies, parsed JSON) can hand the library a
// value that is not a string. It must be reported as invalid, never crash.
const inputs: Array<[string, unknown]> = [
    ['null', null],
    ['undefined', undefined],
    ['a number', 52998224725],
    ['a boolean', true],
    ['an object', { value: '52998224725' }],
    ['an array', ['52998224725']],
];

const factories: Array<[string, (value: string) => ValidatableDocument]> = [
    ['cpf', (v) => Identum.cpf(v)],
    ['cnpj', (v) => Identum.cnpj(v)],
    ['cnh', (v) => Identum.cnh(v)],
    ['cartao', (v) => Identum.cartao(v)],
    ['cep', (v) => Identum.cep(v)],
    ['certidao', (v) => Identum.certidao(v)],
    ['cns', (v) => Identum.cns(v)],
    ['pis', (v) => Identum.pis(v)],
    ['ie', (v) => Identum.ie(v, StateEnum.SP)],
    ['renavam', (v) => Identum.renavam(v)],
    ['placa', (v) => Identum.placa(v)],
    ['tituloEleitor', (v) => Identum.tituloEleitor(v)],
    ['pix', (v) => Identum.pix(v)],
];

describe('non-string input', () => {
    for (const [document, make] of factories) {
        for (const [label, input] of inputs) {
            it(`${document} reports ${label} as invalid_format`, () => {
                const validator = make(input as string);

                expect(validator.validate()).toEqual({
                    valid: false,
                    reason: 'invalid_format',
                    normalized: '',
                    meta: null,
                });
                expect(validator.isValid()).toBe(false);
                expect(validator.raw()).toBe('');
                expect(validator.strip()).toBe('');
                expect(validator.format()).toBe('');
            });
        }
    }

    it('validateOrFail() throws a ValidationException, not a TypeError', () => {
        expect(() => Identum.cpf(null as unknown as string).validateOrFail()).toThrow(
            ValidationException,
        );
    });

    it('is not rescued by an allow list that contains an empty value', () => {
        const result = Identum.cpf(123 as unknown as string)
            .allowList([''])
            .validate();

        expect(result.valid).toBe(false);
        expect(result.reason).toBe('invalid_format');
    });

    it('ignores list entries that are not strings', () => {
        const lists = [null, 52998224725, undefined] as unknown as string[];

        expect(Identum.cpf('529.982.247-25').denyList(lists).isValid()).toBe(true);
        expect(
            Identum.cpf('529.982.247-25')
                .denyList([...lists, '111.111.111-11'])
                .isValid(),
        ).toBe(true);
        expect(
            Identum.cpf('111.111.111-11')
                .allowList([...lists, '529.982.247-25'])
                .isValid(),
        ).toBe(false);
        expect(Identum.cpf('111.111.111-11').allowList(lists).isValid()).toBe(false);
        expect(
            Identum.cpf('111.111.111-11')
                .allowList([...lists, '11111111111'])
                .isValid(),
        ).toBe(true);
        expect(
            Identum.cpf('529.982.247-25')
                .denyList([...lists, '52998224725'])
                .validate().reason,
        ).toBe('denied');
    });

    it('still validates a string as before', () => {
        expect(Identum.cpf('529.982.247-25').isValid()).toBe(true);
        expect(Identum.cpf('').validate().reason).toBe('wrong_length');
    });
});
