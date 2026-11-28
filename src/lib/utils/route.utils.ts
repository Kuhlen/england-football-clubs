import { resolve } from "$app/paths";

// resolve() types reject a variable path; one cast here instead of at every call site.
export function resolvePath(path: string): string {
    return resolve(path as "/");
}
