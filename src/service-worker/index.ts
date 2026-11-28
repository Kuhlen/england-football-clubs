import { self } from "$app/service-worker";
import { version } from "$app/env";
import { assets, immutable, prerendered } from "$app/manifest";

const APP_CACHE = `app-${version}`;
const CREST_CACHE = "crests";
const CREST_HOST = "crests.football-data.org";
const CREST_LIMIT = 50;
const SHELL = "/favorites";

// Manifest paths are base-relative; no base path is configured, so a leading slash suffices.
const toPathname = (path: string): string => (path.startsWith("/") ? path : `/${path}`);

const PRECACHE: string[] = [...immutable, ...assets, ...prerendered].map((entry) => toPathname(entry.path));
const STATIC = new Set(PRECACHE);

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(APP_CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(keys.filter((k) => k.startsWith("app-") && k !== APP_CACHE).map((k) => caches.delete(k))),
            ),
    );
});

// Opaque (no-cors img) responses report status 0, so a failed crest can look like a success.
// Serve the cached copy at once and refresh it in the background.
async function refreshCrest(cache: Cache, request: Request): Promise<Response | undefined> {
    try {
        const response = await fetch(request);
        if (response.ok || response.type === "opaque") {
            await cache.put(request, response.clone());
            const keys = await cache.keys();
            // keys() is insertion-ordered: drop the oldest overflow.
            await Promise.all(keys.slice(0, Math.max(0, keys.length - CREST_LIMIT)).map((k) => cache.delete(k)));
        }
        return response;
    } catch {
        return undefined;
    }
}

async function staleWhileRevalidateCrest(event: FetchEvent): Promise<Response> {
    const cache = await caches.open(CREST_CACHE);
    const hit = await cache.match(event.request);
    const refresh = refreshCrest(cache, event.request);
    if (hit) {
        event.waitUntil(refresh);
        return hit;
    }
    return (await refresh) ?? Response.error();
}

async function favoritesNavigation(request: Request): Promise<Response> {
    try {
        return await fetch(request);
    } catch (error) {
        // Client router renders /favorites/{id} from localStorage, so the shell serves both.
        const shell = await caches.match(SHELL);
        if (shell) return shell;
        throw error;
    }
}

// Offline start_url "/" (or any other page): redirect into the cached favourites shell.
async function otherNavigation(request: Request): Promise<Response> {
    try {
        return await fetch(request);
    } catch (error) {
        if (await caches.match(SHELL)) return Response.redirect(new URL(SHELL, self.location.origin).href, 302);
        throw error;
    }
}

async function cacheFirstStatic(request: Request, pathname: string): Promise<Response> {
    const hit = await caches.match(pathname);
    return hit ?? fetch(request);
}

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;
    const url = new URL(request.url);

    if (url.hostname === CREST_HOST && request.destination === "image") {
        event.respondWith(staleWhileRevalidateCrest(event));
        return;
    }
    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate" && (url.pathname === SHELL || url.pathname.startsWith(`${SHELL}/`))) {
        event.respondWith(favoritesNavigation(request));
        return;
    }
    if (request.mode === "navigate") {
        event.respondWith(otherNavigation(request));
        return;
    }
    if (STATIC.has(url.pathname) && url.pathname !== SHELL) {
        event.respondWith(cacheFirstStatic(request, url.pathname));
    }
});
