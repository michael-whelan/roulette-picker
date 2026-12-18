import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { Wheel } from "react-custom-roulette";
import { RouletteForm } from "./roulette-form.tsx";
import ConfettiExplosion from "confetti-explosion-react";
import { WheelData } from "react-custom-roulette/dist/components/Wheel/types";
import {
    WheelOption,
    WheelState,
    defaultState,
    isSecureImageUrl,
    wheelEntries,
} from "./state.ts";
import {
    StoredGroup,
    deleteGroup,
    findDuplicateGroup,
    groupHash,
    groupToState,
    loadGroups,
    loadLastGroupId,
    newGroupId,
    saveGroup,
    setLastGroupId,
} from "./storage.ts";
import {
    GroupParseError,
    exportFileName,
    parseGroupJson,
} from "./io.ts";

function App(): JSX.Element {
    const [state, setState] = useState<WheelState>(defaultState());
    const [groups, setGroups] = useState<Record<string, StoredGroup>>(() =>
        loadGroups()
    );
    const [selectedGroupId, setSelectedGroupId] = useState<string>(
        () => loadLastGroupId() ?? ""
    );

    const [mustSpin, setMustSpin] = useState<boolean>(false);

    const [prizeNumber, setPrizeNumber] = useState<number>(0);
    const [spinId, setSpinId] = useState<number>(0);
    const [winner, setWinner] = useState<WheelOption | null>(null);
    const [removeWinnerNextSpin, setRemoveWinnerNextSpin] =
        useState<boolean>(false);

    const [audioPlaying, setAudioPlaying] = useState(false);
    const [isExploding, setIsExploding] = useState(false);

    const entries = wheelEntries(state);
    // react-custom-roulette crashes on an empty data array, so keep one
    // blank segment on display; spinning is blocked while there are no
    // real (named) options.
    const wheelData =
        entries.length > 0
            ? entries.map((entry) => entry.wheel)
            : [{ option: "", image: null }];

    // Reopen the last-used group on page load.
    useEffect(() => {
        const id = loadLastGroupId();
        if (!id) {
            return;
        }
        const group = loadGroups()[id];
        if (!group) {
            return;
        }
        setState(groupToState(group));
        setSelectedGroupId(id);
    }, []);

    const selectGroup = (id: string): void => {
        const group = groups[id];
        if (!group) {
            return;
        }
        setState(groupToState(group));
        setSelectedGroupId(id);
        setLastGroupId(id);
    };

    const saveCurrentGroup = async (): Promise<void> => {
        if (!selectedGroupId || !groups[selectedGroupId]) {
            return;
        }
        const updated: StoredGroup = {
            id: selectedGroupId,
            title: state.title,
            options: state.options,
            updatedAt: Date.now(),
            hash: await groupHash(state),
        };
        saveGroup(updated);
        setGroups(loadGroups());
    };

    const addAsNewGroup = async (wheel: WheelState): Promise<void> => {
        const duplicate = await findDuplicateGroup(wheel, groups);
        if (duplicate) {
            selectGroup(duplicate.id);
            return;
        }
        const group: StoredGroup = {
            id: newGroupId(),
            title: wheel.title,
            options: wheel.options,
            updatedAt: Date.now(),
            hash: await groupHash(wheel),
        };
        saveGroup(group);
        setGroups(loadGroups());
        setSelectedGroupId(group.id);
        setLastGroupId(group.id);
    };

    const saveAsNewGroup = (): void => {
        void addAsNewGroup(state);
    };

    const exportGroup = (): void => {
        const blob = new Blob(
            [JSON.stringify({ title: state.title, options: state.options }, null, 2)],
            { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = exportFileName(state.title);
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    const importGroup = (file: File): void => {
        void file.text().then(async (text) => {
            let imported: WheelState;
            try {
                imported = parseGroupJson(text);
            } catch (error) {
                alert(
                    error instanceof GroupParseError
                        ? error.message
                        : "Could not import that file."
                );
                return;
            }
            await addAsNewGroup(imported);
        });
    };

    const deleteSelectedGroup = (): void => {
        if (!selectedGroupId) {
            return;
        }
        deleteGroup(selectedGroupId);
        setGroups(loadGroups());
        setSelectedGroupId("");
    };

    const [audioSong] = useState(
        new Audio(require("./content/steam-roulette-song.mp3"))
    );

    const startSong = useCallback(() => {
        audioSong.play();
        setAudioPlaying(true);
    }, [audioSong]);

    const stopSong = useCallback(() => {
        audioSong.pause();
        audioSong.currentTime = 0; // Reset playback position
        setAudioPlaying(false);
    }, [audioSong]);

    const handleSpinClick = (): void => {
        if (wheelData.length === 0) {
            return;
        }
        const newPrizeNumber: number = Math.floor(
            Math.random() * wheelData.length
        );
        setPrizeNumber(newPrizeNumber);
        setWinner(entries[newPrizeNumber].option);
        setMustSpin(true);
        setSpinId((id) => id + 1);
        startSong();
    };

    useEffect(() => {
        if (spinId === 0 || mustSpin) {
            return;
        }
        const audioWoop = new Audio(
            require("./content/birthday-party-horn-sound-effect.mp3")
        );
        audioSong.volume = 0.5;
        setTimeout(() => {
            stopSong();
        }, 2000);
        audioWoop.play();
        setIsExploding(true);
        setTimeout(() => {
            setIsExploding(false);
        }, 2000);
        if (removeWinnerNextSpin && winner) {
            setState((current) => ({
                ...current,
                options: current.options.filter(
                    (option) => option !== winner
                ),
            }));
        }
        // Runs once per completed spin; spinId changes on every spin click.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [spinId, mustSpin]);

    return (
        <div className={"container"}>
            <h1>{state.title}</h1>
            <div className={"panel-container"}>
                <div className={"panel left"}>
                    <Wheel
                        mustStartSpinning={mustSpin}
                        prizeNumber={prizeNumber}
                        data={wheelData as WheelData[]}
                        outerBorderColor={"#f2f2f2"}
                        outerBorderWidth={25}
                        innerBorderColor={"#f2f2f2"}
                        radiusLineColor={"#dedede"}
                        radiusLineWidth={10}
                        textColors={["#ffffff"]}
                        fontSize={50}
                        perpendicularText={true}
                        backgroundColors={["#F22B35", "#24CA69"]}
                        onStopSpinning={() => {
                            setMustSpin(false);
                        }}
                    />
                    <button className="button2" onClick={handleSpinClick}>
                        SPIN
                    </button>
                    {winner && !mustSpin && (
                        <div className="winner-banner" data-testid="winner-banner">
                            <h2>The winner is: {winner.name}</h2>
                            {isSecureImageUrl(winner.imageUrl) && (
                                <img
                                    src={winner.imageUrl}
                                    alt={winner.name}
                                    className="winner-image"
                                />
                            )}
                        </div>
                    )}
                    <label className="remove-winner-toggle">
                        <input
                            type="checkbox"
                            checked={removeWinnerNextSpin}
                            onChange={(event) =>
                                setRemoveWinnerNextSpin(event.target.checked)
                            }
                        />
                        Remove winner from wheel for next spin
                    </label>
                </div>
                <div className={"panel right"}>
                    <h1 className={"form-title"}>Roulette Form</h1>
                    <RouletteForm
                        state={state}
                        onChange={setState}
                        groups={Object.values(groups).sort(
                            (a, b) => b.updatedAt - a.updatedAt
                        )}
                        selectedGroupId={selectedGroupId}
                        onSelectGroup={selectGroup}
                        onSaveGroup={saveCurrentGroup}
                        onSaveAsNewGroup={saveAsNewGroup}
                        onDeleteGroup={deleteSelectedGroup}
                        onExportGroup={exportGroup}
                        onImportFile={importGroup}
                    />
                </div>
                {isExploding && (
                    <div className={"confetti"}>
                        <ConfettiExplosion />
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
