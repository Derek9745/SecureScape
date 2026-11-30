
import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import ScoreItem from './ScoreItem';
import './Leaderboard.css';

const Leaderboard = ({ onClose }) => {
  const [scores, setScores] = useState([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const fetchScores = async () => {
      const { data, error } = await supabase
        .from('scores')
        .select('*')
        .order('score', { ascending: false });

      if (error) {
        console.error('Error fetching scores:', error);
        setLoadError(true);
      } else {
        setScores(data);
      }
    };

    fetchScores();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const ranked = [...scores].sort((a, b) => b.score - a.score);

  return (
    <div className="leaderboardOverlay">
      <div
        className="leaderboardHUD"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leaderboardTitle"
      >
        <header className="leaderboardHeader">
          <div>
            <h2>SECURESCAPE</h2>
            <span className="leaderboardStatus">SYSTEM RANKINGS</span>
          </div>

          <button
            className="leaderboardClose"
            onClick={onClose}
            aria-label="Close leaderboard"
          >
            ×
          </button>
        </header>

        <main className="leaderboardContent">
          <div className="leaderboardIntro">
            <h3 id="leaderboardTitle">Leaderboard</h3>
            <p>Top players ranked by highest score.</p>
          </div>

          <section className="leaderboardCard">
            {loadError ? (
              <p className="leaderboardEmpty">
                Couldn't load scores. Try again later.
              </p>
            ) : ranked.length === 0 ? (
              <p className="leaderboardEmpty">No scores yet.</p>
            ) : (
              <>
                <div className="leaderboardColumns">
                  <span className="colRank">#</span>
                  <span className="colPlayer">Player</span>
                  <span>Score</span>
                </div>

                <div className="leaderboardList">
                  {ranked.map((score, index) => (
                    <ScoreItem
                      key={score.id}
                      rank={index + 1}
                      user_email={score.user_email}
                      score={score.score}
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
