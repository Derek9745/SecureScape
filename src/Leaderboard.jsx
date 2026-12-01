
import React, { useEffect } from 'react';
import ScoreItem from './ScoreItem';
import { useGame } from './GameContext';
import './Leaderboard.css';

const Leaderboard = ({ onClose }) => {
    const { saveSlots } = useGame();

    const scores = Object.values(saveSlots)
        .filter((save) => save !== null)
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
                        <p>Top saved games ranked by highest score.</p>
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
