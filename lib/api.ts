// Pretends to be a server for favorites. A real backend call would replace this.
const FAIL_RATE = 0.2; // 20% of saves fail on purpose, to show the undo. Set to 0 to turn off.

export async function saveFavoriteToServer(id: string, favorite: boolean) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (Math.random() < FAIL_RATE) {
    throw new Error("Network error");
  }
  return { id, favorite };
}