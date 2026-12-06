export function completeChallenge(state, id, score) {
  const p = state.progress;
  const previous = p.challengeScores?.[id] ?? 0;
  return {...state, player:{...state.player,totalScore:(state.player.totalScore ?? 0)-previous+score},progress:{...p,completedChallenges:[...new Set([...p.completedChallenges,id])],challengeScores:{...p.challengeScores,[id]:score}}};
}
