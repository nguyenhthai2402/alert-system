import io from "socket.io-client";

export const BASE_URL = "http://192.168.30.100:4000";

export const socket = io(`${BASE_URL}`, {
  transports: ["websocket"],
});
