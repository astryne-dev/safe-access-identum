# Supported documents

Every document has a factory on the facade, named by its alias, and a class you can instantiate directly. The class names are the same in PHP and TypeScript.

| Document                   | Alias           | Class                     | Length              | `format()` mask       | Metadata                     |
| -------------------------- | --------------- | ------------------------- | ------------------- | --------------------- | ---------------------------- |
| CPF                        | `cpf`           | `CPFValidation`           | 11 digits           | `529.982.247-25`      | `uf` (fiscal region)         |
| CNPJ                       | `cnpj`          | `CNPJValidation`          | 14 characters       | `84.773.274/0001-03`  | `isMatriz`, `isAlphanumeric` |
| CNH                        | `cnh`           | `CNHValidation`           | 11 digits           | none                  | none                         |
| CEP                        | `cep`           | `CEPValidation`           | 8 digits            | `78000-000`           | none                         |
| CNS                        | `cns`           | `CNSValidation`           | 15 digits           | `100 0000 0006 0018`  | `type`                       |
| PIS/PASEP                  | `pis`           | `PISValidation`           | 11 digits           | `329.95061.58-9`      | none                         |
| IE (state registration)    | `ie`            | `IEValidation`            | varies by state     | none                  | `uf`                         |
| RENAVAM                    | `renavam`       | `RenavamValidation`       | 11 digits           | none                  | none                         |
| Mercosul plate             | `placa`         | `PlateMercosulValidation` | 7 characters        | none                  | `pattern`                    |
| Voter title                | `tituloEleitor` | `VoterTitleValidation`    | 12 digits           | none                  | none                         |
| Payment card               | `cartao`        | `CartaoValidation`        | 8 to 19 digits      | `4111 1111 1111 1111` | `brand`                      |
| PIX key                    | `pix`           | `PixValidation`           | depends on key type | none                  | `keyType`                    |
| Civil-registry certificate | `certidao`      | `CertidaoValidation`      | 32 digits           | none                  | `type`                       |

All checks run offline, from the number itself. None of them proves that a document was actually issued to someone.

## CPF

Two Mod-11 check digits. Sequences of one repeated digit, such as `111.111.111-11`, fail with `known_invalid`.

`meta.uf` is the fiscal region encoded in the 9th digit. Some regions cover several states, so the value can be a group:

| 9th digit | `meta.uf`           | 9th digit | `meta.uf` |
| --------- | ------------------- | --------- | --------- |
| 0         | `RS`                | 5         | `BA-SE`   |
| 1         | `DF-GO-MS-MT-TO`    | 6         | `MG`      |
| 2         | `AC-AM-AP-PA-RO-RR` | 7         | `ES-RJ`   |
| 3         | `CE-MA-PI`          | 8         | `SP`      |
| 4         | `AL-PB-PE-RN`       | 9         | `PR-SC`   |

## CNPJ, including the alphanumeric format

The validator accepts both the numeric CNPJ and the alphanumeric format that the Receita Federal introduces in 2026, where the first 12 characters may be letters.

::: code-group

```php [PHP]
Identum::cnpj('84.773.274/0001-03')->isValid(); // true
Identum::cnpj('A0000000000032')->isValid();     // true, alphanumeric
```

```ts [TypeScript]
Identum.cnpj('84.773.274/0001-03').isValid(); // true
Identum.cnpj('A0000000000032').isValid(); // true, alphanumeric
```

:::

`meta.isMatriz` is `true` when the branch number is `0001`, the headquarters. `meta.isAlphanumeric` tells which format the value uses.

## CNH

The driver's licence number, with two check digits following the DENATRAN rules.

## CEP

The postal code is checked for **length only**: 8 digits. Ranges and localities change as the postal service assigns new ones, so checking whether a CEP exists is left to your application or an address lookup.

## CNS

The national health card. `meta.type` is `'definitive'` for numbers that start with 1 or 2 and `'provisional'` for the others.

## PIS/PASEP

One Mod-11 check digit. Sequences of one repeated digit fail with `known_invalid`.

## IE: all 27 states

The state registration follows a different algorithm in every state, so the validator takes the state as a second argument. Pass a `StateEnum` case, the UF abbreviation in any case (`'SP'`, `'sp'`), or the IBGE code as a number or a string (`35`, `'35'`).

::: code-group

```php [PHP]
use SafeAccess\Identum\Assets\IE\StateEnum;

Identum::ie('343.173.196.450', StateEnum::SP)->isValid(); // true
Identum::ie('P199163724045', StateEnum::SP)->isValid();   // true, rural producer
Identum::ie('153189458', StateEnum::BA)->isValid();       // true, Mod-10 and Mod-11
Identum::ie('7908930932562', StateEnum::MG)->isValid();   // true
Identum::ie('343173196450', 'sp')->isValid();             // true, UF abbreviation
```

```ts [TypeScript]
import { StateEnum } from '@safeaccess/identum';

Identum.ie('343173196450', StateEnum.SP).isValid(); // true
Identum.ie('P199163724045', StateEnum.SP).isValid(); // true, rural producer
Identum.ie('153189458', StateEnum.BA).isValid(); // true, Mod-10 and Mod-11
Identum.ie('7908930932562', StateEnum.MG).isValid(); // true
Identum.ie('343173196450', 'sp').isValid(); // true, UF abbreviation
```

:::

`StateEnum` has one case per state, named by its abbreviation (`AC`, `AL`, `AP`, `AM`, `BA`, `CE`, `DF`, `ES`, `GO`, `MA`, `MT`, `MS`, `MG`, `PA`, `PB`, `PR`, `PE`, `PI`, `RJ`, `RN`, `RS`, `RO`, `RR`, `SC`, `SP`, `SE`, `TO`). `meta.uf` echoes the state back.

A state that does not exist throws `InvalidStateRuleException` with the reason `unknown_uf` when the validator is built.

## RENAVAM

The vehicle registry number: 11 digits and one check digit. Sequences of one repeated digit fail with `known_invalid`.

## Mercosul plate

Three letters, a digit, a letter and two digits, such as `ABC1D23`. Lowercase letters and separators are accepted and normalized, so `abc-1d23` is valid too. The pre-Mercosul layout (`ABC1234`) fails with `invalid_format`. `meta.pattern` is `'mercosul'`.

## Voter title

12 digits: an 8-digit serial, a 2-digit state code and two check digits. Sequences of one repeated digit fail with `known_invalid`.

## Payment card

The Luhn check (Mod-10, ISO/IEC 7812) on 8 to 19 digits. Numbers made of one repeated digit fail with `known_invalid`. `meta.brand` is a best-effort guess from the first digits: `visa`, `mastercard`, `amex`, `elo` or `hipercard`.

`format()` groups the digits the way they are printed on the card: 4-6-5 for a 15-digit American Express (`3782 822463 10005`), 4-6-4 for a 14-digit Diners Club, and groups of four for anything else from 12 to 19 digits. Shorter numbers come back unchanged.

::: info Scope
A card that passes only has a well-formed number. Whether it exists, is active or can be charged needs an online lookup with the issuer, which this library does not do.
:::

## PIX key

The validator accepts the five key types of the PIX directory (DICT) and reports which one it found in `meta.keyType`:

| `keyType` | Shape                                  | Example                                |
| --------- | -------------------------------------- | -------------------------------------- |
| `cpf`     | 11 digits with valid CPF check digits  | `52998224725`                          |
| `cnpj`    | 14 digits with valid CNPJ check digits | `84773274000103`                       |
| `email`   | an e-mail address, up to 77 characters | `pix@bcb.gov.br`                       |
| `phone`   | E.164: `+`, country code and number    | `+5510998765432`                       |
| `evp`     | a random key, which is a UUID          | `123e4567-e89b-12d3-a456-426614174000` |

::: info Scope
The check covers the key's format and, for CPF and CNPJ keys, the check digits. It does not query the directory to see whether the key is registered.
:::

## Civil-registry certificate

The 32-digit nationwide registration number (matrícula) of birth, marriage and death certificates, as defined by the CNJ. Two check digits use Mod-11 with a ×10 step.

`meta.type` comes from the book type in the 15th digit: `'birth'`, `'marriage'`, `'death'`, `'stillbirth'` or `'other'`.
