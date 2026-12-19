import { ChatsPage } from './chats-page';

export class UnansweredChatsPage extends ChatsPage {
  async open(): Promise<void> {
    await this.page.goto('chat/unanswered');
    await this.waitForReady();
  }
}
