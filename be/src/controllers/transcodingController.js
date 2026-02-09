const {
  getTranscoding3DaysByFloor,
  getTranscoding1HourByFloor,
} = require("../models/transcodingModel");

async function getTranscoding3Days(req, res) {
  try {
    const data = await getTranscoding3DaysByFloor();

    res.json({
      success: true,
      message: `Dữ liệu downtime 3 ngày tới cho floor G-F4`,
      data: data,
      count: data.length,
    });
  } catch (error) {
    console.error("Controller error:", error.message);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy dữ liệu 3 ngày tới",
      error: error.message,
    });
  }
}

async function getTranscoding1Hour(req, res) {
  try {
    const data = await getTranscoding1HourByFloor();

    res.json({
      success: true,
      message: `Dữ liệu downtime 1 giờ tới cho floor G-F4`,
      data: data,
      count: data.length,
    });
  } catch (error) {
    console.error("Controller error:", error.message);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy dữ liệu 1 giờ tới",
      error: error.message,
    });
  }
}

module.exports = {
  getTranscoding3Days,
  getTranscoding1Hour,
};
