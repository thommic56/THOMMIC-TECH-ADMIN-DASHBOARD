const fs = require("node:fs");
const { Pool, types } = require("pg");

// Keep PostgreSQL DATE (OID 1082) as YYYY-MM-DD strings so timezone offsets never shift calendar dates.
if (types && typeof types.setTypeParser === "function") {
    types.setTypeParser(1082, (value) => value);
}

function positiveInteger(value, fallback, name, maximum = 60000) {
    if (value === undefined || value === "") return fallback;
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
        throw new Error(`${name} must be an integer between 1 and ${maximum}.`);
    }
    return parsed;
}

function buildPoolConfig(env = process.env) {
    const sslEnabled = env.DB_SSL === "true";
    const insecureTlsOverride = env.DB_SSL_REJECT_UNAUTHORIZED === "false";
    const isProduction = env.NODE_ENV === "production";

    if (isProduction && sslEnabled && insecureTlsOverride) {
        throw new Error("DB_SSL_REJECT_UNAUTHORIZED=false is not permitted in production.");
    }

    let ssl = false;
    if (sslEnabled) {
        // Verify the database certificate by default. The insecure override
        // exists only for controlled, non-production troubleshooting.
        ssl = { rejectUnauthorized: !insecureTlsOverride };
        if (env.DB_SSL_CA) {
            const ca = fs.readFileSync(env.DB_SSL_CA, "utf8");
            if (!ca.includes("-----BEGIN CERTIFICATE-----")) {
                throw new Error("DB_SSL_CA must point to a PEM-encoded certificate bundle.");
            }
            ssl.ca = ca;
        }
    }

    return {
        connectionString: env.DATABASE_URL,
        ssl,
        max: positiveInteger(env.DB_POOL_MAX, 10, "DB_POOL_MAX", 100),
        idleTimeoutMillis: positiveInteger(env.DB_IDLE_TIMEOUT_MS, 30000, "DB_IDLE_TIMEOUT_MS"),
        connectionTimeoutMillis: positiveInteger(env.DB_CONNECTION_TIMEOUT_MS, 5000, "DB_CONNECTION_TIMEOUT_MS")
    };
}

const pool = new Pool(buildPoolConfig());

pool.on("error", (err) => {
    // Avoid logging connection strings or other potentially sensitive data.
    console.error("Unexpected PostgreSQL connection error:", err.message);
});

async function testDatabaseConnection() {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        console.log("PostgreSQL connected successfully!");
        console.log("Database time:", result.rows[0].current_time);

        return true;
    } catch (error) {
        console.error("PostgreSQL connection failed:", error.message);
        return false;
    }
}

module.exports = {
    pool,
    testDatabaseConnection,
    buildPoolConfig
};
