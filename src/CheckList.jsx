import { Link } from 'react-router-dom';
import { useState } from 'react';
import './CheckList.css';
import { challenges, getCompleted } from './challenges';

function CheckList() {
  const [completed] = useState(getCompleted);
  const doneCount = challenges.filter((c) => completed.includes(c.id)).length;

  return (
    <div className="checklistPage">
      <header className="checklistHeader">
        <h1>Securescape</h1>

        <Link to="/App" className="checklistBackButton">
          Back to main
        </Link>
      </header>

      <main className="checklistContent">
        <h2>Challenges completed</h2>
        <p className="checklistSubtitle">
          {doneCount} of {challenges.length} done
        </p>

        <section className="puzzleListContainer">
          {challenges.map((puzzle) => {
            const isChecked = completed.includes(puzzle.id);
            return (
              <div key={puzzle.id} className="puzzleItem">
                <span
                  className={`checkBox ${isChecked ? 'done' : ''}`}
                  role="img"
                  aria-label={isChecked ? 'Completed' : 'Not completed'}
                />
                <div className="puzzleInfo">
                  <p className="puzzleLabel">{puzzle.title}</p>
                  <p className="puzzleDescription">{puzzle.concept}</p>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default CheckList;