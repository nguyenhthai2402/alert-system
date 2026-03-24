import { useEffect, useState, useRef } from "react";

import DefaultPage from "./DefaultPage";
import DowntimeNotification from "../components/DowntimeNotification";
import DowntimeStatus2Notification from "../components/DowntimeStatus2Notification";
import DigitalAndonNotification from "../components/DigitalAndonNotification";
import ModelChangeNotification from "../components/ModelChangeNotification";
import QualityIssueNotification from "../components/QualityIssueNotification";
import NewModelNotification from "../components/NewModelNotification";
import { socket } from "../config/BaseURL";

const NOTIFICATION_DURATION = 13000;

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [forceUpdate, setForceUpdate] = useState(0);
  const [realTimeSeconds, setRealTimeSeconds] = useState(0);

  const notificationsRef = useRef([]);
  const currentIndexRef = useRef(0);
  const currentAudioRef = useRef(null);

  notificationsRef.current = notifications;
  currentIndexRef.current = currentIndex;

  // Timer để cập nhật real-time seconds mỗi giây - TÁCH BIỆT
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updateNotifications = (newData) => {
    setNotifications((prev) => {
      let updated = [...prev];

      // --- Downtime (xử lý cả status 1 và 2) ---
      // if (newData.downtimeData) {
      //   const details = newData.downtimeData.detail || [];

      //   // Lấy danh sách ID downtime hiện tại
      //   const currentDowntimeIds = updated
      //     .filter((n) => n.type.startsWith("downtime"))
      //     .map((n) => n.id);

      //   // Lấy danh sách ID downtime mới
      //   const newDowntimeIds = details.map((item) => {
      //     const status = item.status || 1;
      //     return `downtime-${item.Line}-${status}`;
      //   });

      //   // XÓA CHỈ các downtime không còn tồn tại
      //   updated = updated.filter(
      //     (n) =>
      //       !n.type.startsWith("downtime") || newDowntimeIds.includes(n.id),
      //   );

      //   // Thêm downtime mới (chỉ những cái chưa có)
      //   details.forEach((item) => {
      //     const status = item.status || 1;
      //     const id = `downtime-${item.Line}-${status}`;
      //     const type = status === 2 ? "downtimeStatus2" : "downtime";

      //     if (!currentDowntimeIds.includes(id)) {
      //       updated.push({
      //         type,
      //         data: {
      //           ...item,
      //           baseSeconds: item.total_seconds || 0,
      //           startRealTime: Date.now(),
      //         },
      //         id,
      //         startTime: null,
      //         duration: NOTIFICATION_DURATION,
      //       });
      //     } else {
      //       // Cập nhật data cho notification đã tồn tại
      //       const existingIndex = updated.findIndex((n) => n.id === id);
      //       if (existingIndex !== -1) {
      //         updated[existingIndex] = {
      //           ...updated[existingIndex],
      //           data: {
      //             ...updated[existingIndex].data,
      //             baseSeconds: item.total_seconds || 0,
      //             startRealTime: Date.now(),
      //           },
      //         };
      //       }
      //     }
      //   });
      // }

      if (newData.downtimeData) {
        const details = newData.downtimeData.detail || [];

        const newList = details.map((item) => {
          const status = item.status || 1;
          const id = `downtime-${item.Line}-${status}`;
          const type = status === 2 ? "downtimeStatus2" : "downtime";

          return {
            type,
            data: {
              ...item,
              baseSeconds: item.total_seconds || 0,
              startRealTime: Date.now(),
            },
            id,
          };
        });

        // 🔥 QUAN TRỌNG: replace hoàn toàn downtime
        updated = [
          ...updated.filter((n) => !n.type.startsWith("downtime")),
          ...newList,
        ];
      }

      // --- Stopline ---
      if (newData.stoplineData) {
        const details = newData.stoplineData.detail || [];

        // Lấy danh sách ID stopline hiện tại
        const currentStoplineIds = updated
          .filter((n) => n.type === "stopline")
          .map((n) => n.id);

        // Lấy danh sách ID stopline mới
        const newStoplineIds = details.map((item) => `stopline-${item.Lean}`);

        // XÓA CHỈ các stopline không còn tồn tại
        updated = updated.filter(
          (n) => n.type !== "stopline" || newStoplineIds.includes(n.id),
        );

        // Thêm stopline mới (chỉ những cái chưa có)
        details.forEach((item) => {
          const id = `stopline-${item.Lean}`;

          if (!currentStoplineIds.includes(id)) {
            updated.push({
              type: "stopline",
              data: {
                ...item,
                baseSeconds: item.total_seconds || 0,
                startRealTime: Date.now(),
              },
              id,
              startTime: null,
              duration: NOTIFICATION_DURATION,
            });
          } else {
            // Cập nhật data cho notification đã tồn tại
            const existingIndex = updated.findIndex((n) => n.id === id);
            if (existingIndex !== -1) {
              updated[existingIndex] = {
                ...updated[existingIndex],
                data: {
                  ...updated[existingIndex].data,
                  baseSeconds: item.total_seconds || 0,
                  startRealTime: Date.now(),
                },
              };
            }
          }
        });
      }

      // --- Articles ---
      if (newData.articleData) {
        const details = newData.articleData.detail || [];

        // Lấy danh sách ID article hiện tại
        const currentArticleIds = updated
          .filter((n) => ["lna", "qi", "tn"].includes(n.type))
          .map((n) => n.id);

        // Lấy danh sách ID article mới
        const newArticleIds = details
          .map((item) => {
            let type;
            if (["LNA", "3MA"].includes(item.Type_Article)) type = "lna";
            else if (item.Type_Article === "QI") type = "qi";
            else if (item.Type_Article === "TN") type = "tn";
            return type ? `${type}-${item.Article}-${item.DepName}` : null;
          })
          .filter(Boolean);

        // XÓA CHỈ các article không còn tồn tại
        updated = updated.filter(
          (n) =>
            !["lna", "qi", "tn"].includes(n.type) ||
            newArticleIds.includes(n.id),
        );

        // Thêm article mới (chỉ những cái chưa có)
        details.forEach((item) => {
          let type;
          if (["LNA", "3MA"].includes(item.Type_Article)) {
            type = "lna";
          } else if (item.Type_Article === "QI") {
            type = "qi";
          } else if (item.Type_Article === "TN") {
            type = "tn";
          }

          if (type) {
            const id = `${type}-${item.Article}-${item.DepName}`;

            if (!currentArticleIds.includes(id)) {
              updated.push({
                type,
                data: {
                  ...item,
                  baseSeconds: item.total_seconds || 0,
                  startRealTime: Date.now(),
                },
                id,
                startTime: null,
                duration: NOTIFICATION_DURATION,
              });
            } else {
              const existingIndex = updated.findIndex((n) => n.id === id);
              if (existingIndex !== -1) {
                updated[existingIndex] = {
                  ...updated[existingIndex],
                  data: {
                    ...updated[existingIndex].data,
                    baseSeconds: item.total_seconds || 0,
                    startRealTime: Date.now(),
                  },
                };
              }
            }
          }
        });
      }

      return updated;
    });
  };

  // --- Socket listeners ---
  useEffect(() => {
    socket.on("downtimeData", (data) => {
      updateNotifications({ downtimeData: data });
    });

    socket.on("stoplineData", (data) => {
      updateNotifications({ stoplineData: data });
    });

    socket.on("articleData", (data) => {
      updateNotifications({ articleData: data });
    });

    return () => {
      socket.off("downtimeData");
      socket.off("stoplineData");
      socket.off("articleData");
    };
  }, []);

  // Reset currentIndex nếu vượt quá giới hạn khi notifications thay đổi
  useEffect(() => {
    if (notifications.length === 0) {
      setCurrentIndex(0);
      return;
    }

    // Nếu currentIndex vượt quá giới hạn, reset về 0
    if (currentIndex >= notifications.length) {
      setCurrentIndex(0);
    }
  }, [notifications.length, currentIndex]);

  // --- Vòng lặp hiển thị CỐ ĐỊNH 13s ---
  useEffect(() => {
    if (notifications.length === 0) {
      return;
    }

    let isMounted = true;
    let timerId;

    const playAudio = (src) => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
        currentAudioRef.current = null;
      }

      const audio = new Audio(src);
      currentAudioRef.current = audio; // Lưu reference

      audio.onerror = () => {
        const fallback = new Audio("/sounds/default/default.mp3");
        currentAudioRef.current = fallback;
        fallback
          .play()
          .catch((err) => console.warn("Cannot play fallback audio:", err));
      };

      audio.play().catch(() => {
        const fallback = new Audio("/sounds/default/default.mp3");
        currentAudioRef.current = fallback;
        fallback
          .play()
          .catch((err) => console.warn("Cannot play fallback audio:", err));
      });

      // Clear reference khi audio kết thúc
      audio.onended = () => {
        if (currentAudioRef.current === audio) {
          currentAudioRef.current = null;
        }
      };
    };

    const showNotification = (index) => {
      if (!isMounted || notifications.length === 0) return;

      const validIndex = Math.min(index, notifications.length - 1);
      const currentNotification = notifications[validIndex];

      if (!currentNotification) {
        console.warn("Notification not found at index:", validIndex);
        setCurrentIndex(0);
        return;
      }

      // LUÔN phát âm thanh cho mỗi lần hiển thị (trừ downtimeStatus2)
      if (currentNotification.type !== "downtimeStatus2") {
        let audioSrc = "";

        if (["qi", "tn", "lna"].includes(currentNotification.type)) {
          const dep =
            currentNotification.data.DepName ||
            currentNotification.data.depName;
          const type = currentNotification.type.toUpperCase();

          let folder = "";
          if (currentNotification.type === "lna") folder = "article_lna";
          if (currentNotification.type === "qi") folder = "article_qi";
          if (currentNotification.type === "tn") folder = "article_tn";

          audioSrc = `/sounds/${folder}/${dep}_${type}.mp3`;
        } else if (currentNotification.type === "downtime") {
          audioSrc = `/sounds/downtime/${currentNotification.data.Line}.mp3`;
        } else if (currentNotification.type === "stopline") {
          audioSrc = `/sounds/stopline/${currentNotification.data.Lean}.mp3`;
        }

        if (audioSrc) {
          playAudio(audioSrc);
        } else {
          playAudio("/sounds/default/default.mp3");
        }
      }

      // CỐ ĐỊNH 13 giây cho mỗi thông báo
      timerId = setTimeout(() => {
        if (!isMounted) return;

        if (notifications.length === 0) {
          setCurrentIndex(0);
          return;
        }

        const nextIndex = (validIndex + 1) % notifications.length;

        // QUAN TRỌNG: Nếu chỉ có 1 thông báo, sử dụng forceUpdate để trigger re-render
        if (notifications.length === 1) {
          setForceUpdate((prev) => prev + 1); // Force re-render
        } else {
          setCurrentIndex(nextIndex);
        }
      }, NOTIFICATION_DURATION);
    };

    // Bắt đầu hiển thị thông báo hiện tại
    showNotification(currentIndex);

    return () => {
      isMounted = false;
      clearTimeout(timerId);
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
    };
  }, [notifications.length, currentIndex, forceUpdate]);

  // --- Render notification ---
  const renderNotification = (item) => {
    switch (item.type) {
      case "qi":
        return (
          <QualityIssueNotification
            data={item.data}
            title="Quality Issue"
            bgColor="#93C5FD"
            color="#000000"
            highlightText="#f7451e"
          />
        );
      case "tn":
        return (
          <NewModelNotification
            data={item.data}
            title="New Model"
            bgColor="#f2f3f4"
            color="#000"
            highlightText="#ff0000"
          />
        );
      case "lna":
        return (
          <ModelChangeNotification
            data={item.data}
            title="Model Change"
            bgColor="#DFFF00"
            color="#000"
            highlightText="#5b2c6f"
          />
        );
      case "downtime":
        return (
          <DowntimeNotification
            data={item.data}
            title="Downtime"
            bgColor="#e42c2c"
            color="#fff"
            highlightText="#ecff00"
          />
        );
      case "downtimeStatus2":
        return (
          <DowntimeStatus2Notification
            data={item.data}
            title="Downtime"
            bgColor="#e42c2c"
            color="#fff"
            highlightText="#ecff00"
          />
        );
      case "stopline":
        return (
          <DigitalAndonNotification
            data={item.data}
            title="Digital Andon"
            bgColor="#ebe692"
            color="#000"
            highlightText="#ff0000"
          />
        );
      default:
        return null;
    }
  };

  // Tính validIndex an toàn cho render
  const validIndex =
    notifications.length > 0
      ? Math.min(currentIndex, notifications.length - 1)
      : 0;
  const currentNotification = notifications[validIndex];

  return (
    <>
      {currentNotification ? (
        <div
          style={{
            width: "100vw",
            height: "100vh",
          }}
          key={`${currentNotification.id}-${forceUpdate}`}
        >
          {renderNotification(currentNotification)}
        </div>
      ) : (
        <DefaultPage />
      )}
    </>
  );
}
