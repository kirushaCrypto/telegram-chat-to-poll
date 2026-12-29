import type { ApiMessage } from '../../api/types';

export const POLL_OPTION_LENGTH = 100;

export function getPollSelection(messages: (ApiMessage | undefined)[], limit: number) {
  if (messages.length < 2 || messages.length > 5) return undefined;

  const answers: string[] = [];
  const seen = new Set<string>();
  for (const message of messages) {
    if (!message || message.isEphemeral || message.isProtected || message.isScheduled
      || !message.isForwardingAllowed || message.groupedId || message.content.text?.entities?.length
      || Object.entries(message.content).some(([key, item]) => key !== 'text' && item !== undefined)) {
      return undefined;
    }

    const text = message.content.text?.text.trim().replace(/\s+/g, ' ');
    if (!text || text.length > POLL_OPTION_LENGTH) return undefined;
    const key = text.normalize('NFC').toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    answers.push(text);
  }

  return answers.length >= 2 && answers.length <= limit ? answers : undefined;
}
