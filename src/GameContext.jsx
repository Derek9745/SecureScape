
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase.js';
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

const [gameState, setGameState] = useState(initialGameState);

    
const [saveSlots, setSaveSlots] = useState({
    slot1: null,
    slot2: null,
    slot3: null
});



useEffect(() => {
  let active = true;

  const updatePlayer = (user) => {
    if (!active || !user) return;

    const username =
      user.user_metadata?.username ||
      user.user_metadata?.display_name ||
      user.email?.split('@')[0] ||
      'Player';

    

setGameState((prev) => {
  // If another account logs in, start a fresh game
  if (prev.player?.userId && prev.player.userId !== user.id) {
    return {
      saveName: "New Save",
      savedate: null,
      player: {
        userId: user.id,
        username,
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
    };
  }

  // Same account: preserve existing progress
  return {
    ...prev,
    player: {
      ...prev.player,
      userId: user.id,
      username
    }
  };
});

// Load only saved games belonging to this Supabase account
const storageKey = `securescape.saveSlots.${user.id}`;

try {
    const saved = JSON.parse(
        localStorage.getItem(storageKey) || 'null'
    );

    setSaveSlots({
        slot1: saved?.slot1?.player?.userId === user.id
            ? saved.slot1 : null,
        slot2: saved?.slot2?.player?.userId === user.id
            ? saved.slot2 : null,
        slot3: saved?.slot3?.player?.userId === user.id
            ? saved.slot3 : null
    });
} catch (error) {
    console.error('Could not load account save slots:', error);
    setSaveSlots({
        slot1: null,
        slot2: null,
        slot3: null
    });
}


};

  // Retrieve the current authenticated user
  supabase.auth.getUser().then(({ data, error }) => {
    if (!error) updatePlayer(data.user);
  });

  // Also update when the user signs in
  const { data: { subscription } } =
    supabase.auth.onAuthStateChange((_event, session) => {
      updatePlayer(session?.user);
    });


    return () => {
        active = false;
        subscription.unsubscribe();
    };
}, []);

// Preserve the team's centralized challenge completion function
function finishChallenge(id, score) {
    setGameState((prev) => completeChallenge(prev, id, score));
}

// Preserve account-specific saved games
function saveGame(slot) {
    const userId = gameState.player?.userId;

    if (!userId) {
        alert('Please log in before saving your game.');
        return;
    }

    const storageKey = `securescape.saveSlots.${userId}`;

    const saveData = {
        ...gameState,
        savedate: new Date().toLocaleString()
    };

    const updatedSlots = {
        ...saveSlots,
        [slot]: saveData
    };

    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(updatedSlots)
        );

        setSaveSlots(updatedSlots);

        console.log('Game saved for user:', userId);
    } catch (error) {
        console.error('Could not save game:', error);
        alert('Unable to save your game.');
    }
}

    

function loadGame(slot) {
    const saveData = saveSlots[slot];
    const currentUser = gameState.player;

    // Empty slot: start a new game in the first room
    if (!saveData) {
        setGameState({
            ...initialGameState,
            player: {
                ...initialGameState.player,
                userId: currentUser?.userId,
                username: currentUser?.username || 'Player'
            },
            progress: {
                ...initialGameState.progress,
                challengeScores: {
                    ...initialGameState.progress.challengeScores
                },
                completedChallenges: []
            }
        });

        return true;
    }

    const currentUserId = currentUser?.userId;

    // Prevent loading another account's saved progress
    if (!currentUserId || saveData.player?.userId !== currentUserId) {
        alert('This save is not linked to your account.');
        return false;
    }

    setGameState(prev => ({
        ...saveData,
        player: {
            ...saveData.player,
            userId: currentUserId,
            username: prev.player.username
        }
    }));

    return true;
}

  
  
function deleteSave(slot) {
    const userId = gameState.player?.userId;

    if (!userId) {
        alert('Please log in first.');
        return;
    }

    const storageKey = `securescape.saveSlots.${userId}`;

    const updatedSlots = {
        ...saveSlots,
        [slot]: null
    };

    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(updatedSlots)
        );

        setSaveSlots(updatedSlots);

        console.log('Save deleted for user:', userId);
    } catch (error) {
        console.error('Could not delete saved game:', error);
        alert('Unable to delete saved game.');
    }
}



    return (
        <GameContext.Provider value={{
            gameState,
            setGameState,
            finishChallenge,
            saveSlots,
            saveGame,
            loadGame,
            deleteSave}}>
            {children}
        </GameContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGame() {
    return useContext(GameContext);
}