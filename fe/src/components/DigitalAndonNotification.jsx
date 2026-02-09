import { calculateElapsedTime } from "../utils/formatTime";

export default function DigitalAndonNotification({
  data,
  title,
  bgColor,
  color,
  highlightText,
}) {
  const waitingTime = calculateElapsedTime(
    data?.baseSeconds,
    data?.startRealTime,
  );

  return (
    <div
      className="container"
      style={{
        backgroundColor: bgColor,
        color: color,
      }}
    >
      <h1 className="title">{title}</h1>

      <div
        className="content"
        style={{
          fontSize: "clamp(1rem, 9vw, 20rem)",
          lineHeight: "1.4",
        }}
      >
        Chuyền{" "}
        <span className="highlight" style={{ color: highlightText }}>
          {data?.Lean}
        </span>
        <br />
        đang ngưng hoạt động
      </div>
      <div
        style={{
          fontSize: "clamp(1rem, 6vw, 20rem)",
          lineHeight: "1.4",
          display: "flex",
          gap: "50px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h3>RFT:</h3>
        <h3 style={{ fontWeight: "bold", color: highlightText }}>
          {data?.RFT_Now}%
        </h3>{" "}
        <span
          style={{
            display: "flex",
            gap: "50px",
            justifyContent: "center",
            fontSize: "clamp(1rem, 4.5vw, 20rem)",
          }}
        >
          (Std.: {data?.RFT_Default}%)
        </span>
      </div>

      <div className="footer">
        Thời gian đã trôi qua{" "}
        <span className="time" style={{ color: highlightText }}>
          {waitingTime}
        </span>
      </div>
    </div>
  );
}
