// Bir testin cevap akışı: her soruya tek cevap, sonra next().
export function createSession(questions) {
  let i = 0;
  let answered = false;
  const results = [];

  const isDone = () => i >= questions.length;

  return {
    current: () => (isDone() ? null : questions[i]),
    index: () => i,
    isDone,
    answer(optionIndex) {
      if (isDone() || answered) return null;
      answered = true;
      const q = questions[i];
      const correct = optionIndex === q.answer;
      results.push({ statKey: q.statKey, correct });
      return { correct, correctIndex: q.answer };
    },
    next() {
      if (isDone()) return false;
      if (!answered) return true;
      answered = false;
      i += 1;
      return !isDone();
    },
    results: () => results.slice(),
    correctCount: () => results.filter((r) => r.correct).length,
  };
}
