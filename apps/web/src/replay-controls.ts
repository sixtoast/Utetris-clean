/** Whether the one-tick replay step control should be available. */
export function isReplayStepDisabled(isAtEnd: boolean, isPlaying: boolean): boolean {
  return isAtEnd || isPlaying;
}
