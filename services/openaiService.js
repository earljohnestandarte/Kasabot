import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: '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',
  dangerouslyAllowBrowser: true, 
});

export async function getBotResponse(userMessage) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: userMessage }],
    });

    const botReply = completion.choices[0].message.content;
    return botReply;
  } catch (error) {
    console.error('Error calling OpenAI:', error);
    return 'Sorry, there was an error getting a response.';
  }
}
