<?php

declare(strict_types=1);

namespace SafeAccess\Identum\Assets\Cartao;

use SafeAccess\Identum\Contracts\AbstractValidatableDocument;
use SafeAccess\Identum\Contracts\DocumentMeta;
use SafeAccess\Identum\Contracts\ReasonCode;

/**
 * Validates payment card numbers via the Luhn algorithm (Mod-10, ISO/IEC 7812).
 *
 * Validation is integrity-only: it proves the number is well-formed and passes
 * the check digit — it does NOT prove the card exists, is active, or is issued.
 * The {@see DocumentMeta::$brand} is a best-effort BIN heuristic ({@see BRAND_RULES})
 * that can drift as issuers change ranges; do not rely on it for authorization.
 *
 * @api
 */
final class CartaoValidation extends AbstractValidatableDocument
{
    /**
     * Brand detection by BIN, evaluated in order. Elo/Hipercard are listed before
     * Visa/Mastercard/Amex because their ranges start with 4/5/6 and would
     * otherwise be shadowed. Each rule is [brand, list of regex over the digits].
     *
     * @var list<array{string, list<string>}>
     */
    private const BRAND_RULES = [
        ['elo', [
            '/^(401178|401179|431274|438935|451416|457393|457631|457632|504175)/',
            '/^(627780|636297|636368)/',
            '/^(506699|5067[0-6]\d|50677[0-8])/',
            '/^(509\d{3})/',
            '/^(65003[1-3]|65003[5-9]|6500[45]\d|65005[01])/',
            '/^(65040[5-9]|6504[1-3]\d|65048[5-9]|65049\d|6505[0-2]\d|65053[0-8])/',
            '/^(65054[1-9]|6505[5-8]\d|65059[0-8]|6507[0-6]\d|65077[0-8]|65081[0-9]|6508[2-8]\d)/',
            '/^(65165[2-9]|6516[6-7]\d|65500\d|6550[1-4]\d|65505[0-8])/',
        ]],
        ['hipercard', [
            '/^(384100|384140|384160|606282|637095|637568|637599|637609|637612)/',
        ]],
        ['amex', ['/^3[47]/']],
        ['visa', ['/^4/']],
        ['mastercard', ['/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/']],
    ];

    /**
     * Generator layout per brand: BIN prefixes and the total length. The prefixes
     * are picked so the BIN rules above always detect the intended brand (no Visa
     * prefix overlaps an Elo range, and no prefix is a single repeated digit).
     *
     * @var array<string, array{list<string>, int}>
     */
    private const GENERATE_BRANDS = [
        'visa' => [['47', '48', '49'], 16],
        'mastercard' => [['51', '52', '53', '54'], 16],
        'amex' => [['34', '37'], 15],
        'elo' => [['636368', '504175', '627780'], 16],
        'hipercard' => [['606282', '637095'], 16],
    ];

    protected function documentName(): string
    {
        return 'cartao';
    }

    /**
     * Generates a test card number that passes Luhn and whose BIN is detected
     * as $brand (unmasked by default). For fixtures only: it is not a real card.
     *
     * @param 'visa'|'mastercard'|'amex'|'elo'|'hipercard' $brand
     *
     * @throws \InvalidArgumentException When $brand is not one of the supported brands.
     */
    public static function generate(string $brand = 'visa', bool $formatted = false): string
    {
        if (!array_key_exists($brand, self::GENERATE_BRANDS)) {
            throw new \InvalidArgumentException("Unknown card brand: {$brand}");
        }

        [$prefixes, $length] = self::GENERATE_BRANDS[$brand];
        $body = $prefixes[random_int(0, count($prefixes) - 1)];
        for ($i = strlen($body); $i < $length - 1; $i++) {
            $body .= random_int(0, 9);
        }
        $value = $body . self::luhnDigit($body);

        return $formatted ? (new self($value))->format() : $value;
    }

    /** The check digit that makes $body followed by it pass Luhn. */
    private static function luhnDigit(string $body): int
    {
        return (10 - (self::luhnSum($body, true) % 10)) % 10;
    }

    protected function doValidate(): ?ReasonCode
    {
        $digits = $this->sanitize($this->raw());

        // ISO/IEC 7812 allows 8–19 digits.
        $len = strlen($digits);
        if ($len < 8 || $len > 19) {
            return ReasonCode::WrongLength;
        }

        // Reject single-digit sequences (e.g. all zeros) — they pass Luhn but are
        // never real PANs, consistent with the other document validators.
        if (preg_match('/^(\d)\1*$/', $digits) === 1) {
            return ReasonCode::KnownInvalid;
        }

        return self::luhnValid($digits) ? null : ReasonCode::BadCheckDigit;
    }

    /** Standard Luhn (Mod-10): double every 2nd digit from the right, sum, % 10 == 0. */
    private static function luhnValid(string $digits): bool
    {
        return self::luhnSum($digits, false) % 10 === 0;
    }

    /**
     * Luhn weighted sum from the rightmost digit. $doubleFirst is true when the
     * check digit is not part of $digits yet (it would be the undoubled one).
     */
    private static function luhnSum(string $digits, bool $doubleFirst): int
    {
        $sum = 0;
        $double = $doubleFirst;
        for ($i = strlen($digits) - 1; $i >= 0; $i--) {
            $d = (int) $digits[$i];
            if ($double) {
                $d *= 2;
                if ($d > 9) {
                    $d -= 9;
                }
            }
            $sum += $d;
            $double = !$double;
        }

        return $sum;
    }

    /**
     * Groups the digits the way they are printed on the card: 4-6-5 for a
     * 15-digit American Express (34/37), 4-6-4 for a 14-digit Diners Club
     * (30/36/38), and groups of four for anything else from 12 to 19 digits.
     * Shorter values are returned unchanged.
     */
    protected function mask(string $stripped): string
    {
        if (preg_match('/^(?:3[47]\d{13}|3[068]\d{12})$/', $stripped) === 1) {
            return substr($stripped, 0, 4) . ' ' . substr($stripped, 4, 6) . ' ' . substr($stripped, 10);
        }

        if (preg_match('/^\d{12,19}$/', $stripped) === 1) {
            return implode(' ', str_split($stripped, 4));
        }

        return $stripped;
    }

    /** Best-effort card brand inferred from the BIN. */
    protected function extractMeta(string $normalized): DocumentMeta
    {
        foreach (self::BRAND_RULES as [$brand, $patterns]) {
            foreach ($patterns as $pattern) {
                if (preg_match($pattern, $normalized) === 1) {
                    return new DocumentMeta(brand: $brand);
                }
            }
        }

        return new DocumentMeta(brand: null);
    }
}
