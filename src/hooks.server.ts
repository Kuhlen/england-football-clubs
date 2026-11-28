import type { ServerInit } from "@sveltejs/kit/hooks";

// Loads config once per instance; the narrowing check there throws if the token is absent.
export const init: ServerInit = async () => {
    await import("#lib/server/shared/env");
};
