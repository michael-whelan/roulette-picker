import { WheelState } from "./state.ts";

export interface StoredGroup {
    id: string;
    title: string;
    options: WheelState["options"];
    updatedAt: number;
    /** SHA-256 of the normalised title + options, used to stop duplicate saves. */
    hash: string;
}

const GROUPS_KEY = "roulette-groups";
const LAST_GROUP_KEY = "roulette-last-group";

export function loadGroups(): Record<string, StoredGroup> {
    try {
        const raw = localStorage.getItem(GROUPS_KEY);
        if (!raw) {
            return {};
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") {
            return {};
        }
        return parsed as Record<string, StoredGroup>;
    } catch {
        return {};
    }
}

function persistGroups(groups: Record<string, StoredGroup>): void {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
}

export function saveGroup(group: StoredGroup): void {
    const groups = loadGroups();
    groups[group.id] = group;
    persistGroups(groups);
}

export function deleteGroup(id: string): void {
    const groups = loadGroups();
    delete groups[id];
    persistGroups(groups);
    if (loadLastGroupId() === id) {
        clearLastGroupId();
    }
}

export function loadLastGroupId(): string | null {
    return localStorage.getItem(LAST_GROUP_KEY);
}

export function setLastGroupId(id: string): void {
    localStorage.setItem(LAST_GROUP_KEY, id);
}

function clearLastGroupId(): void {
    localStorage.removeItem(LAST_GROUP_KEY);
}

export function newGroupId(): string {
    return `g-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;
}

export function groupToState(group: StoredGroup): WheelState {
    return { title: group.title, options: group.options };
}

/** Normalises a wheel so equivalent groups produce identical hashes. */
function canonicalForm(state: WheelState): string {
    return JSON.stringify({
        title: state.title.trim(),
        options: state.options.map((option) => ({
            name: option.name.trim(),
            imageUrl: option.imageUrl.trim(),
        })),
    });
}

export async function groupHash(state: WheelState): Promise<string> {
    const bytes = new TextEncoder().encode(canonicalForm(state));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

/**
 * Returns the first saved group whose content hash matches the given
 * wheel state, so "Save as new" can select it instead of duplicating.
 */
export async function findDuplicateGroup(
    state: WheelState,
    groups: Record<string, StoredGroup>
): Promise<StoredGroup | null> {
    const hash = await groupHash(state);
    for (const group of Object.values(groups)) {
        if (group.hash === hash) {
            return group;
        }
    }
    return null;
}
