import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { Wheel } from "react-custom-roulette";
import { RouletteForm } from "./roulette-form.tsx";
import { Modal } from "./modal.tsx";
import ConfettiExplosion from "confetti-explosion-react";
import { WheelData } from "react-custom-roulette/dist/components/Wheel/types";
import { WheelState, defaultState, toWheelData } from "./state.ts";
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

function App(): JSX.Element {
    const [state, setState] = useState<WheelState>(defaultState());
    const [groups, setGroups] = useState<Record<string, StoredGroup>>(() =>
        loadGroups()
    );
    const [selectedGroupId, setSelectedGroupId] = useState<string>(
        () => loadLastGroupId() ?? ""
    );

    const [mustSpin, setMustSpin] = useState<boolean>(false);
    const [spinClicked, setSpinClicked] = useState<boolean>(false);

    const [prizeNumber, setPrizeNumber] = useState<number>(0);

    const [showModal, setShowModal] = useState<boolean>(false);
    const [audioPlaying, setAudioPlaying] = useState(false);
    const [isExploding, setIsExploding] = useState(false);

    const wheelData = toWheelData(state);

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

    const saveAsNewGroup = async (): Promise<void> => {
        const hash = await groupHash(state);
        const duplicate = await findDuplicateGroup(state, groups);
        if (duplicate) {
            selectGroup(duplicate.id);
            return;
        }
        const group: StoredGroup = {
            id: newGroupId(),
            title: state.title,
            options: state.options,
            updatedAt: Date.now(),
            hash,
        };
        saveGroup(group);
        setGroups(loadGroups());
        setSelectedGroupId(group.id);
        setLastGroupId(group.id);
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
        setMustSpin(true);
        setSpinClicked(true);
        startSong();
    };

    useEffect(() => {
        if (!mustSpin && spinClicked) {
            const audioWoop = new Audio(
                require("./content/birthday-party-horn-sound-effect.mp3")
            );
            audioSong.volume = 0.5;
            setTimeout(() => {
                stopSong();
            }, 2000);
            audioWoop.play();
            setShowModal(true);
            setIsExploding(true);
            setTimeout(() => {
                setIsExploding(false);
            }, 2000);
        }
    }, [mustSpin, prizeNumber, spinClicked, audioSong, startSong, stopSong]);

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
                    />
                </div>
                {showModal && wheelData[prizeNumber] && (
                    <Modal
                        name={wheelData[prizeNumber].option}
                        url={wheelData[prizeNumber].image?.uri}
                        onClose={() => {
                            setShowModal(false);
                        }}
                    />
                )}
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
