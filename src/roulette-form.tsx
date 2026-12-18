import React, { useRef } from "react";
import "./roulette-form.css";
import {
    WheelState,
    MAX_OPTIONS,
    emptyOption,
    isSecureImageUrl,
} from "./state.ts";
import { StoredGroup } from "./storage.ts";

interface RouletteFormProps {
    state: WheelState;
    onChange: (next: WheelState) => void;
    groups: StoredGroup[];
    selectedGroupId: string;
    onSelectGroup: (id: string) => void;
    onSaveGroup: () => void;
    onSaveAsNewGroup: () => void;
    onDeleteGroup: () => void;
    onExportGroup: () => void;
    onImportFile: (file: File) => void;
}

export function RouletteForm({
    state,
    onChange,
    groups,
    selectedGroupId,
    onSelectGroup,
    onSaveGroup,
    onSaveAsNewGroup,
    onDeleteGroup,
    onExportGroup,
    onImportFile,
}: RouletteFormProps): JSX.Element {
    const { title, options } = state;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImportChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        if (file) {
            onImportFile(file);
        }
        // Reset so selecting the same file again still fires onChange.
        event.target.value = "";
    };

    const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ ...state, title: event.target.value });
    };

    const handleNameChange = (index: number, name: string) => {
        onChange({
            ...state,
            options: options.map((option, i) =>
                i === index ? { ...option, name } : option
            ),
        });
    };

    const handleUrlChange = (index: number, imageUrl: string) => {
        onChange({
            ...state,
            options: options.map((option, i) =>
                i === index ? { ...option, imageUrl } : option
            ),
        });
    };

    const handleAddField = () => {
        if (options.length >= MAX_OPTIONS) {
            return;
        }
        onChange({ ...state, options: [...options, emptyOption()] });
    };

    const handleRemoveField = (index: number) => {
        onChange({ ...state, options: options.filter((_, i) => i !== index) });
    };

    const canAdd = options.length < MAX_OPTIONS;

    return (
        <div className={"form"}>
            <div className={"title-field"}>
                <label htmlFor="wheel-title">Title:</label>
                <input
                    id="wheel-title"
                    value={title}
                    onChange={handleTitleChange}
                />
            </div>
            {options.map((option, index) => (
                <div key={index} className="option-card">
                    {options.length > 1 && (
                        <button
                            type="button"
                            className="remove-option"
                            aria-label={`Remove option ${index + 1}`}
                            onClick={() => {
                                handleRemoveField(index);
                            }}
                        >
                            ×
                        </button>
                    )}
                    <div className="field-row">
                        <label htmlFor={`name-${index}`}>
                            Name {index + 1}:
                        </label>
                        <input
                            id={`name-${index}`}
                            value={option.name}
                            onChange={(event) =>
                                handleNameChange(index, event.target.value)
                            }
                        />
                    </div>
                    <div className="field-row">
                        <label htmlFor={`url-${index}`}>
                            Image URL {index + 1}:
                        </label>
                        <input
                            type="url"
                            id={`url-${index}`}
                            placeholder="https://…"
                            value={option.imageUrl}
                            onChange={(event) =>
                                handleUrlChange(index, event.target.value)
                            }
                        />
                    </div>
                    {option.imageUrl !== "" &&
                        !isSecureImageUrl(option.imageUrl) && (
                            <small className="url-warning">
                                Only https:// image URLs are used.
                            </small>
                        )}
                </div>
            ))}
            <button
                type="button"
                className={"add"}
                onClick={handleAddField}
                disabled={!canAdd}
                title={
                    canAdd
                        ? undefined
                        : `A wheel can hold at most ${MAX_OPTIONS} options`
                }
            >
                {canAdd ? "Add Option" : `Option limit reached (${MAX_OPTIONS})`}
            </button>
            <div className={"memory-section"}>
                <label htmlFor="group-select">Saved groups: </label>
                <select
                    id="group-select"
                    value={selectedGroupId}
                    onChange={(event) => onSelectGroup(event.target.value)}
                >
                    <option value="">— Unsaved wheel —</option>
                    {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                            {group.title.trim() !== ""
                                ? group.title
                                : "(untitled)"}
                        </option>
                    ))}
                </select>
                <div className="group-buttons">
                    <button
                        type="button"
                        className={"add"}
                        onClick={onSaveGroup}
                        disabled={!selectedGroupId}
                        title={
                            selectedGroupId
                                ? undefined
                                : "Select a saved group first"
                        }
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        className={"add"}
                        onClick={onSaveAsNewGroup}
                    >
                        Save as new
                    </button>
                    <button
                        type="button"
                        className={"add"}
                        onClick={onDeleteGroup}
                        disabled={!selectedGroupId}
                        title={
                            selectedGroupId
                                ? undefined
                                : "Select a saved group first"
                        }
                    >
                        Delete
                    </button>
                </div>
                <div className="group-buttons">
                    <button type="button" className={"add"} onClick={onExportGroup}>
                        Export
                    </button>
                    <button
                        type="button"
                        className={"add"}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Import
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        style={{ display: "none" }}
                        onChange={handleImportChange}
                    />
                </div>
            </div>
        </div>
    );
}
