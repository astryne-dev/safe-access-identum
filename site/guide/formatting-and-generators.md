# Format, strip and generate

## `format()` and `strip()`

`strip()` returns the canonical value with every mask character removed. `format()` applies the document's canonical mask.

::: code-group

```php [PHP]
Identum::cpf('52998224725')->format();          // '529.982.247-25'
Identum::cpf('529.982.247-25')->strip();        // '52998224725'
Identum::cnpj('84773274000103')->format();      // '84.773.274/0001-03'
Identum::cep('78000000')->format();             // '78000-000'
Identum::cns('100000000060018')->format();      // '100 0000 0006 0018'
Identum::cartao('378282246310005')->format();   // '3782 822463 10005'
```

```ts [TypeScript]
Identum.cpf('52998224725').format(); // '529.982.247-25'
Identum.cpf('529.982.247-25').strip(); // '52998224725'
Identum.cnpj('84773274000103').format(); // '84.773.274/0001-03'
Identum.cep('78000000').format(); // '78000-000'
Identum.cns('100000000060018').format(); // '100 0000 0006 0018'
Identum.cartao('378282246310005').format(); // '3782 822463 10005'
```

:::

Both are presentation helpers and do not validate. When a value does not fit its mask, for example because it has the wrong length, `format()` returns the stripped value unchanged instead of throwing. Documents without a canonical mask return the stripped value. [Supported documents](./documents) lists the mask of each one.

`raw()` gives back the input exactly as you passed it.

## Generators

The facade has a generator for every document. Every generated value passes its own validator, which makes them handy for test fixtures and seed data.

| Facade method             | Mask option |
| ------------------------- | ----------- |
| `generateCpf()`           | yes         |
| `generateCnpj()`          | yes         |
| `generateCnh()`           | no          |
| `generateCep()`           | yes         |
| `generateCns()`           | yes         |
| `generatePis()`           | yes         |
| `generateIe(state)`       | no          |
| `generateRenavam()`       | no          |
| `generatePlaca()`         | no          |
| `generateTituloEleitor()` | no          |
| `generateCartao(brand)`   | yes         |
| `generatePix(type)`       | no          |
| `generateCertidao()`      | no          |

Values come unmasked by default. Where a mask exists, pass `formatted: true` in PHP or `true` in TypeScript:

::: code-group

```php [PHP]
use SafeAccess\Identum\Assets\IE\StateEnum;

Identum::generateCpf();                  // e.g. '76502099010'
Identum::generateCnpj(formatted: true);  // e.g. '12.345.678/0001-95'
Identum::generateIe(StateEnum::MG);      // a valid 13-digit MG registration
Identum::generateIe('mt');               // states take the same forms as in ie()
```

```ts [TypeScript]
import { StateEnum } from '@safeaccess/identum';

Identum.generateCpf(); // e.g. '76502099010'
Identum.generateCnpj(true); // e.g. '12.345.678/0001-95'
Identum.generateIe(StateEnum.MG); // a valid 13-digit MG registration
Identum.generateIe('mt'); // states take the same forms as in ie()
```

:::

The same generators are available as a static `generate()` method on each validator class, such as `CPFValidation.generate()`.

### Cards, PIX keys and certificates

`generateCartao()` takes the brand, `'visa'` by default, or `'mastercard'`, `'amex'`, `'elo'` or `'hipercard'`. It returns a number that passes Luhn and whose first digits are detected as that brand. `generatePix()` takes the key type, `'evp'` by default (a random UUID), or `'cpf'`, `'cnpj'`, `'email'` (an address at `example.com`) or `'phone'` (a `+55` mobile number). `generateCertidao()` returns a 32-digit certificate number. An unknown brand or key type throws `InvalidArgumentException` in PHP and `RangeError` in TypeScript.

::: code-group

```php [PHP]
Identum::generateCartao();                          // e.g. '4927872865282978'
Identum::generateCartao('amex', formatted: true);   // e.g. '3770 579702 77849'
Identum::generatePix('email');                      // e.g. 'pix43688711@example.com'
Identum::generateCertidao();                        // 32 digits
```

```ts [TypeScript]
Identum.generateCartao(); // e.g. '4927872865282978'
Identum.generateCartao('amex', true); // e.g. '3770 579702 77849'
Identum.generatePix('email'); // e.g. 'pix43688711@example.com'
Identum.generateCertidao(); // 32 digits
```

:::

These are test fixtures. A generated card, key or certificate is well-formed and is not a real card, a registered key or an issued record.

::: tip Generated values are random
Two calls rarely return the same value, so assert that a generated number validates instead of comparing it with a fixed one. The generators are meant for fixtures and are not a cryptographic source.
:::
