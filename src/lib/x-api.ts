// X API v2 wrapper
// For prototype: mock the API calls with realistic delays and responses
// Structure the code so swapping to real API calls is a one-line change per function

export async function sendDM(params: {
  senderToken: string;
  recipientHandle: string;
  message: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // TODO: Replace with real X API call
  // POST https://api.twitter.com/2/dm_conversations/with/:participant_id/messages
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { success: true, messageId: `mock_${Date.now()}` };
}

export async function lookupUser(handle: string): Promise<{
  id: string;
  name: string;
  username: string;
  profile_image_url: string;
  public_metrics: { followers_count: number };
  description: string;
} | null> {
  // TODO: Replace with real X API call
  // GET https://api.twitter.com/2/users/by/username/:username
  await new Promise((resolve) => setTimeout(resolve, 800));
  return {
    id: `mock_${handle}`,
    name: handle.replace(/_/g, " "),
    username: handle,
    profile_image_url: `https://unavatar.io/twitter/${handle}`,
    public_metrics: { followers_count: Math.floor(Math.random() * 500000) },
    description: "Mock profile description",
  };
}

export async function checkDMsOpen(handle: string): Promise<boolean> {
  // TODO: Real implementation would attempt to create a DM conversation
  await new Promise((resolve) => setTimeout(resolve, 300));
  return true;
}
