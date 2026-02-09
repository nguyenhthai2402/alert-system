import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config/BaseURL";

const IpDeviceComponent = () => {
  const [ip, setIp] = useState("");

  useEffect(() => {
    axios
      .get(`${BASE_URL}/api/get-ip`)
      .then((res) => setIp(res.data.ip))
      .catch((err) => console.error("Get IP error:", err));
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: "4px",
        left: "4px",
        background: "#000",
        color: "#fff",
        border: "2px solid #fff",
        padding: "2px 4px",
        borderRadius: "5px",
        fontSize: "18px",
        zIndex: 9999,
      }}
    >
      {ip || "Loading..."}
    </div>
  );
};

export default IpDeviceComponent;
