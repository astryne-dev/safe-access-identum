# Changelog

## [0.3.1](https://github.com/felipesauer/safeaccess-identum/compare/js-v0.3.0...js-v0.3.1) (2026-12-16)


### Bug Fixes

* generate PIX phone keys with a real Brazilian area code ([#132](https://github.com/felipesauer/safeaccess-identum/issues/132)) ([bad71e7](https://github.com/felipesauer/safeaccess-identum/commit/bad71e78646c67c7b36b1cb189ff70eca7f3984c))

## [0.3.0](https://github.com/felipesauer/safeaccess-identum/compare/js-v0.2.1...js-v0.3.0) (2026-12-16)


### Features

* accept the UF abbreviation as the state in ie() and generateIe() ([#123](https://github.com/felipesauer/safeaccess-identum/issues/123)) ([5697c21](https://github.com/felipesauer/safeaccess-identum/commit/5697c21b7a60d8c38c37dba393019b15a8fb05af))
* add generators for card numbers, PIX keys and certidão ([#125](https://github.com/felipesauer/safeaccess-identum/issues/125)) ([7ed1718](https://github.com/felipesauer/safeaccess-identum/commit/7ed171890320bd553968dad36bed29934ef08bc4))
* format card numbers the way they are printed ([#124](https://github.com/felipesauer/safeaccess-identum/issues/124)) ([ed9f5cb](https://github.com/felipesauer/safeaccess-identum/commit/ed9f5cb6f04469314a1dc49d84325234180ac7d0))


### Bug Fixes

* **js:** report non-string input as invalid_format instead of throwing ([#122](https://github.com/felipesauer/safeaccess-identum/issues/122)) ([a23660e](https://github.com/felipesauer/safeaccess-identum/commit/a23660e3ebfde14ad56cdf2ed3e888d660da8891))

## [0.2.1](https://github.com/felipesauer/safeaccess-identum/compare/js-v0.2.0...js-v0.2.1) (2026-08-27)


### Bug Fixes

* stop publishing tests and tooling config in the packages ([#82](https://github.com/felipesauer/safeaccess-identum/issues/82)) ([5728ed6](https://github.com/felipesauer/safeaccess-identum/commit/5728ed6db22a4e2650e6613fb5972484e1a9f0d6))

## [0.2.0](https://github.com/felipesauer/safeaccess-identum/compare/js-v0.1.1...js-v0.2.0) (2026-07-10)


### ⚠ BREAKING CHANGES

* validate() returns an object instead of a boolean; use isValid() for the previous boolean behavior. validateOrFail() returns void. blacklist()/whitelist() are deprecated in favor of denyList()/allowList(). The PHP dynamic facade resolver (Identum::alias/getAlias) has been removed. See the README "Migrating from 1.x" section.

### Features

* 2.0 — rich validation API, new documents, format/generate, tree-shaking ([#54](https://github.com/felipesauer/safeaccess-identum/issues/54)) ([5005279](https://github.com/felipesauer/safeaccess-identum/commit/500527982a89b613e477f71e00ff4046356f7651))

## [0.1.1](https://github.com/felipesauer/safeaccess-identum/compare/js-v0.1.0...js-v0.1.1) (2026-06-08)


### Features

* enforce real PHP/JS parity, format-agnostic allow/deny lists, typed errors ([#33](https://github.com/felipesauer/safeaccess-identum/issues/33)) ([57cb356](https://github.com/felipesauer/safeaccess-identum/commit/57cb356c97f6f27bc07262c839bfea33cdac4b50))

## 0.1.0 (2026-04-14)


### Features

* **js:** initial public release of @safeaccess/identum ([f95a535](https://github.com/felipesauer/safeaccess-identum/commit/f95a53504ad3223834cbdf1e825e37b309cd4b77))
