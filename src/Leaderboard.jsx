import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase';
import ScoreItem from './ScoreItem';
import './Leaderboard.css';

const Leaderboard = () => {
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

  // Highest score first, without changing the original array
  const ranked = [...scores].sort((a, b) => b.score - a.score);

  return (
    <div className="leaderboard">
      <header className="leaderboardHeader">
        <h1>Securescape</h1>
        <Link to="/App" className="backLink">
          Back to main
        </Link>
      </header>

      <main className="leaderboardContent">
        <h2 className="leaderboardTitle">Securescape Leaderboard</h2>

        <section className="leaderboardCard">
          {loadError ? (
            <p className="leaderboardEmpty">Couldn't load scores. Try again later.</p>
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
  );
};

export default Leaderboard;