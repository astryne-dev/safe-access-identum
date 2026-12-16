# Getting started

Safe Access Identum validates Brazilian document numbers offline, from the number itself. It ships as two packages with the same public API:

| Package                                                                    | Language         | Requirements |
| -------------------------------------------------------------------------- | ---------------- | ------------ |
| [`safeaccess/identum`](https://packagist.org/packages/safeaccess/identum)  | PHP              | PHP 8.2+     |
| [`@safeaccess/identum`](https://www.npmjs.com/package/@safeaccess/identum) | TypeScript (ESM) | Node.js 22+  |

Neither package has production dependencies.

## Install

::: code-group

```bash [PHP]
composer require safeaccess/identum
```

```bash [npm]
npm install @safeaccess/identum
```

:::

## Your first check

Every document has a static factory on the `Identum` facade. Input is sanitized first, so masked and unmasked values both work.

::: code-group

```php [PHP]
use SafeAccess\Identum\Identum;

Identum::cpf('529.982.247-25')->isValid();    // true
Identum::cpf('52998224725')->isValid();       // true
Identum::cpf('529.982.247-24')->isValid();    // false
```

```ts [TypeScript]
import { Identum } from '@safeaccess/identum';

Identum.cpf('529.982.247-25').isValid(); // true
Identum.cpf('52998224725').isValid(); // true
Identum.cpf('529.982.247-24').isValid(); // false
```

:::

`isValid()` is the boolean shortcut. When you need to know why a value failed, call `validate()` and read the [result object](./validation).

## The state registration (IE)

The IE rules differ per state, so the factory takes the state as a second argument:

::: code-group

```php [PHP]
use SafeAccess\Identum\Identum;
use SafeAccess\Identum\Assets\IE\StateEnum;

Identum::ie('343.173.196.450', StateEnum::SP)->isValid(); // true
Identum::ie('153189458', StateEnum::BA)->isValid();       // true
```

```ts [TypeScript]
import { Identum, StateEnum } from '@safeaccess/identum';

Identum.ie('343173196450', StateEnum.SP).isValid(); // true
Identum.ie('153189458', StateEnum.BA).isValid(); // true
```

:::

## Using a validator class directly

The facade is a convenience. Each document also has its own class, which you can instantiate yourself:

::: code-group

```php [PHP]
use SafeAccess\Identum\Assets\CPF\CPFValidation;

(new CPFValidation('529.982.247-25'))->isValid(); // true
```

```ts [TypeScript]
import { CPFValidation } from '@safeaccess/identum';

new CPFValidation('529.982.247-25').isValid(); // true
```

:::

## Smaller bundles in TypeScript

The npm package is marked `sideEffects: false` and has one subpath per document. Import from the subpath and your bundler drops every other validator:

```ts
import { CPFValidation } from '@safeaccess/identum/cpf';
```

Subpaths follow the document alias: `/cpf`, `/cnpj`, `/ie`, `/cartao`, `/pix`, `/certidao` and so on. The root import still re-exports everything.

## Next steps

- [Validation results](./validation): reason codes, metadata, exceptions and allow or deny lists.
- [Supported documents](./documents): what each validator checks and what it extracts.
- [Format, strip and generate](./formatting-and-generators): masks and test data.
- [Playground](/playground): try any document in the browser.
