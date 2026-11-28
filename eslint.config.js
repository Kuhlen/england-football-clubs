import prettier from "eslint-config-prettier";
import path from "node:path";
import js from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";

const gitignorePath = path.resolve(import.meta.dirname, ".gitignore");

// Lucide barrel = one 723 KB chunk. Import per icon.
const lucideBarrel = {
    name: "@lucide/svelte",
    message: "Import per icon: @lucide/svelte/icons/<name>.",
};

// index.ts and its component import each other if lib/ pulls its own barrel.
const libBarrel = {
    name: "#lib",
    message: "Inside lib/ use relative paths, not the #lib barrel.",
};

// Strict. Used by .ts and .svelte alike.
const strictTypeRules = {
    "@typescript-eslint/explicit-function-return-type": [
        "error",
        {
            allowExpressions: true,
            allowTypedFunctionExpressions: true,
            allowHigherOrderFunctions: true,
            allowDirectConstAssertionInArrowFunctions: true,
            allowConciseArrowFunctionExpressionsStartingWithVoid: true,
        },
    ],
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
    "@typescript-eslint/array-type": ["error", { default: "array" }],
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": [
        "error",
        {
            argsIgnorePattern: "^_",
            varsIgnorePattern: "^_",
        },
    ],
    "no-restricted-imports": ["error", { paths: [lucideBarrel] }],
};

export default defineConfig(
    includeIgnoreFile(gitignorePath),
    js.configs.recommended,
    ts.configs.recommended,
    svelte.configs.recommended,
    prettier,
    svelte.configs.prettier,

    {
        languageOptions: { globals: { ...globals.browser, ...globals.node } },
        rules: {
            // typescript-eslint: do not use no-undef on TypeScript projects.
            // https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
            "no-undef": "off",
        },
    },

    // Type-aware. Catches the tx nobody awaited.
    // *.svelte.ts excluded: svelte parser, handled by the Svelte block.
    {
        files: ["**/*.ts"],
        ignores: ["**/*.svelte.ts"],
        extends: [ts.configs.recommendedTypeChecked],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: strictTypeRules,
    },

    // Svelte. One block, not two that overwrite each other.
    {
        files: ["**/*.svelte", "**/*.svelte.ts", "**/*.svelte.js"],
        // No projectService: no rule below needs type info, and a TS program per
        // .svelte file costs 5 min over src/ against 6 s without. Re-add only
        // with a rule that needs types, and not for ui/ — the shadcn copies drag
        // in the whole bits-ui type surface, 95 s of the 5 min on their own.
        languageOptions: {
            parserOptions: {
                extraFileExtensions: [".svelte"],
                parser: ts.parser,
            },
        },
        rules: {
            ...strictTypeRules,
            "no-undef": "off",
            "svelte/no-at-debug-tags": "error",
            "svelte/require-each-key": "error",
            // Every internal <a> goes through resolvePath(), which the rule cannot
            // see through: resolve() refuses a variable argument, see
            // route.utils.ts. goto/pushState/replaceState stay checked.
            "svelte/no-navigation-without-resolve": ["error", { ignoreLinks: true }],
            // Off to allow $state + $effect (Svelte 5).
            "svelte/prefer-writable-derived": "off",
            // `prop = $bindable()` reads as a useless assignment: the default is
            // never consumed inside the component, because the value travels out
            // through bind:. The rule models local dataflow, not the binding.
            "no-useless-assignment": "off",
        },
    },

    // shadcn-svelte copies, overwritten by `shadcn-svelte update`.
    // no-navigation-without-resolve off here only: Button forwards href as-is,
    // the caller resolves.
    {
        files: ["src/lib/components/ui/**", "src/lib/utils/cn.utils.ts"],
        rules: {
            "@typescript-eslint/explicit-function-return-type": "off",
            "svelte/no-navigation-without-resolve": "off",
        },
    },

    // lib/ must not pull its own barrel.
    {
        files: ["src/lib/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [lucideBarrel, libBarrel],
                    patterns: [{ regex: "^#lib/", message: "Inside lib/ import relative." }],
                },
            ],
        },
    },

    // Screens sit in lib/ but import with #lib/ outside their own folder.
    {
        files: ["src/lib/components/screens/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [lucideBarrel, libBarrel],
                    patterns: [
                        {
                            regex: "^\\.\\./",
                            message: "Screens: #lib/… for anything outside own folder.",
                        },
                    ],
                },
            ],
        },
    },

    // Config files: outside tsconfig, so type-aware off.
    {
        files: ["*.config.js", "*.config.ts", "eslint.config.js"],
        extends: [ts.configs.disableTypeChecked],
        languageOptions: {
            globals: { ...globals.node },
            parserOptions: { projectService: false, project: false },
        },
        rules: {
            "@typescript-eslint/no-explicit-any": "warn",
            "@typescript-eslint/explicit-function-return-type": "off",
            "@typescript-eslint/no-require-imports": "off",
            "no-undef": "off",
        },
    },
);
