export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public details?: any;

  constructor(message: string, statusCode: number = 500, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

export enum ErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  CONFLICT_ERROR = 'CONFLICT_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

export const createValidationError = (message: string, details?: any) => {
  return new AppError(message, 400, {
    type: ErrorType.VALIDATION_ERROR,
    ...details,
  });
};

export const createAuthenticationError = (message: string = '인증이 필요합니다.') => {
  return new AppError(message, 401, {
    type: ErrorType.AUTHENTICATION_ERROR,
  });
};

export const createAuthorizationError = (message: string = '권한이 없습니다.') => {
  return new AppError(message, 403, {
    type: ErrorType.AUTHORIZATION_ERROR,
  });
};

export const createNotFoundError = (resource: string = '리소스') => {
  return new AppError(`${resource}를 찾을 수 없습니다.`, 404, {
    type: ErrorType.NOT_FOUND_ERROR,
  });
};

export const createConflictError = (message: string) => {
  return new AppError(message, 409, {
    type: ErrorType.CONFLICT_ERROR,
  });
};

export const createInternalError = (message: string = '서버 내부 오류가 발생했습니다.') => {
  return new AppError(message, 500, {
    type: ErrorType.INTERNAL_ERROR,
  });
};

