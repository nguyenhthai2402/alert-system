import { useEffect, useState } from "react";

// Import tất cả ảnh downtime (1–4)
import downtime1 from "../assets/downtime-img/1.jpg";
import downtime2 from "../assets/downtime-img/2.jpg";
import downtime3 from "../assets/downtime-img/3.jpg";
import downtime4 from "../assets/downtime-img/4.jpg";

// Import tất cả ảnh evaluation-criteria (1–9)
import eval1 from "../assets/evaluation-criteria/1.jpg";
import eval2 from "../assets/evaluation-criteria/2.jpg";
import eval3 from "../assets/evaluation-criteria/3.jpg";
import eval4 from "../assets/evaluation-criteria/4.jpg";
import eval5 from "../assets/evaluation-criteria/5.jpg";
import eval6 from "../assets/evaluation-criteria/6.jpg";
import eval7 from "../assets/evaluation-criteria/7.jpg";
import eval8 from "../assets/evaluation-criteria/8.jpg";
import eval9 from "../assets/evaluation-criteria/9.jpg";

// 1
import img1 from "../assets/1/1.png";
import img2 from "../assets/1/2.png";
import img3 from "../assets/1/3.png";
// import img4 from "../assets/1/4.png";
import img5 from "../assets/1/5.png";
import img6 from "../assets/1/6.png";
import img7 from "../assets/1/7.png";
import img8 from "../assets/1/8.png";

// video
// import video from "../assets/video-giay.mp4";
export default function DefaultPage() {
  // Danh sách toàn bộ ảnh
  const images = [
    downtime1,
    downtime2,
    downtime3,
    downtime4,
    //
    eval1,
    eval2,
    eval3,
    eval4,
    eval5,
    eval6,
    eval7,
    eval8,
    eval9,
    //
    img1,
    img2,
    img3,
    // img4,
    img5,
    img6,
    img7,
    img8,
    //
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Tạo interval 10 giây đổi ảnh
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 10000);

    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <>
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#000",
          overflow: "hidden",
        }}
      >
        <img
          src={images[index]}
          alt={`Slide ${index + 1}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </div>
    </>
  );
}

// import video from "../assets/video-giay.mp4";

// export default function DefaultPage() {
//   return (
//     <div
//       style={{
//         width: "100vw",
//         height: "100vh",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         background: "#000",
//         overflow: "hidden",
//       }}
//     >
//       <video
//         src={video}
//         autoPlay
//         loop
//         muted={true}
//         controls={false}
//         style={{
//           width: "100%",
//           height: "100%",
//           objectFit: "contain",
//         }}
//       />
//     </div>
//   );
// }
