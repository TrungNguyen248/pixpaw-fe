export interface Category {
  id: number;
  name: string;
  slug: string;
  children?: Category[];
  is_active?: boolean;
}

export interface ProductVariant {
  id: string;
  sku_code: string;
  size: string;
  color: string;
  stock_quantity: number;
  price_adjustment: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  images: string[]; // Mảng string url
  category_name?: string;
  category: Category;
  is_customizable: boolean;
  is_best_seller: boolean;
  is_new: boolean;
  // Các trường variants hay sold_count có thể optional ở list view
  variants?: ProductVariant[];
}
