import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps async route handlers so unhandled promise rejections
 * are forwarded to Express error middleware — eliminates try/catch boilerplate.
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
