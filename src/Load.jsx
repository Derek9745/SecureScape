
import { useEffect, useState } from 'react';
import { useGame } from './GameContext';
import './Load.css';

const saveSlots = [
    { id: '1', label: 'Save Slot 1' },
    { id: '2', label: 'Save Slot 2' },
    { id: '3', label: 'Save Slot 3' }
];

function SaveSlots({ onClose }) {
    const { saveSlots: savedGames, saveGame, loadGame } = useGame();
    const [message, setMessage] = useState('');

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSave = (slotName) => {
        saveGame(slotName);
        setMessage('Game saved successfully!');
    };

    const handleLoad = (slotName) => {
        loadGame(slotName);
        onClose();
    };

    return (
        <div className="loadOverlay">
            <div className="loadHUD" role="dialog" aria-modal="true" aria-labelledby="loadTitle">
                <header className="loadHeader">
                    <div>
                        <h2>SECURESCAPE</h2>
                        <span className="loadStatus">SAVE MANAGEMENT</span>
                    </div>
                    <button className="loadClose" onClick={onClose} aria-label="Close save menu">×</button>
                </header>

                <main className="loadContent">
                    <div className="loadTitleRow">
                        <div>
                            <h3 id="loadTitle">Load / Save</h3>
                            <p>Manage your game progress.</p>
                        </div>
                    </div>

                    {message && <p className="saveMessage">{message}</p>}

                    <section className="saveListContainer">
                        {saveSlots.map((saveFile) => {
                            const slotName = `slot${saveFile.id}`;
                            const savedGame = savedGames[slotName];

                            return (
                                <div key={saveFile.id} className="saveItem">
                                    <div className="saveSlotNumber">{saveFile.id}</div>

                                    <div className="saveInfo">
                                        <p className="saveLabel">{saveFile.label}</p>
                                        <p className="saveDescription">
                                            {savedGame
                                                ? `Score: ${savedGame.player.totalScore} | ${savedGame.savedate}`
                                                : 'Empty Slot'}
                                        </p>
                                    </div>

                                    <div className="saveActions">
                                        <button
                                            className="loadButton"
                                            disabled={!savedGame}
                                            onClick={() => handleLoad(slotName)}
                                        >
                                            Load
                                        </button>
                                        <button
                                            className="saveButton"
                                            onClick={() => handleSave(slotName)}
                                        >
                                            Save
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                </main>
            </div>
        </div>
    );
}

export default SaveSlots;
