
import { createContext, useContext, useState } from 'react';
import { completeChallenge } from './progress';


const GameContext = createContext();
const initialGameState = {
    saveName: 'New Save',
    savedate: null,
    player: {
        username: 'DefaultUser',
        level: 1,
        totalScore: 0
    },
    progress: {
        completedChallenges: [],
        currentChallenge: null,
        currentRoom: 'office',
        challengeScores: {
            email_phishing: 0,
            weak_passwords: 0,
            social_engineering: 0
        }
    }
}


export function GameProvider({ children }) {

    const [gameState, setGameState] = useState({
        saveName: "New Save",
        savedate: null,

        player: {
            username: "DefaultUser",
            level: 1,
            totalScore: 0
        },

        progress: {
            completedChallenges: [],
            currentChallenge: null,
            challengeScores: {
                email_phishing: 0,
                weak_passwords: 0,
                social_engineering: 0
            }
        }
    });

    const [saveSlots, setSaveSlots] = useState(() => {
        const savedSlots = localStorage.getItem("saveSlots");

        if (savedSlots) {
            return JSON.parse(savedSlots);
        }

        return {
            slot1: null,
            slot2: null,
            slot3: null
        };
    });

    // NEW: Centralized challenge completion
    function finishChallenge(id, score) {
        setGameState((prev) => completeChallenge(prev, id, score));
    }

    function saveGame(slot) {
    const saveData = {
        ...gameState,
        savedate: new Date().toLocaleString()
    };

    const updatedSlots = {
        ...saveSlots,
        [slot]: saveData
    };

    console.log("Saving data:", saveData);
    console.log("Updated slots:", updatedSlots);

    localStorage.setItem("saveSlots", JSON.stringify(updatedSlots));
    setSaveSlots(updatedSlots);
}
    const loadGame = (slotName) => {
    const saveData = saveSlots[slotName]

    if (saveData) {
        setGameState(saveData)
    } else {
        // Empty slot: start a new game
        setGameState(initialGameState)
    }
}

    function deleteSave(slot) {
        const updatedSlots = {
            ...saveSlots,
            [slot]: null
        };

        localStorage.setItem("saveSlots", JSON.stringify(updatedSlots));
        setSaveSlots(updatedSlots);
    }

    return (
        <GameContext.Provider value={{
            gameState,
            setGameState,
            saveSlots,
            saveGame,
            loadGame,
            deleteSave}}>
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    return useContext(GameContext);
}
