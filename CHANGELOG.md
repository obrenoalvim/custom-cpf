# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Preview image when the link is shared.
- CPF generator with pinnable digits, random-fill mode, and clipboard copy.
- CPF validator with live check-digit validation.
- Vitest suite for the check-digit/validation/formatting logic (`src/lib/cpf.ts`).
- CNPJ generator and validator, with an optional alphanumeric format (letters).
- Generate up to 100 numbers at once, with copy-all and download as `cnpjs.txt` or `cpfs.txt`.
- "Sem pontuação" option to copy or download numbers without punctuation.
- Paste a formatted number into the digit boxes and it fills them in order.
- CPF/CNPJ switch at the top of the page, with `#cnpj` opening the CNPJ generator directly.
- Validate a pasted list of CPFs or CNPJs: counts of valid, invalid and repeated numbers, the line and reason for each invalid one, and a button to copy only the valid ones.

### Changed
- Vite 8 and Vitest 5, with CI running on Node 24.

### Fixed
- Typing over a filled digit box replaces the digit instead of being ignored.
- Errors show on the page instead of in a browser alert, and results are announced to screen readers.
- Labels on every field, readable green button and cards that no longer run past the screen edge on phones.
- Randomize the search start point so repeated clicks on "Gerar CPF" vary the result.
- Handle clipboard copy failures gracefully instead of failing silently.
- Unlock check-digit inputs after generation and fix a cross-platform lockfile issue.
- Auto-advance focus between digit inputs and make check-digit boxes read-only.
- The "copied" message now stays for 2 seconds after the latest copy.
- The CPF validator no longer cuts off long input.

### Security

- Development and build tools updated, which closes published security flaws.
