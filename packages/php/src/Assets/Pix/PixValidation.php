<?php

declare(strict_types=1);

namespace SafeAccess\Identum\Assets\Pix;

use SafeAccess\Identum\Assets\CNPJ\CNPJValidation;
use SafeAccess\Identum\Assets\CPF\CPFValidation;
use SafeAccess\Identum\Contracts\AbstractValidatableDocument;
use SafeAccess\Identum\Contracts\DocumentMeta;
use SafeAccess\Identum\Contracts\ReasonCode;

/**
 * Validates PIX keys (BACEN DICT), a composite of the five key types:
 * CPF, CNPJ, e-mail, phone (E.164) and the random key (EVP, a UUID).
 *
 * Validation is format + checksum only (CPF/CNPJ reuse their validators); it
 * does NOT check whether the key is actually registered in the DICT — that is
 * an online lookup. Detected type is exposed as {@see DocumentMeta::$keyType}.
 *
 * @api
 */
final class PixValidation extends AbstractValidatableDocument
{
    private const EVP = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';
    // E.164: '+' then up to 15 digits total (leading digit is non-zero).
    private const PHONE = '/^\+[1-9][0-9]\d{1,13}$/';
    // Pragmatic e-mail shape (W3C-ish); DICT caps the length at 77.
    private const EMAIL = '/^[^@\s]+@[^@\s]+\.[^@\s]+$/';
    // The 67 area codes (DDD) Anatel assigns in Brazil, used by the phone generator.
    private const DDDS = [
        '11', '12', '13', '14', '15', '16', '17', '18', '19', '21', '22', '24', '27', '28', '31',
        '32', '33', '34', '35', '37', '38', '41', '42', '43', '44', '45', '46', '47', '48', '49',
        '51', '53', '54', '55', '61', '62', '63', '64', '65', '66', '67', '68', '69', '71', '73',
        '74', '75', '77', '79', '81', '82', '83', '84', '85', '86', '87', '88', '89', '91', '92',
        '93', '94', '95', '96', '97', '98', '99',
    ];

    protected function documentName(): string
    {
        return 'pix';
    }

    /**
     * Generates a valid PIX key of the given type (a random key by default).
     *
     * CPF and CNPJ keys are unmasked; the e-mail uses the reserved `example.com`
     * domain; the phone is a Brazilian mobile in E.164 (`+55`, a real area code
     * and 9 digits starting with 9). For fixtures only: none of them is registered in the DICT.
     *
     * @param string $type One of 'cpf', 'cnpj', 'email', 'phone' or 'evp'.
     *
     * @throws \InvalidArgumentException When $type is not one of the five key types.
     */
    public static function generate(string $type = 'evp'): string
    {
        return match ($type) {
            'cpf' => CPFValidation::generate(),
            'cnpj' => CNPJValidation::generate(),
            'email' => 'pix' . self::randomDigits(8) . '@example.com',
            'phone' => '+55' . self::DDDS[random_int(0, count(self::DDDS) - 1)] . '9' . self::randomDigits(8),
            'evp' => self::randomUuid(),
            default => throw new \InvalidArgumentException("Unknown PIX key type: {$type}"),
        };
    }

    /** A string of $length random digits. */
    private static function randomDigits(int $length): string
    {
        $out = '';
        for ($i = 0; $i < $length; $i++) {
            $out .= random_int(0, 9);
        }

        return $out;
    }

    /** A random version-4 UUID in lower case. */
    private static function randomUuid(): string
    {
        $hex = static function (int $count): string {
            $out = '';
            for ($i = 0; $i < $count; $i++) {
                $out .= dechex(random_int(0, 15));
            }

            return $out;
        };
        $variant = '89ab'[random_int(0, 3)];

        return $hex(8) . '-' . $hex(4) . '-4' . $hex(3) . '-' . $variant . $hex(3) . '-' . $hex(12);
    }

    /** PIX keys are not digit-only; keep the trimmed value verbatim. */
    protected function sanitize(string $value): string
    {
        return trim($value);
    }

    protected function doValidate(): ?ReasonCode
    {
        $value = $this->sanitize($this->raw());
        $type = self::detectType($value);

        return match ($type) {
            'cpf' => (new CPFValidation($value))->validate()->valid ? null : ReasonCode::BadCheckDigit,
            'cnpj' => (new CNPJValidation($value))->validate()->valid ? null : ReasonCode::BadCheckDigit,
            'email', 'phone', 'evp' => null,
            default => ReasonCode::InvalidFormat,
        };
    }

    /**
     * Classifies the key by shape. Order matters: '+' and '@' are unambiguous;
     * a UUID is checked before digit-only so it never falls through; then the
     * digit-only CPF (11) / CNPJ (14) lengths.
     *
     * @return 'cpf'|'cnpj'|'email'|'phone'|'evp'|null
     */
    private static function detectType(string $value): ?string
    {
        if ($value === '') {
            return null;
        }
        if ($value[0] === '+') {
            return preg_match(self::PHONE, $value) === 1 ? 'phone' : null;
        }
        if (str_contains($value, '@')) {
            return (strlen($value) <= 77 && preg_match(self::EMAIL, $value) === 1) ? 'email' : null;
        }
        if (preg_match(self::EVP, $value) === 1) {
            return 'evp';
        }
        if (preg_match('/^\d{11}$/', $value) === 1) {
            return 'cpf';
        }
        if (preg_match('/^\d{14}$/', $value) === 1) {
            return 'cnpj';
        }

        return null;
    }

    /** The detected key type (null when the key is invalid). */
    protected function extractMeta(string $normalized): DocumentMeta
    {
        return new DocumentMeta(keyType: self::detectType($normalized));
    }
}
