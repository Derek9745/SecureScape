
import { useEffect, useMemo, useState } from 'react';
import ScoreItem from './ScoreItem';
import { useGame } from './GameContext';
import { supabase } from './supabase.js';
import './Leaderboard.css';
const HIGH_SCORES_KEY = 'securescape.leaderboard.highScores';

const Leaderboard = ({ onClose }) => {
    
const { saveSlots, gameState } = useGame();
const [sharedScores, setSharedScores] = useState([]);

    // Retrieve shared leaderboard scores from Supabase
    useEffect(() => {
        let active = true;

        const fetchLeaderboard = async () => {
            const { data, error } = await supabase
                .from('leaderboard_scores')
                .select('user_id, username, best_score')
                .order('best_score', { ascending: false })
                .limit(50);

            if (!active) return;

            if (error) {
                console.error('Shared leaderboard error:', error);
            } else {
                setSharedScores(data ?? []);
                console.log('Shared leaderboard scores:', data);
            }
        };

        fetchLeaderboard();

        return () => {
            active = false;
        };
    }, []);


    // Upload the authenticated player's highest score to Supabase
    useEffect(() => {
        const submitScore = async () => {
            const playerId = gameState.player?.userId;
            const score = Number(gameState.player?.totalScore ?? 0);

            console.log('Upload check:', {
            hasPlayerId: Boolean(playerId),
            currentGameScore: score
        });


            // Only upload valid scores associated with an account
            if (!playerId || !Number.isSafeInteger(score) || score <= 0) {
                return;
            }

            const { data: { user }, error: authError } =
                await supabase.auth.getUser();

            if (authError || !user || user.id !== playerId) {
                return;
            }

            const username =
                user.user_metadata?.username ||
                user.user_metadata?.display_name ||
                user.email?.split('@')[0] ||
                'Player';

            // Check the player's existing best score
            const { data: existing, error: readError } = await supabase
                .from('leaderboard_scores')
                .select('best_score')
                .eq('user_id', user.id)
                .maybeSingle();

            if (readError) {
                console.error('Score lookup error:', readError);
                return;
            }

            // Never intentionally replace a higher score with a lower one
            if (score <= Number(existing?.best_score ?? 0)) {
                return;
            }

            const { error } = await supabase
                .from('leaderboard_scores')
                .upsert({
                    user_id: user.id,
                    username,
                    best_score: score,
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: 'user_id'
                });

            if (error) {
                console.error('Score upload error:', error);
            } else {
                console.log('Shared score uploaded:', score);
            }
        };

        submitScore();
    }, [gameState.player?.userId, gameState.player?.totalScore]);

const storedHighScores = useMemo(() => {
    try {
        const saved = JSON.parse(
            localStorage.getItem(HIGH_SCORES_KEY) || '{}'
        );

        return saved && typeof saved === 'object' && !Array.isArray(saved)
            ? saved
            : {};
    } catch {
        return {};
    }
}, []);

// Remember the highest score for each player
useEffect(() => {
    const updatedScores = { ...storedHighScores };
    let changed = false;

    const games = [
        ...Object.values(saveSlots).filter(Boolean),
        gameState
    ];

    games.forEach((game) => {
        const username = game?.player?.username?.trim();
        const score = Number(game?.player?.totalScore ?? 0);

        if (!username || !Number.isFinite(score) || score <= 0) {
            return;
        }

        if (score > Number(updatedScores[username] ?? 0)) {
            updatedScores[username] = score;
            changed = true;
        }
    });

    if (!changed) return;

    try {
        localStorage.setItem(
            HIGH_SCORES_KEY,
            JSON.stringify(updatedScores)
        );
    } catch (error) {
        console.error('Could not save high scores:', error);
    }
}, [gameState, saveSlots, storedHighScores]);

// Include saved games and the current game


const allScores = [
    ...Object.values(saveSlots).filter(Boolean),
    gameState,

    // Include scores retrieved from Supabase
    ...sharedScores.map((record) => ({
        player: {
            userId: record.user_id,
            username: record.username,
            totalScore: record.best_score
        }
    })),

    // Include previously stored local high scores
    ...Object.entries(storedHighScores).map(
        ([username, totalScore]) => ({
            player: {
                username,
                totalScore
            }
        })
    )
];

// Keep only the highest score for each player
const bestScores = new Map();

// Identify usernames already linked to authenticated accounts
const authenticatedNames = new Set(
    sharedScores
        .map((record) => record.username?.trim().toLowerCase())
        .filter(Boolean)
);

if (gameState.player?.userId) {
    authenticatedNames.add(
        gameState.player.username?.trim().toLowerCase()
    );
}

allScores.forEach((save) => {
    const username = save?.player?.username?.trim();
    const userId = save?.player?.userId;
    const score = Number(save?.player?.totalScore ?? 0);

    if (!username || !Number.isFinite(score) || score <= 0) {
        return;
    }

    // Avoid duplicate legacy scores for authenticated players
    if (!userId && authenticatedNames.has(username.toLowerCase())) {
        return;
    }

    // Use account ID when available, username for older local data
    const playerKey = userId
        ? `user:${userId}`
        : `local:${username.toLowerCase()}`;

    const previous = bestScores.get(playerKey);

    if (!previous || score > Number(previous.player.totalScore)) {
        bestScores.set(playerKey, save);
    }
});


// Rank players from highest to lowest

const scores = Array.from(bestScores.values())
    .filter((save) => save?.player?.username !== 'DefaultUser')
    .sort((a, b) => b.player.totalScore - a.player.totalScore);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div className="leaderboardOverlay">
            <div className="leaderboardHUD" role="dialog" aria-modal="true" aria-labelledby="leaderboardTitle">
                <header className="leaderboardHeader">
                    <div>
                        <h2>SECURESCAPE</h2>
                        <span className="leaderboardStatus">SYSTEM RANKINGS</span>
                    </div>
                    <button className="leaderboardClose" onClick={onClose} aria-label="Close leaderboard">×</button>
                </header>

                <main className="leaderboardContent">
                    <div className="leaderboardIntro">
                        <h3 id="leaderboardTitle">Leaderboard</h3>
                        <p>Top player scores ranked from highest to lowest.</p>
                    </div>

                    <section className="leaderboardCard">
                        {scores.length === 0 ? (
                            <p className="leaderboardEmpty">No scores yet.</p>
                        ) : (
                            <>
                                <div className="leaderboardColumns">
                                    <span className="colRank">#</span>
                                    <span className="colPlayer">Player</span>
                                    <span>Score</span>
                                </div>

                                <div className="leaderboardList">
                                    {scores.map((save, index) => (
                                        <ScoreItem
                                            key={index}
                                            rank={index + 1}
                                            user_email={save.player.username}
                                            score={save.player.totalScore}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                </main>
            </div>
        </div>
    );
};

export default Leaderboard;
