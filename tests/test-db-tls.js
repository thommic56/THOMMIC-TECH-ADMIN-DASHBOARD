const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("config/db.js", "utf8");
const serverSource = fs.readFileSync("server.js", "utf8");

function loadConfig(env, caContents = "-----BEGIN CERTIFICATE-----\\nTEST_CA\\n-----END CERTIFICATE-----") {
    let capturedPoolConfig;
    class FakePool {
        constructor(config) { capturedPoolConfig = config; }
        on() {}
    }
    const fakeFs = {
        readFileSync(path, encoding) {
            assert.equal(path, env.DB_SSL_CA);
            assert.equal(encoding, "utf8");
            return caContents;
        }
    };
    const sandbox = {
        require(name) {
            if (name === "node:fs") return fakeFs;
            if (name === "pg") return { Pool: FakePool };
            throw new Error(`Unexpected module: ${name}`);
        },
        process: { env },
        console,
        module: { exports: {} },
        exports: {}
    };
    vm.runInNewContext(source, sandbox, { filename: "config/db.js" });
    return { config: capturedPoolConfig, exported: sandbox.module.exports };
}

const noTls = loadConfig({ DATABASE_URL: "postgres://example", DB_SSL: "false" });
assert.equal(noTls.config.ssl, false);
assert.equal(noTls.config.max, 10);

const secureDefault = loadConfig({ DATABASE_URL: "postgres://example", DB_SSL: "true" });
assert.equal(secureDefault.config.ssl.rejectUnauthorized, true);

const withCa = loadConfig({ DATABASE_URL: "postgres://example", DB_SSL: "true", DB_SSL_CA: "./provider-ca.pem" });
assert.equal(withCa.config.ssl.ca.includes("BEGIN CERTIFICATE"), true);
assert.equal(withCa.config.ssl.rejectUnauthorized, true);

const explicitInsecureOverride = loadConfig({ DATABASE_URL: "postgres://example", DB_SSL: "true", DB_SSL_REJECT_UNAUTHORIZED: "false" });
assert.equal(explicitInsecureOverride.config.ssl.rejectUnauthorized, false);
assert.throws(() => loadConfig({ DATABASE_URL: "postgres://example", NODE_ENV: "production", DB_SSL: "true", DB_SSL_REJECT_UNAUTHORIZED: "false" }), /not permitted in production/);
assert.throws(() => loadConfig({ DATABASE_URL: "postgres://example", DB_SSL: "true", DB_SSL_CA: "./bad-ca.pem" }, "not-a-certificate"), /PEM-encoded certificate/);

const tunedPool = loadConfig({ DATABASE_URL: "postgres://example", DB_POOL_MAX: "20", DB_IDLE_TIMEOUT_MS: "15000", DB_CONNECTION_TIMEOUT_MS: "7000" });
assert.equal(tunedPool.config.max, 20);
assert.equal(tunedPool.config.idleTimeoutMillis, 15000);
assert.equal(tunedPool.config.connectionTimeoutMillis, 7000);
assert.throws(() => loadConfig({ DATABASE_URL: "postgres://example", DB_POOL_MAX: "0" }), /DB_POOL_MAX/);
assert.throws(() => loadConfig({ DATABASE_URL: "postgres://example", DB_POOL_MAX: "101" }), /DB_POOL_MAX/);

assert.match(serverSource, /process\.env\.TRUST_PROXY === '1'[\s\S]*?x-forwarded-proto/);
assert.match(serverSource, /request\.socket && request\.socket\.encrypted/);
assert.match(serverSource, /HttpOnly; SameSite=Strict/);

console.log("PostgreSQL TLS, production guard, CA validation, pool limits and secure-cookie checks passed.");
