const sql = require("mssql");

const dbConnect = {
  // stopline
  DB1: {
    user: "lacty",
    password: "lacty",
    server: "192.168.30.2",
    database: "MES_CC",
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },

  //   downtime
  DB2: {
    user: "lacty",
    password: "wu0g3tp6",
    server: "192.168.0.93",
    database: "EIP",
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
  //   article
  DB3: {
    user: "lacty",
    password: "wu0g3tp6",
    server: "192.168.30.1",
    database: "LIY_ERP",
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },

  //   chuyển mã
  DB4: {
    user: "lacty",
    password: "lacty",
    server: "192.168.30.19",
    database: "EIP",
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
};

// Hàm lấy pool kết nối theo tên DB
async function getConnection(dbName) {
  if (!dbConnect[dbName]) {
    throw new Error(`Database configuration not found: ${dbName}`);
  }

  try {
    const pool = new sql.ConnectionPool(dbConnect[dbName]);
    await pool.connect();
    return pool;
  } catch (err) {
    console.error(`Connection to DB "${dbName}" failed: ${err.message}`);
    throw err;
  }
}

module.exports = { getConnection };
