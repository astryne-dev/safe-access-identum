<?php

declare(strict_types=1);

use SafeAccess\Identum\Assets\IE\StateEnum;
use SafeAccess\Identum\Exceptions\InvalidStateRuleException;
use SafeAccess\Identum\Identum;

/*
 * generate() is non-deterministic, so it is verified by a property:
 * every generated value must pass the matching validator (isValid()).
 */

describe('Identum generators produce valid documents', function () {

    $simple = [
        'CPF' => ['generateCpf', 'cpf'],
        'CNPJ' => ['generateCnpj', 'cnpj'],
        'CNH' => ['generateCnh', 'cnh'],
        'CEP' => ['generateCep', 'cep'],
        'CNS' => ['generateCns', 'cns'],
        'PIS' => ['generatePis', 'pis'],
        'RENAVAM' => ['generateRenavam', 'renavam'],
        'Plate' => ['generatePlaca', 'placa'],
        'Voter Title' => ['generateTituloEleitor', 'tituloEleitor'],
    ];

    foreach ($simple as $label => [$gen, $val]) {
        // 300 samples, not 50: several generators have a `remainder === 10 -> 0`
        // arm that only executes for ~1 in 11 draws. At 50 samples that line went
        // uncovered on roughly 1 run in 120, failing the --min=100 coverage gate
        // for reasons unrelated to the change under test.
        it("generates valid {$label} values (300 samples)", function () use ($gen, $val) {
            for ($i = 0; $i < 300; $i++) {
                $value = Identum::$gen();
                expect(Identum::$val($value)->isValid())->toBeTrue();
            }
        });
    }

    it('generates a valid IE for every state (5 samples each)', function () {
        foreach (StateEnum::cases() as $state) {
            for ($i = 0; $i < 5; $i++) {
                $value = Identum::generateIe($state);
                expect(Identum::ie($value, $state)->isValid())->toBeTrue();
            }
        }
    });

    it('accepts a raw IBGE code in generateIe()', function () {
        $value = Identum::generateIe(StateEnum::SP->value);
        expect(Identum::ie($value, StateEnum::SP)->isValid())->toBeTrue();
    });

    it('throws for an unknown state in generateIe()', function () {
        expect(fn () => Identum::generateIe(0))->toThrow(InvalidStateRuleException::class);
    });

    it('honors the formatted flag where a mask exists', function () {
        expect(Identum::generateCpf(true))->toMatch('/^\d{3}\.\d{3}\.\d{3}-\d{2}$/');
        expect(Identum::generateCnpj(true))->toMatch('#^\d{2}\.\d{3}\.\d{3}/\d{4}-\d{2}$#');
        expect(Identum::generateCep(true))->toMatch('/^\d{5}-\d{3}$/');
        expect(Identum::generatePis(true))->toMatch('/^\d{3}\.\d{5}\.\d{2}-\d$/');
        expect(Identum::generateCns(true))->toMatch('/^\d{3} \d{4} \d{4} \d{4}$/');
    });

    it('generates unmasked by default', function () {
        expect(Identum::generateCpf())->toMatch('/^\d{11}$/');
        expect(Identum::generateCnpj())->toMatch('/^\d{14}$/');
    });

    describe('cartão', function () {
        foreach (['visa', 'mastercard', 'amex', 'elo', 'hipercard'] as $brand) {
            it("generates {$brand} numbers detected as {$brand} (50 samples)", function () use ($brand) {
                for ($i = 0; $i < 50; $i++) {
                    $result = Identum::cartao(Identum::generateCartao($brand))->validate();
                    expect($result->valid)->toBeTrue();
                    expect($result->meta?->brand)->toBe($brand);
                }
            });
        }

        it('generates Visa by default, unmasked', function () {
            $value = Identum::generateCartao();
            expect($value)->toMatch('/^4[789]\d{14}$/');
            expect(Identum::cartao($value)->validate()->meta?->brand)->toBe('visa');
        });

        it('uses every BIN prefix of the brand, at the brand length', function () {
            $expected = [
                'visa' => [['47', '48', '49'], 16],
                'mastercard' => [['51', '52', '53', '54'], 16],
                'amex' => [['34', '37'], 15],
                'elo' => [['504175', '627780', '636368'], 16],
                'hipercard' => [['606282', '637095'], 16],
            ];

            foreach ($expected as $brand => [$prefixes, $length]) {
                $seen = [];
                for ($i = 0; $i < 300; $i++) {
                    $value = Identum::generateCartao($brand);
                    expect(strlen($value))->toBe($length);
                    $match = $value;
                    foreach ($prefixes as $prefix) {
                        if (str_starts_with($value, $prefix)) {
                            $match = $prefix;
                        }
                    }
                    $seen[$match] = true;
                }
                $keys = array_map('strval', array_keys($seen));
                sort($keys);
                expect($keys)->toBe($prefixes);
            }
        });

        it('computes the check digit for every possible remainder', function () {
            $digits = [];
            for ($i = 0; $i < 400; $i++) {
                $digits[substr(Identum::generateCartao(), -1)] = true;
            }
            expect(count($digits))->toBe(10);
        });

        it('honors the formatted flag', function () {
            expect(Identum::generateCartao('visa', true))->toMatch('/^\d{4} \d{4} \d{4} \d{4}$/');
            expect(Identum::generateCartao('amex', true))->toMatch('/^3[47]\d{2} \d{6} \d{5}$/');
        });

        it('throws an InvalidArgumentException for an unknown brand', function () {
            expect(fn () => Identum::generateCartao('discover'))
                ->toThrow(InvalidArgumentException::class, 'Unknown card brand: discover');
        });
    });

    describe('PIX', function () {
        foreach (['cpf', 'cnpj', 'email', 'phone', 'evp'] as $type) {
            it("generates valid {$type} keys detected as {$type} (50 samples)", function () use ($type) {
                for ($i = 0; $i < 50; $i++) {
                    $result = Identum::pix(Identum::generatePix($type))->validate();
                    expect($result->valid)->toBeTrue();
                    expect($result->meta?->keyType)->toBe($type);
                }
            });
        }

        it('generates a lower-case version-4 UUID by default', function () {
            for ($i = 0; $i < 50; $i++) {
                expect(Identum::generatePix())
                    ->toMatch('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/');
            }
        });

        it('uses the documented shapes', function () {
            expect(Identum::generatePix('cpf'))->toMatch('/^\d{11}$/');
            expect(Identum::generatePix('cnpj'))->toMatch('/^\d{14}$/');
            expect(Identum::generatePix('email'))->toMatch('/^pix\d{8}@example\.com$/');
            expect(Identum::generatePix('phone'))->toMatch('/^\+55[1-9]{2}9\d{8}$/');
        });

        it('uses every real area code (DDD) and no other in phone keys', function () {
            $seen = [];
            for ($i = 0; $i < 2000; $i++) {
                $seen[substr(Identum::generatePix('phone'), 3, 2)] = true;
            }
            $codes = array_map('strval', array_keys($seen));
            sort($codes);

            expect($codes)->toBe(explode(' ', '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'));
        });

        it('covers every UUID variant digit', function () {
            $variants = [];
            for ($i = 0; $i < 400; $i++) {
                $variants[Identum::generatePix('evp')[19]] = true;
            }
            $keys = array_map('strval', array_keys($variants));
            sort($keys);
            expect($keys)->toBe(['8', '9', 'a', 'b']);
        });

        it('throws an InvalidArgumentException for an unknown type', function () {
            expect(fn () => Identum::generatePix('iban'))
                ->toThrow(InvalidArgumentException::class, 'Unknown PIX key type: iban');
        });
    });

    describe('certidão', function () {
        it('generates valid matrículas (50 samples)', function () {
            for ($i = 0; $i < 50; $i++) {
                expect(Identum::certidao(Identum::generateCertidao())->isValid())->toBeTrue();
            }
        });

        it('uses acervo 01, RCPN 55, a year from 1976 to 2025 and a known book type', function () {
            for ($i = 0; $i < 50; $i++) {
                $value = Identum::generateCertidao();
                expect($value)->toMatch('/^\d{6}0155(19[7-9]\d|20[0-2]\d)[123457]\d{17}$/');
                $year = (int) substr($value, 10, 4);
                expect($year)->toBeGreaterThanOrEqual(1976);
                expect($year)->toBeLessThanOrEqual(2025);
                expect(Identum::certidao($value)->validate()->meta?->type)->not->toBeNull();
            }
        });
    });
});
