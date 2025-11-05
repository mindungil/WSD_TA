import { Request, Response, NextFunction } from 'express';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { asyncHandler } from '../middlewares/error.middleware';

export abstract class BaseController {
  protected success(
    res: Response,
    data: any,
    message: string = '성공',
    statusCode: number = 200
  ) {
    return sendSuccess(res, data, message, statusCode);
  }

  protected paginated(
    res: Response,
    data: any[],
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    },
    message: string = '성공'
  ) {
    return sendPaginatedResponse(res, data, pagination, message);
  }

  protected asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
  ) {
    return asyncHandler(fn);
  }
}

