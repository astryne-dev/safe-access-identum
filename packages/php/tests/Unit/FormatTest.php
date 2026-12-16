<?php

declare(strict_types=1);

use SafeAccess\Identum\Identum;

describe('format() applies the canonical mask; strip() removes it', function () {

    it('CPF', function () {
        expect(Identum::cpf('52998224725')->format())->toBe('529.982.247-25');
        expect(Identum::cpf('529.982.247-25')->strip())->toBe('52998224725');
    });

    it('CNPJ (numeric and alphanumeric)', function () {
        expect(Identum::cnpj('84773274000103')->format())->toBe('84.773.274/0001-03');
        expect(Identum::cnpj('A0000000000032')->format())->toBe('A0.000.000/0000-32');
        expect(Identum::cnpj('84.773.274/0001-03')->strip())->toBe('84773274000103');
    });

    it('CEP', function () {
        expect(Identum::cep('78000000')->format())->toBe('78000-000');
        expect(Identum::cep('78000-000')->strip())->toBe('78000000');
    });

    it('PIS', function () {
        expect(Identum::pis('32995061589')->format())->toBe('329.95061.58-9');
    });

    it('CNS', function () {
        expect(Identum::cns('100000000060018')->format())->toBe('100 0000 0006 0018');
    });

    it('is best-effort: returns the stripped value when it does not fit the mask', function () {
        expect(Identum::cpf('529')->format())->toBe('529');
        expect(Identum::cep('780')->format())->toBe('780');
    });

    it('Cartão: groups of four, 4-6-5 for Amex and 4-6-4 for Diners', function () {
        expect(Identum::cartao('4111111111111111')->format())->toBe('4111 1111 1111 1111');
        expect(Identum::cartao('4111-1111-1111-1111')->format())->toBe('4111 1111 1111 1111');
        expect(Identum::cartao('378282246310005')->format())->toBe('3782 822463 10005');
        expect(Identum::cartao('341111111111111')->format())->toBe('3411 111111 11111');
        expect(Identum::cartao('30569309025904')->format())->toBe('3056 930902 5904');
        expect(Identum::cartao('36111111111111')->format())->toBe('3611 111111 1111');
        expect(Identum::cartao('38111111111111')->format())->toBe('3811 111111 1111');
        expect(Identum::cartao('35111111111111')->format())->toBe('3511 1111 1111 11');
        expect(Identum::cartao('3711111111111111')->format())->toBe('3711 1111 1111 1111');
        expect(Identum::cartao('3411111111111111')->format())->toBe('3411 1111 1111 1111');
        expect(Identum::cartao('9341111111111111')->format())->toBe('9341 1111 1111 1111');
        expect(Identum::cartao('411111111111111')->format())->toBe('4111 1111 1111 111');
        expect(Identum::cartao('4222222222222')->format())->toBe('4222 2222 2222 2');
        expect(Identum::cartao('123456789012')->format())->toBe('1234 5678 9012');
        expect(Identum::cartao('1234567890123456789')->format())->toBe('1234 5678 9012 3456 789');
        expect(Identum::cartao('12345678901')->format())->toBe('12345678901');
        expect(Identum::cartao('12345678901234567890')->format())->toBe('12345678901234567890');
        expect(Identum::cartao('4111 1111 1111 1111')->strip())->toBe('4111111111111111');
    });

    it('documents without a canonical mask return the stripped value unchanged', function () {
        // Plate keeps its 7-char layout; CNH/RENAVAM/Voter have no separator.
        expect(Identum::placa('ABC1D23')->format())->toBe('ABC1D23');
        expect(Identum::cnh('22522791508')->format())->toBe('22522791508');
        expect(Identum::renavam('60390908553')->format())->toBe('60390908553');
        expect(Identum::tituloEleitor('123456781295')->format())->toBe('123456781295');
    });
});
