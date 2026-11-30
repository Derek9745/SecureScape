const ScoreItem = ({ rank, user_email, score }) => {
  return (
    <div className="scoreItem">
      <span className="scoreRank">{rank}</span>
      <span className="userEmail">{user_email}</span>
      <span className="userScore">{score}</span>
    </div>
  );
};

export default ScoreItem;