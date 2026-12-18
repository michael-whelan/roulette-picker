import {
    MAX_OPTIONS,
    WheelOption,
    WheelState,
    isSecureImageUrl,
} from "./state.ts";

export class GroupParseError extends Error {}

/**
 * Validates imported/exported group JSON: { title: string,
 * options: [{ name: string, imageUrl: string }] } with https-only
 * image URLs and at most MAX_OPTIONS options. Throws GroupParseError
 * with a human-readable message when the shape is wrong.
 */
export function parseGroupJson(text: string): WheelState {
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        throw new GroupParseError("That file is not valid JSON.");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new GroupParseError("Expected a JSON object.");
    }

    const { title, options } = parsed as Record<string, unknown>;
    if (typeof title !== "string") {
        throw new GroupParseError('"title" must be a string.');
    }
    if (!Array.isArray(options)) {
        throw new GroupParseError('"options" must be an array.');
    }
    if (options.length > MAX_OPTIONS) {
        throw new GroupParseError(
            `A wheel can hold at most ${MAX_OPTIONS} options.`
        );
    }

    const cleaned: WheelOption[] = options.map(
        (option: unknown, index: number) => {
            if (!option || typeof option !== "object") {
                throw new GroupParseError(
                    `Option ${index + 1} must be an object.`
                );
            }
            const { name, imageUrl } = option as Record<string, unknown>;
            if (typeof name !== "string") {
                throw new GroupParseError(
                    `Option ${index + 1}: "name" must be a string.`
                );
            }
            if (typeof imageUrl !== "string") {
                throw new GroupParseError(
                    `Option ${index + 1}: "imageUrl" must be a string.`
                );
            }
            if (imageUrl !== "" && !isSecureImageUrl(imageUrl)) {
                throw new GroupParseError(
                    `Option ${index + 1}: image URLs must start with https://`
                );
            }
            return { name, imageUrl };
        }
    );

    return { title, options: cleaned };
}

/** Sanitises a wheel title into a safe download filename. */
export function exportFileName(title: string): string {
    const base = title
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return `${base || "group"}.json`;
}
