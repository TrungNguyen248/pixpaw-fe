export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PagingResponse<T> {
  paging: { page: number; limit: number; total: number; total_page: number };
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_page: number;
}
