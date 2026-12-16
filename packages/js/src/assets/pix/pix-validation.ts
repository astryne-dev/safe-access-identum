import { AbstractValidatableDocument } from '../../contracts/abstract-validatable-document.js';
import { ReasonCode } from '../../contracts/reason-code.js';
import { documentMeta, type DocumentMeta } from '../../contracts/validation-result.js';
import { CPFValidation } from '../cpf/cpf-validation.js';
import { CNPJValidation } from '../cnpj/cnpj-validation.js';
import { randomInt, randomDigits } from '../../contracts/random.js';

/** The five PIX key types (BACEN DICT). */
export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';

const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// E.164: '+' then up to 15 digits total (leading digit is non-zero).
const PHONE = /^\+[1-9][0-9]\d{1,13}$/;
// Pragmatic e-mail shape (W3C-ish); DICT caps the length at 77.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// The 67 area codes (DDD) Anatel assigns in Brazil, used by the phone generator.
const DDDS = [
    '11',
    '12',
    '13',
    '14',
    '15',
    '16',
    '17',
    '18',
    '19',
    '21',
    '22',
    '24',
    '27',
    '28',
    '31',
    '32',
    '33',
    '34',
    '35',
    '37',
    '38',
    '41',
    '42',
    '43',
    '44',
    '45',
    '46',
    '47',
    '48',
    '49',
    '51',
    '53',
    '54',
    '55',
    '61',
    '62',
    '63',
    '64',
    '65',
    '66',
    '67',
    '68',
    '69',
    '71',
    '73',
    '74',
    '75',
    '77',
    '79',
    '81',
    '82',
    '83',
    '84',
    '85',
    '86',
    '87',
    '88',
    '89',
    '91',
    '92',
    '93',
    '94',
    '95',
    '96',
    '97',
    '98',
    '99',
] as const;

/**
 * Validates PIX keys (BACEN DICT), a composite of the five key types:
 * CPF, CNPJ, e-mail, phone (E.164) and the random key (EVP, a UUID).
 *
 * Validation is format + checksum only (CPF/CNPJ reuse their validators); it
 * does NOT check whether the key is actually registered in the DICT — that is
 * an online lookup. Detected type is exposed as `meta.keyType`.
 */
export class PixValidation extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pix';
    }

    /**
     * Generates a valid PIX key of the given type (a random key by default).
     *
     * CPF and CNPJ keys are unmasked; the e-mail uses the reserved `example.com`
     * domain; the phone is a Brazilian mobile in E.164 (`+55`, a real area code
     * and 9 digits starting with 9). For fixtures only: none of them is registered in the DICT.
     *
     * @throws {RangeError} When `type` is not one of the {@link PixKeyType} values.
     */
    static generate(type: PixKeyType = 'evp'): string {
        switch (type) {
            case 'cpf':
                return CPFValidation.generate();
            case 'cnpj':
                return CNPJValidation.generate();
            case 'email':
                return `pix${randomDigits(8)}@example.com`;
            case 'phone':
                return `+55${DDDS[randomInt(0, DDDS.length - 1)]}9${randomDigits(8)}`;
            case 'evp':
                return PixValidation.randomUuid();
            default:
                throw new RangeError(`Unknown PIX key type: ${String(type)}`);
        }
    }

    /** A random version-4 UUID in lower case. */
    private static randomUuid(): string {
        const hex = (count: number): string =>
            Array.from({ length: count }, () => randomInt(0, 15).toString(16)).join('');
        const variant = '89ab'[randomInt(0, 3)];

        return `${hex(8)}-${hex(4)}-4${hex(3)}-${variant}${hex(3)}-${hex(12)}`;
    }

    /** PIX keys are not digit-only; keep the trimmed value verbatim. */
    protected sanitize(value: string): string {
        return value.trim();
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        switch (PixValidation.detectType(value)) {
            case 'cpf':
                return new CPFValidation(value).validate().valid ? null : ReasonCode.BadCheckDigit;
            case 'cnpj':
                return new CNPJValidation(value).validate().valid ? null : ReasonCode.BadCheckDigit;
            case 'email':
            case 'phone':
            case 'evp':
                return null;
            default:
                return ReasonCode.InvalidFormat;
        }
    }

    /**
     * Classifies the key by shape. Order matters: '+' and '@' are unambiguous;
     * a UUID is checked before digit-only so it never falls through; then the
     * digit-only CPF (11) / CNPJ (14) lengths.
     */
    private static detectType(value: string): PixKeyType | null {
        if (value === '') return null;
        if (value[0] === '+') return PHONE.test(value) ? 'phone' : null;
        if (value.includes('@')) return value.length <= 77 && EMAIL.test(value) ? 'email' : null;
        if (EVP.test(value)) return 'evp';
        if (/^\d{11}$/.test(value)) return 'cpf';
        if (/^\d{14}$/.test(value)) return 'cnpj';
        return null;
    }

    /** The detected key type (null when the key is invalid — not reached on the valid path). */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ keyType: PixValidation.detectType(normalized) });
    }
}
