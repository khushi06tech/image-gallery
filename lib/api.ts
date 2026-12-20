// Pretends to be a server. In a real project this would be a fetch() to your backend.
const FAIL_RATE = 0.2; // 20% of saves fail on purpose, so you can see the undo. Set to 0 to turn off.

export async function saveFavoriteToServer(id: number, favorite: boolean) {
  await new Promise((resolve) => setTimeout(resolve, 800)); // pretend the network is slow
  if (Math.random() < FAIL_RATE) {
    throw new Error("Network error");
  }
  return { id, favorite };
}
//we don't have a real backend, so this function fakes one. It waits 0.8 seconds, and sometimes fails. Later you can swap it for a real API call, and the rest of the code stays the same//