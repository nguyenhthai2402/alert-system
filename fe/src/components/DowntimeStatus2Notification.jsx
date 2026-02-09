import { calculateElapsedTime } from "../utils/formatTime";
import { formatFixer } from "../utils/formatFixer";

export default function DowntimeStatus2Notification({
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
          lineHeight: "1.5",
        }}
      >
        Chuyền{" "}
        <span className="highlight" style={{ color: highlightText }}>
          {data?.Line}{" "}
        </span>{" "}
        có <br />
        <span className="highlight" style={{ color: highlightText }}>
          {formatFixer(data.fixer)}{" "}
        </span>
        xác nhận sửa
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
