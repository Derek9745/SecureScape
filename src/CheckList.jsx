
import { useState, useEffect } from 'react';
import './CheckList.css';
import { challenges, getCompleted } from './challenges';

function CheckList({ onClose }) {
  const [completed] = useState(getCompleted);
  const doneCount = challenges.filter((c) =>
    completed.includes(c.id)
  ).length;

  // Close HUD with Escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="checklistOverlay">
      <div
        className="checklistHUD"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checklistTitle"
      >
        <header className="checklistHeader">
          <div>
            <h2>SECURESCAPE</h2>
            <span className="checklistStatus">MISSION PROGRESS</span>
          </div>

          <button
            className="checklistClose"
            onClick={onClose}
            aria-label="Close checklist"
          >
            ×
          </button>
        </header>

        <main className="checklistContent">
          <div className="checklistTitleRow">
            <div>
              <h3 id="checklistTitle">Challenges Completed</h3>
              <p>Track your progress through SecureScape.</p>
            </div>

            <div className="completionCounter">
              <span>{doneCount}</span>
              <span> / {challenges.length}</span>
            </div>
          </div>

          <div className="progressTrack">
            <div
              className="progressFill"
              style={{
                width: `${challenges.length
                  ? (doneCount / challenges.length) * 100
                  : 0}%`
              }}
            />
          </div>

          <section className="puzzleListContainer">
            {challenges.map((puzzle) => {
              const isChecked = completed.includes(puzzle.id);

              return (
                <div key={puzzle.id} className="puzzleItem">
                  <span
                    className={`checkBox ${isChecked ? 'done' : ''}`}
                    role="img"
                    aria-label={
                      isChecked ? 'Completed' : 'Not completed'
                    }
                  />

                  <div className="puzzleInfo">
                    <p className="puzzleLabel">{puzzle.title}</p>
                    <p className="puzzleDescription">
                      {puzzle.concept}
                    </p>
                  </div>

                  <span className={`puzzleStatus ${isChecked ? 'complete' : ''}`}>
                    {isChecked ? 'COMPLETE' : 'PENDING'}
                  </span>
                </div>
              );
            })}
          </section>
        </main>
      </div>
    </div>
  );
}

export default CheckList;
