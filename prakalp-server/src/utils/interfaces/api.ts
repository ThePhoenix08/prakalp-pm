export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, any>;
}

export interface ApiErrorResponse<T = any> extends ApiResponse<T> {
  success: false;
  errorCode: string;
  details?: any;
}