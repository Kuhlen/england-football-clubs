type LogFn = (msg: string, meta?: unknown) => void;

interface Logger {
    info: LogFn;
    warn: LogFn;
    error: LogFn;
}

export function createLogger(module: string): Logger {
    const tag = `[${module}]`;
    const emit =
        (fn: (...args: unknown[]) => void): LogFn =>
        (msg, meta) =>
            meta === undefined ? fn(tag, msg) : fn(tag, msg, meta);
    return { info: emit(console.info), warn: emit(console.warn), error: emit(console.error) };
}
