# Migrating from 0.1.x

Version 0.2 reshapes the API and adds new capabilities and documents. Both packages changed in lockstep, so the same steps apply to PHP and TypeScript.

Checksums, sanitization and every document from 0.1.x are unchanged. A value that was valid in 0.1.x is still valid in 0.2.

## What changed

| 0.1.x                                    | 0.2                                                                                    | Why                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `validate(): bool`                       | `validate(): ValidationResult`, use `isValid()` for a boolean                          | The result carries the reason, normalized value and metadata |
| `validateOrFail(): true`                 | `validateOrFail(): void`, and the exception carries `document`, `reason`, `normalized` | Structured errors                                            |
| `blacklist()` / `whitelist()`            | `denyList()` / `allowList()`, with the old names kept as deprecated aliases            | Clearer names                                                |
| exception message `"cpf: input invalid"` | `"cpf: <reason>"`, such as `"cpf: bad_check_digit"`                                    | The message reflects the reason code                         |
| PHP `Identum::alias()` / `getAlias()`    | removed, use the static factories                                                      | The PHP facade now mirrors the JS one                        |
| PHP `CPFValidation::make(...)`           | `new CPFValidation(...)`                                                               | The `make()` trait was removed                               |

## The change that touches most code

`validate()` now returns an object, and an object is always truthy. Any `if` that used `validate()` as a boolean now always passes. Replace it with `isValid()`:

::: code-group

```diff [PHP]
- if (Identum::cpf($doc)->validate()) { /* ... */ }  // always true in 0.2
+ if (Identum::cpf($doc)->isValid())  { /* ... */ }
```

```diff [TypeScript]
- if (Identum.cpf(doc).validate()) { /* ... */ }  // always true in 0.2
+ if (Identum.cpf(doc).isValid())  { /* ... */ }
```

:::

## Checklist

- Replace `.validate()` used as a boolean with `.isValid()`.
- Update code that read the return value of `validateOrFail()`, which is now `void`.
- Rename `blacklist` and `whitelist` to `denyList` and `allowList`. The old names still work for now and will be removed in a later breaking release.
- If you parsed the exception message, read `$e->reason` in PHP or `e.reason` in TypeScript instead.
- In PHP, replace `::make(...)` with `new ...(...)`, and replace `Identum::alias` or `getAlias` with the static factories.
