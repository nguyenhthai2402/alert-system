import { calculateElapsedTime } from "../utils/formatTime";

export default function ModelChangeNotification({
  data,
  title,
  bgColor,
  color,
  highlightText,
}) {
  const waitingTime = calculateElapsedTime(
    data?.baseSeconds,
    data?.startRealTime
  );

  if (!data || (Array.isArray(data) && data.length === 0)) {
    return null;
  }

  return (
    <div
      className="container"
      style={{
        backgroundColor: bgColor,
        color: color,
      }}
    >
      <h1 className="title">{title}</h1>

      <div className="content">
        Chuyền{" "}
        <span className="highlight" style={{ color: highlightText }}>
          {data?.DepName}
        </span>
        <br />
        chuyển sang giày{" "}
        <span className="highlight" style={{ color: highlightText }}>
          {data?.Article}
        </span>
        ,
        <br />
        cần kiểm tra chất lượng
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
