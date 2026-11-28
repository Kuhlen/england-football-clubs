import { browser } from "$app/env";

type Theme = "light" | "dark";

// Browser-only UI state: safe as a module singleton, never written during SSR.
let current = $state<Theme>("light");

function read(): Theme {
    return browser && document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// Browser chrome colour follows the class toggle, not the OS preference.
function setThemeColor(): void {
    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", current === "dark" ? "#0f1211" : "#f3f4f1");
}

export const theme: { readonly current: Theme; sync(): void; toggle(): void } = {
    get current(): Theme {
        return current;
    },
    // Pulls the class set by the app.html script into state after hydration.
    sync(): void {
        current = read();
        setThemeColor();
    },
    toggle(): void {
        if (!browser) return;
        current = read() === "dark" ? "light" : "dark";
        document.documentElement.classList.toggle("dark", current === "dark");
        setThemeColor();
        try {
            localStorage.setItem("theme", current);
        } catch {
            // Storage blocked: theme still applies for this visit.
        }
    },
};
