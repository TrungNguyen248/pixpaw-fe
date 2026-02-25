// utils/constants.ts

export const BAG_CONSTANTS = {
  // Kích thước vùng in thật ngoài đời (Meters)
  PRINT_AREA_WIDTH: 0.3,
  PRINT_AREA_HEIGHT: 0.3,

  // Độ sâu của Decal (đủ nhỏ để ôm sát bề mặt nhưng không bị clipping)
  DECAL_DEPTH: 0.1,

  // Giới hạn zoom/scale cho ảnh
  MIN_SCALE: 0.05,
  MAX_SCALE: 0.3, // Tối đa bằng kích thước túi
};

export const DEFAULT_LAYER_CONFIG = {
  scale: 0.15, // Kích thước mặc định (meters)
  x: 50, // Center (50%)
  y: 50, // Center (50%)
  rotation: 0, // Độ
};
