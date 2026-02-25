// store/features/customSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_LAYER_CONFIG } from "@/utils/constants";

export type Side = "front" | "back";

export interface Layer {
  id: string;
  url: string;
  x: number; // 0-100 (%)
  y: number; // 0-100 (%)
  scale: number; // Kích thước thực tế (meters) - đại diện cho chiều cao hoặc chiều rộng cơ sở
  rotation: number; // Degree
  aspect: number; // Tỷ lệ khung hình của ảnh (Width / Height)
}

interface CustomState {
  bagColor: string;
  activeSide: Side;
  frontLayers: Layer[];
  backLayers: Layer[];
  selectedLayerId: string | null;
}

const initialState: CustomState = {
  bagColor: "#ffffff",
  activeSide: "front",
  frontLayers: [],
  backLayers: [],
  selectedLayerId: null,
};

const customSlice = createSlice({
  name: "custom",
  initialState,
  reducers: {
    setBagColor: (state, action: PayloadAction<string>) => {
      state.bagColor = action.payload;
    },
    setActiveSide: (state, action: PayloadAction<Side>) => {
      state.activeSide = action.payload;
      state.selectedLayerId = null; // Bỏ chọn khi đổi mặt
    },
    addLayer: (state, action: PayloadAction<{ side: Side; layer: Layer }>) => {
      const target =
        action.payload.side === "front" ? "frontLayers" : "backLayers";
      state[target].push(action.payload.layer);
      state.selectedLayerId = action.payload.layer.id;
    },
    updateSelectedLayer: (state, action: PayloadAction<Partial<Layer>>) => {
      if (!state.selectedLayerId) return;

      const target =
        state.activeSide === "front" ? "frontLayers" : "backLayers";
      const index = state[target].findIndex(
        (l) => l.id === state.selectedLayerId,
      );

      if (index !== -1) {
        state[target][index] = { ...state[target][index], ...action.payload };
      }
    },
    removeLayer: (state, action: PayloadAction<string>) => {
      const target =
        state.activeSide === "front" ? "frontLayers" : "backLayers";
      state[target] = state[target].filter((l) => l.id !== action.payload);
      if (state.selectedLayerId === action.payload)
        state.selectedLayerId = null;
    },
    setSelectedLayer: (state, action: PayloadAction<string | null>) => {
      state.selectedLayerId = action.payload;
    },
  },
});

export const {
  setBagColor,
  setActiveSide,
  addLayer,
  updateSelectedLayer,
  removeLayer,
  setSelectedLayer,
} = customSlice.actions;

export default customSlice.reducer;
