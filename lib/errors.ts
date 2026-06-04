export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function toHttpResponse(error: unknown): { message: string; status: number } {
  if (error instanceof AppError) {
    return { message: error.message, status: error.statusCode }
  }
  if (error instanceof Error) {
    return { message: error.message, status: 500 }
  }
  return { message: 'An unexpected error occurred', status: 500 }
}
