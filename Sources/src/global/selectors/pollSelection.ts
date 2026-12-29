import type { GlobalState } from '../types';

import { getAllowedAttachmentOptions, isChatGroup } from '../helpers/chats';
import { getPollSelection } from '../helpers/pollSelection';
import { selectChat, selectChatFullInfo } from './chats';
import {
  selectCanForwardMessages, selectCanPostInMessageList, selectChatMessage,
  selectCurrentMessageList, selectHasProtectedMessage,
} from './messages';
import { selectTabState } from './tabs';
import { selectDraft } from './threads';

export function selectPollSelection(global: GlobalState) {
  const { selectedMessages, pollModal } = selectTabState(global);
  const list = selectCurrentMessageList(global);
  if (!selectedMessages || selectedMessages.reportContext || pollModal || list?.type !== 'thread') return undefined;

  const { messageIds } = selectedMessages;
  if (messageIds.length < 2 || messageIds.length > 5) return undefined;
  const { chatId, threadId } = list;
  const chat = selectChat(global, chatId);
  if (!chat || !isChatGroup(chat) || chat.isMonoforum
    || !selectCanPostInMessageList(global, chatId, threadId, list.type)
    || !getAllowedAttachmentOptions(chat, selectChatFullInfo(global, chatId)).canAttachPolls
    || selectDraft(global, chatId, threadId)?.replyInfo?.type === 'ephemeral'
    || selectHasProtectedMessage(global, chatId, messageIds) || !selectCanForwardMessages(global, chatId, messageIds)) {
    return undefined;
  }

  const messages = [...messageIds].sort((a, b) => a - b).map((id) => selectChatMessage(global, chatId, id));
  const initialAnswers = getPollSelection(messages, global.appConfig.pollMaxAnswers);
  return initialAnswers && { chatId, threadId, messageListType: list.type, initialAnswers };
}
