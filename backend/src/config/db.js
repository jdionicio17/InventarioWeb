const sql = require("mssql");

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT) || 1433,
    options: {
        encrypt: process.env.DB_ENCRYPT === "true",
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === "true"
    }
};

let pool;

const getConnection = async () => {
    try {
        if (pool) {
            return pool;
        }

        pool = await sql.connect(dbConfig);
        console.log("ConexiÃ³n exitosa a SQL Server");
        return pool;
    } catch (error) {
        console.error("Error al conectar con SQL Server:", error.message);
        throw error;
    }
};

module.exports = {
    sql,
    getConnection
};
