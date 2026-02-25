import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { cartService } from "@/services/cart.service";
import { RootState } from "@/store/store";
import { Product, ProductVariant } from "@/types/product";

// Types
export interface CartItem {
  cart_item_id: string; // ID của dòng trong giỏ hàng (để xóa/sửa)
  product_id?: string; // ID sản phẩm (để link)
  variant_id: string; // ID biến thể
  slug?: string; // Slug để redirect
  name: string;
  image: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  stock?: number; // Để limit số lượng nhập
}

interface CartState {
  items: CartItem[];
  selectedItems: string[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  loading: boolean;
}

const initialState: CartState = {
  items: [],
  selectedItems: [],
  totalItems: 0,
  totalPrice: 0,
  isOpen: false,
  loading: false,
};

interface AddToCartThunkPayload {
  product_variant_id: string; // ID để gửi API
  quantity: number; // Số lượng để gửi API
  product: Product; // Data để lưu LocalStorage (nếu Guest)
  variant: ProductVariant; // Data để lưu LocalStorage (nếu Guest)
}

// --- HELPER ---
const mapApiToCartItem = (apiItem: any): CartItem => {
  return {
    cart_item_id: apiItem.id, // ID từ API trả về (UUID)
    product_id: "", // API hiện tại chưa trả về (Cần BE bổ sung nếu muốn link)
    variant_id: apiItem.variant_id, // API hiện tại chưa trả về (Cần BE bổ sung để re-order)
    slug: "", // API hiện tại chưa trả về
    name: apiItem.product_name,
    // Nếu API trả về variant_image rỗng, dùng ảnh placeholder
    image: apiItem.variant_image || "/placeholder.jpg",
    color: apiItem.color,
    size: apiItem.size,
    price: apiItem.price,
    quantity: apiItem.quantity,
    stock: 99, // API chưa trả về stock, tạm để 99
  };
};

const mapLocalToCartItem = (localItem: any): CartItem => {
  // Tính giá (Base + Adjustment)
  const price =
    localItem.product.base_price + (localItem.variant.price_adjustment || 0);

  return {
    cart_item_id: localItem.id, // ID tự tạo `${prodId}-${varId}`
    product_id: localItem.product.id,
    variant_id: localItem.variant.id,
    slug: localItem.product.slug,
    name: localItem.product.name,
    image: localItem.product.images?.[0] || "/placeholder.jpg",
    color: localItem.variant.color,
    size: localItem.variant.size,
    price: price,
    quantity: localItem.quantity,
    stock: localItem.variant.stock_quantity,
  };
};

const saveToLocal = (items: CartItem[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("pixpaw_cart", JSON.stringify(items));
  }
};

const getFromLocal = (): CartItem[] => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem("pixpaw_cart");
    return data ? JSON.parse(data) : [];
  }
  return [];
};

const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return { totalItems, totalPrice };
};
// --- THUNKS ---

// 1. INIT CART (Chạy khi F5 hoặc Login xong)
export const initCart = createAsyncThunk(
  "cart/init",
  async (_, { getState }) => {
    const state = getState() as RootState;

    // CASE A: USER (GỌI API)
    if (state.auth.isAuthenticated) {
      const res: any = await cartService.getCart();
      // API trả về: { data: { items: [...] } }
      const apiItems = res.data.items || [];
      // Map toàn bộ items từ API sang format chuẩn
      return apiItems.map(mapApiToCartItem);
    }

    // CASE B: GUEST (LẤY LOCAL)
    else {
      if (typeof window !== "undefined") {
        const localData = localStorage.getItem("pixpaw_cart");
        if (localData) {
          const parsed = JSON.parse(localData);
          // Map local object sang format chuẩn
          return parsed.map(mapLocalToCartItem);
        }
      }
      return [];
    }
  },
);
// 2. ADD TO CART
export const addToCart = createAsyncThunk(
  "cart/add",
  async (
    payload: {
      product_variant_id: string;
      quantity: number;
      product: Product;
      variant: ProductVariant;
    },
    { getState, dispatch, rejectWithValue },
  ) => {
    const state = getState() as RootState;
    const { product_variant_id, quantity, product, variant } = payload;

    // USER: Gọi API
    if (state.auth.isAuthenticated) {
      try {
        await cartService.addToCart({ product_variant_id, quantity });
        dispatch(initCart()); // Load lại để đồng bộ
        return null;
      } catch (err: any) {
        return rejectWithValue(err.message);
      }
    }
    // CASE B: GUEST (CHƯA LOGIN) -> LƯU LOCAL STORAGE
    else {
      // Trả về full object để Reducer tự xử lý lưu vào state/local
      const rawLocalItem = {
        id: `${product.id}-${variant.id}`,
        product,
        variant,
        quantity,
      };
      return mapLocalToCartItem(rawLocalItem);
    }
  },
);

// 3. REMOVE ITEM
export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (itemId: string, { getState, dispatch, rejectWithValue }) => {
    const state = getState() as RootState;

    if (state.auth.isAuthenticated) {
      try {
        await cartService.removeItem(itemId); // itemId là ID trong DB
        dispatch(initCart());
        return null;
      } catch (err: any) {
        return rejectWithValue(err.message);
      }
    } else {
      return itemId; // itemId là ID tạm để filter local
    }
  },
);

// 4. UPDATE ITEM QUANTITY
export const updateCartQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async (
    payload: { cart_item_id: string; quantity: number },
    { getState, dispatch, rejectWithValue },
  ) => {
    const state = getState() as RootState;
    const { cart_item_id, quantity } = payload;

    // Validate: Không cho phép số lượng < 1
    if (quantity < 1) return rejectWithValue("Quantity must be at least 1");

    // CASE A: USER (GỌI API)
    if (state.auth.isAuthenticated) {
      try {
        // Gọi API cập nhật
        await cartService.updateQuantity({ cart_item_id, quantity });

        // Load lại giỏ hàng để cập nhật UI & Tổng tiền chuẩn từ Server
        dispatch(initCart());
        return null;
      } catch (err: any) {
        return rejectWithValue(err.message);
      }
    }

    // CASE B: GUEST (SỬA LOCAL STORAGE)
    else {
      if (typeof window !== "undefined") {
        const localData = localStorage.getItem("pixpaw_cart");
        if (localData) {
          const rawItems = JSON.parse(localData);

          // Tìm item trong mảng Raw (dữ liệu gốc chưa map)
          const itemIndex = rawItems.findIndex(
            (i: any) => i.id === cart_item_id,
          );

          if (itemIndex > -1) {
            // Cập nhật số lượng
            rawItems[itemIndex].quantity = quantity;

            // Lưu ngược lại vào LocalStorage
            localStorage.setItem("pixpaw_cart", JSON.stringify(rawItems));

            // Dispatch initCart để Redux tự map lại dữ liệu mới lên UI
            dispatch(initCart());
          }
        }
      }
      return null;
    }
  },
);

// --- SLICE ---
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },
    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
    },
    toggleSelectItem: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.selectedItems.includes(id)) {
        state.selectedItems = state.selectedItems.filter((i) => i !== id);
      } else {
        // Chỉ cho phép add nếu ID này thực sự tồn tại trong items (An toàn)
        const exists = state.items.some((i) => i.cart_item_id === id);
        if (exists) state.selectedItems.push(id);
      }
    },
    toggleSelectAll: (state) => {
      // Kiểm tra xem ĐÃ chọn hết các item hiện có chưa
      const allSelected =
        state.items.length > 0 &&
        state.items.every((i) => state.selectedItems.includes(i.cart_item_id));

      if (allSelected) {
        state.selectedItems = []; // Nếu đã chọn hết -> Bỏ chọn tất cả
      } else {
        state.selectedItems = state.items.map((i) => i.cart_item_id); // Chọn tất cả
      }
    },
  },
  extraReducers: (builder) => {
    // INIT
    builder.addCase(initCart.fulfilled, (state, action) => {
      if (action.payload) {
        state.items = action.payload;
        const totals = calculateTotals(state.items);
        state.totalItems = totals.totalItems;
        state.totalPrice = totals.totalPrice;
        state.selectedItems = state.selectedItems.filter((id) =>
          state.items.some((item) => item.cart_item_id === id),
        );
      }
    });

    // ADD (Chỉ xử lý phần Guest ở đây, User đã handle trong thunk)
    builder.addCase(addToCart.fulfilled, (state, action) => {
      if (action.payload) {
        const newItem = action.payload as CartItem; // Lúc này đã là dạng chuẩn

        // Tìm xem item đã có trong state chưa (dựa trên cart_item_id hoặc variant_id)
        const existingItem = state.items.find(
          (i) =>
            (i.variant_id && i.variant_id === newItem.variant_id) ||
            i.cart_item_id === newItem.cart_item_id,
        );

        if (existingItem) {
          existingItem.quantity += newItem.quantity;
        } else {
          state.items.push(newItem);
        }

        // Tính toán lại tổng
        const totals = calculateTotals(state.items);
        state.totalItems = totals.totalItems;
        state.totalPrice = totals.totalPrice;

        // Lưu lại vào LocalStorage (Lưu dạng raw - bạn cần xử lý syncLocalStorage ở đây cho chuẩn)
      }
    });

    // REMOVE (Chỉ xử lý phần Guest)
    builder.addCase(removeFromCart.fulfilled, (state, action) => {
      if (action.payload) {
        const idToRemove = action.payload;

        // Xóa khỏi danh sách items
        state.items = state.items.filter((i) => i.cart_item_id !== idToRemove);

        // [QUAN TRỌNG] Xóa luôn khỏi danh sách selectedItems nếu đang chọn
        state.selectedItems = state.selectedItems.filter(
          (id) => id !== idToRemove,
        );

        // Tính lại tổng tiền/số lượng...
        // (Code tính totals của bạn...)
        const totals = calculateTotals(state.items);
        state.totalItems = totals.totalItems;
        state.totalPrice = totals.totalPrice;
      }
    });
  },
});

export const { toggleCart, clearCart, toggleSelectItem, toggleSelectAll } =
  cartSlice.actions;
export default cartSlice.reducer;
