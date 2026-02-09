const { getConnection } = require("../db/dbConnect");

async function getDowntimeByFloor(floor) {
  try {
    const pool = await getConnection("DB2");
    const sqlRequest = pool.request();

    sqlRequest.input("floor", floor);

    const result = await sqlRequest.query(`
      SELECT 
        UM.Floor, 
        UM.Line, 
        TD.status, 
        TD.fixer, 
        TD.date_user_request,
        TD.id_owner_mechanic, 
        TD.date_asign_task,
        DATEDIFF(SECOND, TD.date_user_request, GETDATE()) AS total_seconds,
        RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, TD.date_user_request, GETDATE())) / 3600 AS VARCHAR), 2) + ':' +
        RIGHT('0' + CAST((ABS(DATEDIFF(SECOND, TD.date_user_request, GETDATE())) % 3600) / 60 AS VARCHAR), 2) + ':' +
        RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, TD.date_user_request, GETDATE())) % 60 AS VARCHAR), 2) 
        AS time_ago_display
      FROM EIP.dbo.DT_task_detail TD
      JOIN EIP.dbo.DT_user_manager UM ON UM.user_name = TD.id_user_request
      WHERE TD.Factory = 'LHG'
        AND TD.status IN ('1', '2')
        AND id_owner_mechanic IS NOT NULL
        AND CAST(TD.date_user_request AS DATE) = CAST(GETDATE() AS DATE)
        AND UM.Floor = @floor
      ORDER BY TD.date_user_request DESC
    `);

    pool.close();
    return result.recordset;
  } catch (err) {
    console.error("SQL error:", err.message);
    return [];
  }
}

module.exports = { getDowntimeByFloor };
