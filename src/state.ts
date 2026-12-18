export interface WheelOption {
    name: string;
    imageUrl: string;
}

export interface WheelState {
    title: string;
    options: WheelOption[];
}

/** Hard cap on the number of options a wheel may hold. */
export const MAX_OPTIONS = 50;

export function isSecureImageUrl(url: string): boolean {
    return typeof url === "string" && url.startsWith("https://");
}

export function emptyOption(): WheelOption {
    return { name: "", imageUrl: "" };
}

export function defaultState(): WheelState {
    return { title: "Roulette picker", options: [emptyOption()] };
}

/**
 * One spinnable entry: the original option (for removing the winner)
 * plus the shape react-custom-roulette expects. Options with empty
 * names are ignored, and only https:// image URLs pass through.
 */
export interface WheelEntry {
    option: WheelOption;
    wheel: { option: string; image: { uri: string } | null };
}

export function wheelEntries(state: WheelState): WheelEntry[] {
    return state.options
        .filter((option) => option.name.trim() !== "")
        .map((option) => ({
            option,
            wheel: {
                option: option.name,
                image: isSecureImageUrl(option.imageUrl)
                    ? { uri: option.imageUrl }
                    : null,
            },
        }));
}
