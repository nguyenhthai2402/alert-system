const { getConnection } = require("../db/dbConnect");

async function getAllArticlesByFloor(loc) {
  try {
    const pool = await getConnection("DB3");
    const sqlRequest = pool.request();

    sqlRequest.input("loc", loc);

    const result = await sqlRequest.query(`
      WITH cte AS (
        SELECT 
            a.Type_Article,
            a.CreateDate_Notification,
            a.Factory,
            a.QR_Code,
            a.UserID,
            b.Loc,             
            b.DepName,
            a.DepID,
            a.Article,

            DATEDIFF(SECOND, a.CreateDate_Notification, GETDATE()) AS total_seconds,

            RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, a.CreateDate_Notification, GETDATE())) / 3600 AS VARCHAR), 2) + ':' +
            RIGHT('0' + CAST((ABS(DATEDIFF(SECOND, a.CreateDate_Notification, GETDATE())) % 3600) / 60 AS VARCHAR), 2) + ':' +
            RIGHT('0' + CAST(ABS(DATEDIFF(SECOND, a.CreateDate_Notification, GETDATE())) % 60 AS VARCHAR), 2) AS time_ago_display,

            ROW_NUMBER() OVER (
                PARTITION BY b.DepName
                ORDER BY a.CreateDate_Notification DESC
            ) AS rn

        FROM TQC_Article_Notifications_S a
        JOIN BDepartment b
            ON a.DepName COLLATE SQL_Latin1_General_CP1_CI_AS
            = b.DepName COLLATE SQL_Latin1_General_CP1_CI_AS

        WHERE 
            a.Factory = 'LHG'
            AND b.Loc = @loc
            AND a.Type_Article IN ('LNA', '3MA', 'TN', 'QI')
            AND a.UserID IS NOT NULL
            AND LTRIM(RTRIM(a.UserID)) <> ''
            AND CAST(a.CreateDate_Notification AS DATE) = CAST(GETDATE() AS DATE)

            AND NOT EXISTS (
                SELECT 1
                FROM TQC_Notifications_conf nc
                WHERE nc.QRCode COLLATE SQL_Latin1_General_CP1_CI_AS
                    = a.QR_Code COLLATE SQL_Latin1_General_CP1_CI_AS
                  AND nc.UserID IS NOT NULL
            )
    )
    SELECT *
    FROM cte
    WHERE rn = 1
    ORDER BY CreateDate_Notification DESC;
    `);

    pool.close();
    return result.recordset;
  } catch (err) {
    console.error("SQL error:", err.message);
    return [];
  }
}

module.exports = { getAllArticlesByFloor };
