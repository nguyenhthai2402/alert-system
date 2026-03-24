const createConfig = (ips, config) =>
  Object.fromEntries(ips.map((ip) => [ip, config]));

const tvConfig = {
  // G4
  ...createConfig(
    [
      "172.16.36.195",
      "172.16.36.196",
      "172.16.36.197",
      "172.16.36.198",
      "172.16.36.199",
      "172.16.36.200",
      "172.16.36.201",
      "172.16.36.202",
      "172.16.36.203",
      "172.16.36.204",
    ],
    {
      downtimeFloor: "G-F4",
      articleLoc: "G-4",
      stoplineBuilding: "G4",
      transcodingFloor: "G-F4",
    },
  ),

  // G3
  ...createConfig(
    [
      "172.16.36.208",
      "172.16.36.209",
      "172.16.36.210",
      "172.16.36.211",
      "172.16.36.212",
      "172.16.36.213",
    ],
    {
      downtimeFloor: "G-F3",
      articleLoc: "G-3",
      stoplineBuilding: "G3",
      transcodingFloor: "G-F3",
    },
  ),

  // C2
  ...createConfig(
    [
      "172.16.35.37",
      "172.16.35.38",
      "172.16.35.39",
      "172.16.35.40",
      "172.16.35.41",
      "172.16.35.42",
    ],
    {
      downtimeFloor: "C-F2",
      articleLoc: "C-2",
      stoplineBuilding: "C2",
      transcodingFloor: "C-F2",
    },
  ),

  // B2
  ...createConfig(
    [
      "172.16.32.33",
      "172.16.32.34",
      "172.16.32.35",
      "172.16.32.36",
      "172.16.32.37",
      "172.16.32.38",
      "192.168.30.165",
    ],
    {
      downtimeFloor: "B-F2",
      articleLoc: "B-2",
      stoplineBuilding: "B2",
      transcodingFloor: "B-F2",
    },
  ),

  // A4
  ...createConfig(
    [
      "172.16.33.94",
      "172.16.33.95",
      "172.16.33.96",
      "172.16.33.97",
      "172.16.33.98",
      "172.16.33.99",
      "192.168.30.165",
    ],
    {
      downtimeFloor: "A-F4",
      articleLoc: "A-4",
      stoplineBuilding: "A4",
      transcodingFloor: "A-F4",
    },
  ),

  // A2
  ...createConfig(
    [
      "172.16.33.88",
      "172.16.33.89",
      "172.16.33.90",
      "172.16.33.91",
      "172.16.33.92",
      "172.16.33.93",
    ],
    {
      downtimeFloor: "A-F2",
      articleLoc: "A-2",
      stoplineBuilding: "A2",
      transcodingFloor: "A-F2",
    },
  ),

  // A1
  ...createConfig(
    [
      "172.16.33.82",
      "172.16.33.83",
      "172.16.33.84",
      "172.16.33.85",
      "172.16.33.86",
      "172.16.33.87",
    ],
    {
      downtimeFloor: "A-F1",
      articleLoc: "A-1",
      stoplineBuilding: "A1",
      transcodingFloor: "A-F1",
    },
  ),
};

module.exports = { tvConfig };
