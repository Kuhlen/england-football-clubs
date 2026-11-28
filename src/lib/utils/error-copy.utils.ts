export const ERROR_BODY = "Wait about a minute, then reload this page. Your favourite clubs still open.";

export function errorTitle(code: string | undefined): string {
    return code === "RATE_LIMITED" ? "The data server is busy" : "Club data could not be loaded";
}
