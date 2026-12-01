
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import './email_phishing.css';
import './Challenge.css';
import { getChallenge } from './challenges';
import { useGame } from './GameContext';

export default function Challenge() {
    const { id } = useParams();
    const navigate = useNavigate();
    const challenge = getChallenge(id);

    const [index, setIndex] = useState(0);
    const [tried, setTried] = useState([]);
    const [firstTry, setFirstTry] = useState(0);
    const [missed, setMissed] = useState(false);
    const [finished, setFinished] = useState(false);
    const [score, setScore] = useState(0);

    const { gameState, setGameState } = useGame();

    if (!challenge || !challenge.questions) {
        return (
            <div className="challengePage">
                <main className="challengeContent">
                    <h2>Challenge not found</h2>
                    <Button className="challengeButton" onClick={() => navigate('/Game')}>
                        Back to challenges
                    </Button>
                </main>
            </div>
        );
    }

    const total = challenge.questions.length;
    const question = challenge.questions[index];
    const answered = tried.some((i) => question.options[i].correct);

    const choose = (i) => {
        if (answered) return;

        setTried([...tried, i]);

        if (!question.options[i].correct) {
            setMissed(true);
        }
    };

    const next = () => {
        const points = missed ? 50 : 100;
        const finalScore = score + points;

        setScore(finalScore);

        if (!missed) {
            setFirstTry(firstTry + 1);
        }

        if (index + 1 < total) {
            setIndex(index + 1);
            setTried([]);
            setMissed(false);
            return;
        }

        const alreadyCompleted = gameState.progress.completedChallenges.includes(challenge.id);
        const previousScore = gameState.progress.challengeScores[challenge.id] || 0;

        let newTotalScore = gameState.player.totalScore + finalScore;

        if (alreadyCompleted) {
            newTotalScore = gameState.player.totalScore + finalScore - previousScore;
        }

        setGameState({
            ...gameState,
            player: {
                ...gameState.player,
                totalScore: newTotalScore
            },
            progress: {
                ...gameState.progress,
                completedChallenges: alreadyCompleted
                    ? gameState.progress.completedChallenges
                    : [...gameState.progress.completedChallenges, challenge.id],
                challengeScores: {
                    ...gameState.progress.challengeScores,
                    [challenge.id]: finalScore
                }
            }
        });

        setFinished(true);
    };

    return (
        <div className="challengePage">
            <header className="challengeHeader">
                <h1>Securescape</h1>
                <Button className="challengeButton" onClick={() => navigate('/Game')}>
                    Back to challenges
                </Button>
            </header>

            <main className="challengeContent">
                <h2>{challenge.title}</h2>
                <p className="challengeSubtitle">{challenge.intro}</p>

                {finished ? (
                    <ChallengeResults
                        score={score}
                        firstTry={firstTry}
                        total={total}
                        takeaways={challenge.takeaways}
                        navigate={navigate}
                    />
                ) : (
                    <ChallengeQuestion
                        question={question}
                        index={index}
                        total={total}
                        tried={tried}
                        answered={answered}
                        choose={choose}
                        next={next}
                    />
                )}
            </main>
        </div>
    );
}

function ChallengeResults({ score, firstTry, total, takeaways, navigate }) {
    return (
        <section className="challengeCard result">
            <h3>Challenge complete!</h3>
            <h2 className="finalScore">{score} Points</h2>
            <p>You answered {firstTry} of {total} correctly on the first try.</p>

            <h4>Key takeaways</h4>
            <ul className="takeaways">
                {takeaways?.map((t) => <li key={t}>{t}</li>)}
            </ul>

            <Button className="challengeButton" onClick={() => navigate('/Game')}>
                Choose another challenge
            </Button>
        </section>
    );
}

function ChallengeQuestion({ question, index, total, tried, answered, choose, next }) {
    return (
        <section className="challengeCard">
            <p className="questionCount">Question {index + 1} of {total}</p>

            {question.scenario && <p className="scenario">{question.scenario}</p>}
            <h3>{question.prompt}</h3>

            <div className="options">
                {question.options.map((opt, i) => {
                    const isPicked = tried.includes(i);
                    const state = isPicked ? (opt.correct ? 'right' : 'wrong') : '';

                    return (
                        <div key={opt.text} className={`option ${state}`}>
                            <button
                                className="optionButton"
                                disabled={answered || isPicked}
                                onClick={() => choose(i)}
                            >
                                {opt.text}
                            </button>

                            {isPicked && (
                                <p className="feedback">
                                    {!opt.correct && <strong>Not quite. </strong>}
                                    {opt.feedback}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {answered && (
                <Button className="challengeButton nextButton" onClick={next}>
                    {index + 1 < total ? 'Next question' : 'Finish'}
                </Button>
            )}
        </section>
    );
}
