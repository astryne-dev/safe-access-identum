# Validation results

Every validator exposes the same three ways to check a value:

| Method             | Returns            | Use it when                                                |
| ------------------ | ------------------ | ---------------------------------------------------------- |
| `isValid()`        | boolean            | You only need a yes or no.                                 |
| `validate()`       | `ValidationResult` | You want the reason, the normalized value or the metadata. |
| `validateOrFail()` | nothing            | You want an exception when the value fails.                |

## The result object

`validate()` always returns an object with four fields:

```ts
{
    valid: boolean; // did the value pass?
    reason: ReasonCode | null; // why it failed, null when valid
    normalized: string; // the sanitized canonical value, valid or not
    meta: DocumentMeta | null; // offline metadata, null when there is none
}
```

::: code-group

```php [PHP]
$result = Identum::cpf('529.982.247-25')->validate();

$result->valid;        // true
$result->reason;       // null
$result->normalized;   // '52998224725'
$result->meta?->uf;    // 'ES-RJ', the fiscal region of the 9th digit
```

```ts [TypeScript]
const result = Identum.cpf('529.982.247-25').validate();

result.valid; // true
result.reason; // null
result.normalized; // '52998224725'
result.meta?.uf; // 'ES-RJ', the fiscal region of the 9th digit
```

:::

::: warning The result object is always truthy
`if (validator.validate())` is always true, because an object is truthy in both languages. Use `isValid()` for a boolean check.
:::

## Reason codes

When a value fails, `reason` holds one stable `snake_case` code. The codes never change between releases and are the same in both packages, so they work well as translation keys.

| Code              | Meaning                                                         |
| ----------------- | --------------------------------------------------------------- |
| `invalid_format`  | Wrong characters or shape, such as letters where digits belong. |
| `wrong_length`    | Right kind of characters, wrong number of them.                 |
| `bad_check_digit` | Shape and length are fine, but the check digits do not verify.  |
| `unknown_uf`      | The state passed to an IE validator is not a Brazilian state.   |
| `known_invalid`   | A sequence that is never issued, such as `111.111.111-11`.      |
| `denied`          | The value is on the [deny list](#allow-and-deny-lists).         |

In TypeScript, a value that is not a string, such as `null`, `undefined`, a number or an object, fails with `invalid_format` instead of throwing, so a form body or parsed JSON can be passed in as it is. In PHP the `string` parameter type rejects such values before the library runs.

When more than one could apply, the validator reports the first in this order: `invalid_format`, `wrong_length`, `bad_check_digit`, `unknown_uf`, `known_invalid`, `denied`.

In PHP `reason` is the `SafeAccess\Identum\Contracts\ReasonCode` enum, whose `->value` is the code. In TypeScript it is the string itself, and the `ReasonCode` constant gives you named references such as `ReasonCode.BadCheckDigit`.

::: code-group

```php [PHP]
Identum::cpf('529.982.247-24')->validate()->reason; // ReasonCode::BadCheckDigit
Identum::cpf('123')->validate()->reason;            // ReasonCode::WrongLength
Identum::cpf('111.111.111-11')->validate()->reason; // ReasonCode::KnownInvalid
```

```ts [TypeScript]
Identum.cpf('529.982.247-24').validate().reason; // 'bad_check_digit'
Identum.cpf('123').validate().reason; // 'wrong_length'
Identum.cpf('111.111.111-11').validate().reason; // 'known_invalid'
```

:::

## Metadata

`meta` is filled only for a valid value, and only for documents that carry information in the number itself. It always has the same seven fields, and the ones that do not apply are `null`, so it serializes the same way in both languages.

| Field            | Documents        | Example values                                             |
| ---------------- | ---------------- | ---------------------------------------------------------- |
| `uf`             | CPF, IE          | `'SP'`, or a fiscal region such as `'ES-RJ'` for CPF       |
| `type`           | CNS, certificate | `'definitive'`, `'provisional'`, `'birth'`, `'marriage'`   |
| `brand`          | Payment card     | `'visa'`, `'mastercard'`, `'amex'`, `'elo'`, `'hipercard'` |
| `keyType`        | PIX key          | `'cpf'`, `'cnpj'`, `'email'`, `'phone'`, `'evp'`           |
| `isMatriz`       | CNPJ             | `true` for a headquarters, `false` for a branch            |
| `isAlphanumeric` | CNPJ             | `true` for the alphanumeric format                         |
| `pattern`        | Plate            | `'mercosul'`                                               |

[Supported documents](./documents) lists what each validator extracts.

## Throwing on failure

`validateOrFail()` returns nothing when the value is valid and throws `ValidationException` when it is not. The exception carries the document alias, the reason and the normalized value, and its message is `"<document>: <reason>"`.

::: code-group

```php [PHP]
use SafeAccess\Identum\Exceptions\ValidationException;

try {
    Identum::cpf('000.000.000-00')->validateOrFail();
} catch (ValidationException $e) {
    $e->document;   // 'cpf'
    $e->reason;     // ReasonCode::KnownInvalid
    $e->normalized; // '00000000000'
    $e->getMessage(); // 'cpf: known_invalid'
}
```

```ts [TypeScript]
import { ValidationException } from '@safeaccess/identum';

try {
    Identum.cpf('000.000.000-00').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.document; // 'cpf'
        e.reason; // 'known_invalid'
        e.normalized; // '00000000000'
        e.message; // 'cpf: known_invalid'
    }
}
```

:::

An IE validator built with a state that does not exist throws `InvalidStateRuleException`, a subclass of `ValidationException` with the reason `unknown_uf`, as soon as it is constructed.

## Allow and deny lists

`allowList()` force-accepts values and `denyList()` force-rejects them, whatever their check digits say. Both are fluent, so chain them before `validate()` or `isValid()`.

::: code-group

```php [PHP]
Identum::cpf('529.982.247-25')->denyList(['52998224725'])->isValid();     // false
Identum::cpf('000.000.000-00')->allowList(['000.000.000-00'])->isValid(); // true
```

```ts [TypeScript]
Identum.cpf('529.982.247-25').denyList(['52998224725']).isValid(); // false
Identum.cpf('000.000.000-00').allowList(['000.000.000-00']).isValid(); // true
```

:::

- **Matching ignores masks.** The input and every list entry go through the same sanitization, so `'529.982.247-25'` matches an entry of `'52998224725'`.
- **The allow list wins.** A value on both lists is accepted.
- **A denied value** fails with the reason `denied`.

`blacklist()` and `whitelist()` still work as deprecated aliases of `denyList()` and `allowList()`. They will be removed in a later breaking release.
