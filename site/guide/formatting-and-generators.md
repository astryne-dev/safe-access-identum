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
```

```ts [TypeScript]
Identum.cpf('52998224725').format(); // '529.982.247-25'
Identum.cpf('529.982.247-25').strip(); // '52998224725'
Identum.cnpj('84773274000103').format(); // '84.773.274/0001-03'
Identum.cep('78000000').format(); // '78000-000'
Identum.cns('100000000060018').format(); // '100 0000 0006 0018'
```

:::

Both are presentation helpers and do not validate. When a value does not fit its mask, for example because it has the wrong length, `format()` returns the stripped value unchanged instead of throwing. Documents without a canonical mask return the stripped value. [Supported documents](./documents) lists the mask of each one.

`raw()` gives back the input exactly as you passed it.

## Generators

The facade has a generator for most documents. Every generated value passes its own validator, which makes them handy for test fixtures and seed data.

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

Values come unmasked by default. Where a mask exists, pass `formatted: true` in PHP or `true` in TypeScript:

::: code-group

```php [PHP]
use SafeAccess\Identum\Assets\IE\StateEnum;

Identum::generateCpf();                  // e.g. '76502099010'
Identum::generateCnpj(formatted: true);  // e.g. '12.345.678/0001-95'
Identum::generateIe(StateEnum::MG);      // a valid 13-digit MG registration
```

```ts [TypeScript]
import { StateEnum } from '@safeaccess/identum';

Identum.generateCpf(); // e.g. '76502099010'
Identum.generateCnpj(true); // e.g. '12.345.678/0001-95'
Identum.generateIe(StateEnum.MG); // a valid 13-digit MG registration
```

:::

The same generators are available as a static `generate()` method on each validator class, such as `CPFValidation.generate()`.

::: tip Generated values are random
Two calls rarely return the same value, so assert that a generated number validates instead of comparing it with a fixed one. The generators are meant for fixtures and are not a cryptographic source.
:::
