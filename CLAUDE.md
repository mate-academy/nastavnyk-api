# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Requires Node.js 20+. Dependencies are installed with `npm install`.

- Run all tests: `npm test` (Jest with `ts-jest`, `testEnvironment: node`)
- Run a single test file: `npx jest src/registration/registerUser.test.ts`
- Run a single test by name: `npx jest -t "rejects an invalid email"`
- Type check (no emit): `npm run typecheck`

There is no lint script or ESLint/Prettier config in the repo.

## Architecture

This is a small TypeScript service (the registration part of the "Nastavnyk" mentoring platform). There is no HTTP layer, database, or build output yet: the code is a set of plain functions and modules under `src/`, consumed directly by tests.

The registration flow spans four modules:

- `src/registration/registerUser.ts` is the entry point, `registerUser(input)`. It normalizes the email (trim + lowercase), validates it and the password, checks for a duplicate email, and then calls the repository to create the user.
- `src/validation/` is a small rule engine. A `Rule` is `(value: string) => string | null`, built by factories (`lengthBetween`, `matches`) and run by `validate()`, which returns the list of error messages. Patterns (e.g. `EMAIL_PATTERN`) live in `patterns.ts`.
- `src/registration/errors.ts` defines the error contract. `RegistrationError` carries a code (`INVALID_INPUT` or `EMAIL_TAKEN`), a human-readable message taken from `REGISTRATION_MESSAGES`, and a `fields` map of field name to error messages. Callers and tests should branch on `code`/`fields`, not on message text.
- `src/users/userRepository.ts` is an in-memory store with module-level mutable state (`let users`). It is seeded with two users, and `reset()` restores the seed; tests call it in `beforeEach`. Because the state is module-global, tests share it within a Jest file, so always reset between tests rather than relying on ordering.

Validation order matters: `registerUser` checks format and password length first (throwing `INVALID_INPUT` with per-field errors) and only then checks uniqueness (`EMAIL_TAKEN`). Uniqueness is checked against the already-lowercased email, so seed data must be stored in lowercase to be matched (e.g. `john@example.com` matches `John@Example.com` input).

Known gaps visible in the code: `username` is stored but never validated, and `userRepository.findByUsername` exists but is not used by registration. `SLUG_PATTERN` is defined but unused.

## Conventions

- Source comments are in Ukrainian; error messages and test names are in English. The README is in Ukrainian.
- Tests live next to the code they cover (`*.test.ts` alongside the module).
