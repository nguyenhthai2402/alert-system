import { useEffect, useState, useRef } from "react";
import NotificationPage from "../pages/NotificationPage";
import { socket } from "../config/BaseURL";

function TranscodingPage() {
  const [currentNotification, setCurrentNotification] = useState(null);
  const [notificationQueue, setNotificationQueue] = useState([]);
  const [currentCycle, setCurrentCycle] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasData, setHasData] = useState(false);
  const audioRef = useRef(new Audio("/sounds/transcoding/transcoding.mp3"));

  useEffect(() => {
    socket.on("transcoding-notification", (data) => {
      if (data.data && data.data.length > 0) {
        const queueItems = data.data.map((item) => ({
          ...item,
          originalStatus: item.status,
          notificationMessage: data.message,
          notificationType: data.type,
          timestamp: data.timestamp,
        }));

        setNotificationQueue((prevQueue) => {
          const existingIds = new Set(prevQueue.map((item) => item.id));
          const newItems = queueItems.filter(
            (item) => !existingIds.has(item.id),
          );
          const updatedQueue = [...prevQueue, ...newItems];

          return updatedQueue;
        });

        if (notificationQueue.length === 0 && !hasData) {
          setCurrentCycle(0);
          setCurrentIndex(0);
          setHasData(true);
        }
      }
    });

    return () => socket.close();
  }, []);

  useEffect(() => {
    if (notificationQueue.length > 0 && currentCycle < 3) {
      const safeIndex = Math.min(currentIndex, notificationQueue.length - 1);
      setCurrentNotification(notificationQueue[safeIndex]);

      const playAudio = async () => {
        try {
          audioRef.current.currentTime = 0;
          await audioRef.current.play();
        } catch (err) {
          console.error("Không thể phát âm thanh:", err);
        }
      };

      playAudio();

      const timer = setTimeout(() => {
        const nextIndex = currentIndex + 1;

        if (nextIndex >= notificationQueue.length) {
          const nextCycle = currentCycle + 1;

          if (nextCycle >= 3) {
            setNotificationQueue([]);
            setCurrentNotification(null);
            setCurrentCycle(0);
            setCurrentIndex(0);
            setHasData(false);
          } else {
            setCurrentCycle(nextCycle);
            setCurrentIndex(0);
          }
        } else {
          setCurrentIndex(nextIndex);
        }
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [notificationQueue, currentCycle, currentIndex]);

  if (!hasData || !currentNotification) {
    return <NotificationPage />;
  }

  const isOneHourNotification = currentNotification.originalStatus === 3;
  const title = isOneHourNotification
    ? "Upcoming Changeover Notification in 1 Hour"
    : "Upcoming Changeover Notification in 3 Days";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100vw",
        height: "100vh",
        backgroundColor: "#ffffff",
        color: "#000000",
      }}
    >
      <div
        style={{
          width: "100vw",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            fontWeight: "800",
            fontSize: "clamp(1.5rem, 4vw, 5rem)",
            margin: "0",
          }}
        >
          {title}
        </h1>
      </div>

      <div
        style={{
          displayL: "flex",
          paddingLeft: "120px",
          lineHeight: "160%",
          width: "100vw",
          justifyContent: "center",
          fontSize: "clamp(1rem, 4vw, 8rem)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Dạng giày cũ */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              width: "100%",
              gap: "1rem",
            }}
          >
            <span
              style={{
                fontWeight: 400,
                textAlign: "left",
                gridColumn: "span 4 / span 4",
              }}
            >
              Dạng giày cũ
            </span>

            <span
              style={{
                textAlign: "center",
                gridColumn: "span 1 / span 1",
              }}
            >
              :
            </span>

            <span
              style={{
                textAlign: "left",
                gridColumn: "span 7 / span 7",
                color: "#e42c2c",
                fontWeight: 700,
              }}
            >
              {currentNotification.old_model}
            </span>
          </div>

          {/* Dạng giày mới */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              width: "100%",
              gap: "1.5rem",
            }}
          >
            <span style={{ fontWeight: 400, gridColumn: "span 4 / span 4" }}>
              Dạng giày mới
            </span>
            <span
              style={{ textAlign: "center", gridColumn: "span 1 / span 1" }}
            >
              :
            </span>
            <span
              style={{
                gridColumn: "span 7 / span 7",
                color: "#e42c2c",
                fontWeight: 700,
              }}
            >
              {currentNotification.new_model}
            </span>
          </div>

          {/* Ngày */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              width: "100%",
              gap: "1.5rem",
            }}
          >
            <span style={{ fontWeight: 400, gridColumn: "span 4 / span 4" }}>
              Ngày
            </span>
            <span
              style={{ textAlign: "center", gridColumn: "span 1 / span 1" }}
            >
              :
            </span>
            <span
              style={{
                gridColumn: "span 7 / span 7",
                color: "#e42c2c",
                fontWeight: 700,
              }}
            >
              {currentNotification.date.split(" ")[0]}
            </span>
          </div>

          {/* Giờ bắt đầu */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              width: "100%",
              gap: "1.5rem",
            }}
          >
            <span style={{ fontWeight: 400, gridColumn: "span 4 / span 4" }}>
              Giờ bắt đầu
            </span>
            <span
              style={{ textAlign: "center", gridColumn: "span 1 / span 1" }}
            >
              :
            </span>
            <span
              style={{
                gridColumn: "span 7 / span 7",
                color: "#e42c2c",
                fontWeight: 700,
              }}
            >
              {currentNotification.date.split(" ")[1] || "N/A"}
            </span>
          </div>

          {/* Chuyền */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
              width: "100%",
              gap: "1.5rem",
            }}
          >
            <span style={{ fontWeight: 400, gridColumn: "span 4 / span 4" }}>
              Chuyền
            </span>
            <span
              style={{ textAlign: "center", gridColumn: "span 1 / span 1" }}
            >
              :
            </span>
            <span
              style={{
                gridColumn: "span 7 / span 7",
                color: "#e42c2c",
                fontWeight: 700,
              }}
            >
              {currentNotification.lean}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          textAlign: "center",
          padding: "0 1rem",
          width: "100vw",
        }}
      >
        <span
          style={{
            fontSize: "clamp(1rem, 3vw, 3.5rem)",
            lineHeight: "1.625",
          }}
        >
          <b>
            LƯU Ý: VUI LÒNG HOÀN TẤT CÔNG TÁC CHUẨN BỊ TRƯỚC THỜI GIAN BẮT ĐẦU
            ĐỂ GIẢM THIỂU THỜI GIAN NGỪNG CHUYỀN
          </b>
        </span>
      </div>
    </div>
  );
}

export default TranscodingPage;
