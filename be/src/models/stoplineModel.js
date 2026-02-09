const { getConnection } = require("../db/dbConnect");

async function getStoplineByBuilding(building) {
  try {
    const pool = await getConnection("DB1");
    const sqlRequest = pool.request();

    sqlRequest.input("building", building);

    const result = await sqlRequest.query(`
      WITH LatestData AS (
        SELECT
            LTRIM(RTRIM(dy.builiding)) AS builiding,
            da.Lean,
            da.Tier_Meeting_Status,
            da.RFT_Now,
            da.RFT_Default,
            da.Start_Date,
            DATEDIFF(SECOND, da.Start_Date, GETDATE()) AS total_seconds,
            RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, da.Start_Date, GETDATE())) / 3600 AS VARCHAR), 2) + ':' +
            RIGHT('0' + CAST((ABS(DATEDIFF(SECOND, da.Start_Date, GETDATE())) % 3600) / 60 AS VARCHAR), 2) + ':' +
            RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, da.Start_Date, GETDATE())) % 60 AS VARCHAR), 2) AS time_ago_display,
            ROW_NUMBER() OVER (PARTITION BY da.Lean ORDER BY da.Modify_Date DESC) AS rn
        FROM Data_Tier_Meeting da WITH (NOLOCK)
        JOIN Type_Lean_Mapping dy
            ON da.Lean = dy.Lean
        WHERE CAST(da.Modify_Date AS DATE) = CAST(GETDATE() AS DATE)
          AND da.Tier_Meeting_Status = 'Add'
          AND dy.builiding = @building
      )
      SELECT
          builiding,
          Lean,
          Tier_Meeting_Status,
          RFT_Now,
          RFT_Default,
          Start_Date,
          total_seconds,
          time_ago_display
      FROM LatestData
      WHERE rn = 1
      ORDER BY Start_Date DESC;
    `);

    pool.close();
    return result.recordset;
  } catch (err) {
    console.error("SQL error:", err.message);
    return [];
  }
}

module.exports = { getStoplineByBuilding };
