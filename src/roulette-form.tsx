import React from "react";
import "./roulette-form.css";
import {
    WheelState,
    MAX_OPTIONS,
    emptyOption,
    isSecureImageUrl,
} from "./state.ts";

interface RouletteFormProps {
    state: WheelState;
    onChange: (next: WheelState) => void;
}

export function RouletteForm({
    state,
    onChange,
}: RouletteFormProps): JSX.Element {
    const { title, options } = state;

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
                <div key={index} className="option-section">
                    <div className="name-field">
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
                    <div className="image-field">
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
                        {option.imageUrl !== "" &&
                            !isSecureImageUrl(option.imageUrl) && (
                                <small className="url-warning">
                                    Only https:// image URLs are used.
                                </small>
                            )}
                    </div>
                    {options.length > 1 && (
                        <button
                            type="button"
                            onClick={() => {
                                handleRemoveField(index);
                            }}
                        >
                            Remove Option
                        </button>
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
        </div>
    );
}
