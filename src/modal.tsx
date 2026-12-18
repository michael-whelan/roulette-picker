import React from "react";
import "./modal.css";

interface ModalProps {
    name: string;
    url?: string;
    removeWinnerNextSpin: boolean;
    onToggleRemoveWinner: (checked: boolean) => void;
    onSpinAgain: () => void;
    onClose: () => void;
}

export function Modal({
    name,
    url,
    removeWinnerNextSpin,
    onToggleRemoveWinner,
    onSpinAgain,
    onClose,
}: ModalProps): JSX.Element {
    return (
        <div className="modal-overlay">
            <div className="modal-content" role="dialog" aria-label="Winner">
                <button
                    className="close-button"
                    aria-label="Close"
                    onClick={onClose}
                >
                    X
                </button>
                <div className="trophy" aria-hidden="true">
                    🏆
                </div>
                <h2 className="modal-heading">The winner is:</h2>
                <p className="winner-name">{name}</p>
                {url && <img className="winner-photo" src={url} alt={name} />}
                <div className="modal-divider" />
                <label className="remove-winner-toggle">
                    <input
                        type="checkbox"
                        checked={removeWinnerNextSpin}
                        onChange={(event) =>
                            onToggleRemoveWinner(event.target.checked)
                        }
                    />
                    Remove winner from wheel for next spin
                </label>
                <button className="spin-again-button" onClick={onSpinAgain}>
                    ▶ Spin Again
                </button>
            </div>
        </div>
    );
}
