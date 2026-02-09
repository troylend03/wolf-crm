// Resend email wrapper
// For prototype: mock the API calls

export async function sendEmail(params: {
  to: string;
  subject: string;
  body: string;
  from?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // TODO: Replace with real Resend API call
  // const resend = new Resend(process.env.RESEND_API_KEY);
  // const { data, error } = await resend.emails.send({...});
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return { success: true, messageId: `email_mock_${Date.now()}` };
}
