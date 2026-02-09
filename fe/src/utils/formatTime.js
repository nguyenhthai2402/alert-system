export const calculateElapsedTime = (baseSeconds, startRealTime) => {
  if (baseSeconds === undefined || baseSeconds === null) return "00:00:00";

  const elapsedSeconds = startRealTime
    ? Math.floor((Date.now() - startRealTime) / 1000)
    : 0;

  const totalSeconds = baseSeconds + elapsedSeconds;

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");
};
