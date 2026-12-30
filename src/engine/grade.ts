export function isCorrect(picked: number[], correct: number[]): boolean {
  return picked.length === correct.length && correct.every((c) => picked.includes(c))
}
