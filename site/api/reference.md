# API reference

The PHP and TypeScript packages expose the same API. Where the types differ, both are shown.

## The `Identum` facade

One static factory per document, each returning a validator:

| Factory                   | Returns                   |
| ------------------------- | ------------------------- |
| `cpf(document)`           | `CPFValidation`           |
| `cnpj(document)`          | `CNPJValidation`          |
| `cnh(document)`           | `CNHValidation`           |
| `cep(document)`           | `CEPValidation`           |
| `cns(document)`           | `CNSValidation`           |
| `pis(document)`           | `PISValidation`           |
| `ie(document, state)`     | `IEValidation`            |
| `renavam(document)`       | `RenavamValidation`       |
| `placa(document)`         | `PlateMercosulValidation` |
| `tituloEleitor(document)` | `VoterTitleValidation`    |
| `cartao(document)`        | `CartaoValidation`        |
| `pix(key)`                | `PixValidation`           |
| `certidao(document)`      | `CertidaoValidation`      |

And one generator per generatable document, each returning a string:

| Generator                                           | Notes                                                     |
| --------------------------------------------------- | --------------------------------------------------------- |
| `generateCpf(formatted = false)`                    |                                                           |
| `generateCnpj(formatted = false)`                   |                                                           |
| `generateCnh()`                                     |                                                           |
| `generateCep(formatted = false)`                    |                                                           |
| `generateCns(formatted = false)`                    |                                                           |
| `generatePis(formatted = false)`                    |                                                           |
| `generateIe(state)`                                 | `state` as for `ie()`                                     |
| `generateRenavam()`                                 |                                                           |
| `generatePlaca()`                                   |                                                           |
| `generateTituloEleitor()`                           |                                                           |
| `generateCartao(brand = 'visa', formatted = false)` | `brand`: `visa`, `mastercard`, `amex`, `elo`, `hipercard` |
| `generatePix(type = 'evp')`                         | `type`: `evp`, `cpf`, `cnpj`, `email`, `phone`            |
| `generateCertidao()`                                |                                                           |

In `ie()` and `generateIe()`, `state` is a `StateEnum` case, the UF abbreviation in any case, or the IBGE code as a number or a string (`StateEnum|int|string` in PHP, `StateInput` in TypeScript). Anything else throws `InvalidStateRuleException` with the reason `unknown_uf`. In TypeScript, the `CardBrand` and `PixKeyType` types list the values `generateCartao()` and `generatePix()` take.

## Validator methods

Every validator class has the same methods after construction:

| Method                | PHP return         | TypeScript return  | Description                                                      |
| --------------------- | ------------------ | ------------------ | ---------------------------------------------------------------- |
| `validate()`          | `ValidationResult` | `ValidationResult` | `{ valid, reason, normalized, meta }`                            |
| `isValid()`           | `bool`             | `boolean`          | Shortcut for `validate().valid`                                  |
| `validateOrFail()`    | `void`             | `void`             | Throws `ValidationException` when invalid                        |
| `format()`            | `string`           | `string`           | Canonical mask applied, or the stripped value if it does not fit |
| `strip()`             | `string`           | `string`           | Canonical value without mask characters                          |
| `raw()`               | `string`           | `string`           | The input exactly as given                                       |
| `denyList(string[])`  | `static`           | `this`             | Force-reject the given values                                    |
| `allowList(string[])` | `static`           | `this`             | Force-accept the given values; wins over the deny list           |
| `blacklist(string[])` | `static`           | `this`             | Deprecated alias of `denyList()`                                 |
| `whitelist(string[])` | `static`           | `this`             | Deprecated alias of `allowList()`                                |

Each class also has a static `generate()` that matches its facade generator.

## Types

### `ValidationResult`

| Field        | PHP             | TypeScript             |
| ------------ | --------------- | ---------------------- |
| `valid`      | `bool`          | `boolean`              |
| `reason`     | `?ReasonCode`   | `ReasonCode \| null`   |
| `normalized` | `string`        | `string`               |
| `meta`       | `?DocumentMeta` | `DocumentMeta \| null` |

### `DocumentMeta`

Seven fields, always present, `null` when they do not apply: `uf`, `type`, `brand`, `keyType` (strings), and `isMatriz`, `isAlphanumeric` (booleans) and `pattern` (string). See [Metadata](/guide/validation#metadata).

### `ReasonCode`

`invalid_format`, `wrong_length`, `bad_check_digit`, `unknown_uf`, `known_invalid`, `denied`. A PHP string-backed enum in `SafeAccess\Identum\Contracts`; a string union with a matching `const` object in TypeScript. See [Reason codes](/guide/validation#reason-codes).

### Exceptions

| Class                       | Thrown when                                        | Fields                             |
| --------------------------- | -------------------------------------------------- | ---------------------------------- |
| `ValidationException`       | `validateOrFail()` on an invalid value             | `document`, `reason`, `normalized` |
| `InvalidStateRuleException` | an IE validator or generator gets an unknown state | same, with `reason` `unknown_uf`   |

In PHP both live in `SafeAccess\Identum\Exceptions`. In TypeScript both are exported from the package root.

## Namespaces and imports

::: code-group

```php [PHP]
use SafeAccess\Identum\Identum;
use SafeAccess\Identum\Assets\IE\StateEnum;
use SafeAccess\Identum\Assets\CPF\CPFValidation;
use SafeAccess\Identum\Contracts\ReasonCode;
use SafeAccess\Identum\Exceptions\ValidationException;
```

```ts [TypeScript]
import {
    Identum,
    StateEnum,
    CPFValidation,
    ReasonCode,
    ValidationException,
} from '@safeaccess/identum';

// Or one validator per subpath, for smaller bundles:
import { CPFValidation } from '@safeaccess/identum/cpf';
```

:::
