export const formatFixer = (fixer) => {
  if (fixer === "TM") return "Thợ máy";
  if (fixer === "TD") return "Cơ điện";
  return fixer || "-";
};
