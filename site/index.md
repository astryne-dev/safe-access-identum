---
layout: home

hero:
    name: Safe Access Identum
    text: Brazilian document validation
    tagline: CPF, CNPJ, IE for all 27 states and 10 more documents. PHP and TypeScript with the same API, the same rules and zero production dependencies.
    image:
        src: /logo.svg
        alt: Safe Access Identum
    actions:
        - theme: brand
          text: Get started
          link: /guide/getting-started
        - theme: alt
          text: Try it in the browser
          link: /playground
        - theme: alt
          text: View on GitHub
          link: https://github.com/felipesauer/safeaccess-identum

features:
    - title: 13 documents
      details: CPF, CNPJ (including the alphanumeric format), CNH, CEP, CNS, PIS/PASEP, IE for all 27 states, RENAVAM, Mercosul plate, voter title, payment card, PIX key and civil-registry certificate.
      link: /guide/documents
    - title: One API, two languages
      details: The PHP and TypeScript packages share every method name, checksum and sanitization rule. A shared vector file proves both give the same answer for the same input.
    - title: Results you can act on
      details: validate() returns whether the value passed, a stable reason code when it did not, the normalized value and metadata such as the state or the card brand.
      link: /guide/validation
    - title: Format, strip and generate
      details: Apply or remove the canonical mask, and generate valid numbers for your test fixtures.
      link: /guide/formatting-and-generators
    - title: Allow and deny lists
      details: Force-accept or force-reject specific values. Matching ignores masks, so a list entry with or without punctuation matches either way.
      link: /guide/validation#allow-and-deny-lists
    - title: Tested to the last mutant
      details: 100% line coverage in both packages, Infection MSI 100% on PHP and Stryker mutation testing on TypeScript, enforced in CI.
---
