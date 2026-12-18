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
 * Maps wheel state onto the shape react-custom-roulette expects.
 * Only https:// image URLs are ever passed through, so nothing
 * insecure can end up rendered on the wheel or the winner banner.
 */
export function toWheelData(state: WheelState) {
    return state.options.map((option) => ({
        option: option.name,
        image: isSecureImageUrl(option.imageUrl)
            ? { uri: option.imageUrl }
            : null,
    }));
}
