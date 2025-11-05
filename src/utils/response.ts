import { Response } from 'express';

export const sendSuccess = (
  res: Response,
  data: any,
  message: string = '성공',
  statusCode: number = 200
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendPaginatedResponse = (
  res: Response,
  data: any[],
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  },
  message: string = '성공'
): Response => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      totalPages: pagination.totalPages,
      hasNextPage: pagination.page < pagination.totalPages,
      hasPrevPage: pagination.page > 1,
    },
  });
};

export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 500,
  details?: any
): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(details && { details }),
  });
};

