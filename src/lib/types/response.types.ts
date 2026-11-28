export type ServiceRes<T> =
    | { success: true; data: T; message?: string }
    | { success: false; message: string; code?: "RATE_LIMITED" | "NOT_FOUND" | "UPSTREAM" };
