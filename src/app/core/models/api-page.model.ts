export interface ApiPageRequest {
  q?: string;
  page?: number;
  size?: number;
}

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ApiPageResponse<T> {
  success: boolean;
  message: string | null;
  data: PageResult<T>;
  timestamp: string | null;
}
