// Unit tests must not depend on the developer's local .env. A fresh clone has
// no .env, so importing src/config/env.js would fail the required-field parse
// before a single test ran, and a stray key in .env would change which provider
// the suite exercised. This file runs before any test imports that module.
//
// dotenv does not overwrite keys already in process.env, so these win over
// anything in .env.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??= "postgresql://test:test@127.0.0.1:5432/test";
process.env.JWT_SECRET ??= "test-secret-not-used-for-real-signing";
