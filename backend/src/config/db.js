const { Pool } = require("pg");

const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_DATABASE || "inventarioweb",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
};

const pool = new Pool(dbConfig);

const getConnection = async () => {
    try {
        const client = await pool.connect();
        client.release();

        console.log("Conexión exitosa a PostgreSQL");
        return pool;
    } catch (error) {
        console.error("Error al conectar con PostgreSQL:", error.message);
        throw error;
    }
};

const query = async (text, params = []) => {
    try {
        const result = await pool.query(text, params);
        return result;
    } catch (error) {
        console.error("Error ejecutando consulta PostgreSQL:", error.message);
        throw error;
    }
};

module.exports = {
    pool,
    query,
    getConnection
};