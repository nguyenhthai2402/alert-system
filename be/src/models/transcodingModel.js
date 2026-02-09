const { getConnection } = require("../db/dbConnect");

function formatDate(dateString) {
  if (!dateString) return null;
  return new Date(dateString)
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d{3}Z$/, "");
}

// Hàm check thời gian 3 ngày
function isThreeDaysBefore(targetDate) {
  const now = new Date();
  const target = new Date(targetDate);

  // Reset về cùng giờ phút, bỏ giây
  now.setSeconds(0, 0);
  target.setSeconds(0, 0);

  // Tính khoảng cách thời gian (milliseconds)
  const timeDiff = target.getTime() - now.getTime();
  const daysDiff = timeDiff / (1000 * 60 * 60 * 24);

  // ± 1 phút (1 phút = 0.000694 ngày)
  return daysDiff >= 2.999306 && daysDiff <= 3.000694; // 3 ngày ± 1 phút
}

// Hàm check thời gian 1 giờ
function isOneHourBefore(targetDate) {
  const now = new Date();
  const target = new Date(targetDate);

  // Reset về cùng giờ phút, bỏ giây
  now.setSeconds(0, 0);
  target.setSeconds(0, 0);

  // Tính khoảng cách thời gian (milliseconds)
  const timeDiff = target.getTime() - now.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);

  // Check nếu cách đúng 1 giờ ± 5 phút
  return hoursDiff >= 0.92 && hoursDiff <= 1.08; // 0.92 ~ 55p, 1.08 ~ 65p
}

async function getTranscoding3DaysByFloor(floor) {
  try {
    const pool = await getConnection("DB4");
    const sqlRequest = pool.request();

    sqlRequest.input("floor", floor);

    const result = await sqlRequest.query(`
      WITH LatestLean AS (
        SELECT
            [id],
            [user_id],
            [old_model],
            [new_model],
            [floor],
            [lean],
            [date],
            [status],
            [createdAt],
            ROW_NUMBER() OVER (
                PARTITION BY [lean]
                ORDER BY [createdAt] DESC
            ) AS rn
        FROM [EIP].[dbo].[DT_Calendars]
        WHERE [status] = 2
          AND [floor] = @floor
      )
      SELECT TOP (1000)
          [id],
          [user_id],
          [old_model],
          [new_model],
          [floor],
          [lean],
          [date],
          [status],
          [createdAt]
      FROM LatestLean
      WHERE rn = 1
      ORDER BY [createdAt] DESC;
    `);

    pool.close();

    // Format date và filter theo thời gian 3 ngày
    const formattedData = result.recordset
      .map((item) => ({
        ...item,
        date: formatDate(item.date),
        createdAt: formatDate(item.createdAt),
      }))
      .filter((item) => isThreeDaysBefore(item.date));

    return formattedData;
  } catch (err) {
    console.error("SQL error:", err.message);
    return [];
  }
}

async function getTranscoding1HourByFloor(floor) {
  try {
    const pool = await getConnection("DB4");
    const sqlRequest = pool.request();

    sqlRequest.input("floor", floor);

    const result = await sqlRequest.query(`
      WITH LatestLean AS (
        SELECT
            [id],
            [user_id],
            [old_model],
            [new_model],
            [floor],
            [lean],
            [date],
            [status],
            [createdAt],
            ROW_NUMBER() OVER (
                PARTITION BY [lean]
                ORDER BY [createdAt] DESC
            ) AS rn
        FROM [EIP].[dbo].[DT_Calendars]
        WHERE [status] = 3
          AND [floor] = @floor
      )
      SELECT TOP (1000)
          [id],
          [user_id],
          [old_model],
          [new_model],
          [floor],
          [lean],
          [date],
          [status],
          [createdAt]
      FROM LatestLean
      WHERE rn = 1
      ORDER BY [createdAt] DESC;
    `);

    pool.close();

    // Format date và filter theo thời gian 1 giờ
    const formattedData = result.recordset
      .map((item) => ({
        ...item,
        date: formatDate(item.date),
        createdAt: formatDate(item.createdAt),
      }))
      .filter((item) => isOneHourBefore(item.date));

    return formattedData;
  } catch (err) {
    console.error("SQL error:", err.message);
    return [];
  }
}

module.exports = {
  getTranscoding3DaysByFloor,
  getTranscoding1HourByFloor,
  isThreeDaysBefore,
  isOneHourBefore,
};
