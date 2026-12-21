import { expect, Locator, Page } from '@playwright/test';

export class SideMenu {
  private readonly page: Page;

  private readonly unansweredChats: Locator;
  private readonly activeChats: Locator;
  private readonly pendingChats: Locator;
  private readonly history: Locator;

  private readonly overview: Locator;
  private readonly chats: Locator;
  private readonly feedback: Locator;

  private readonly users: Locator;
  private readonly chatbot: Locator;
  private readonly chatbotSettings: Locator;
  private readonly chatbotWelcomeMessage: Locator;
  private readonly chatbotAppearanceAndBehavior: Locator;
  private readonly chatbotEmergencyNotices: Locator;
  private readonly chatbotFeedback: Locator;
  private readonly chatAnalysis: Locator;
  private readonly officeOpeningHours: Locator;
  private readonly sessionLength: Locator;
  private readonly skmConfiguration: Locator;
  private readonly deleteConversations: Locator;
  private readonly anonymizer: Locator;
  private readonly multiDomains: Locator;

  private readonly menuClose: Locator;
  private readonly menuOpen: Locator;

  constructor(page: Page) {
    this.page = page;

    this.unansweredChats = this.page.getByRole('link', { name: /^Unanswered \(\d+\)$/ });
    this.activeChats = this.page.getByRole('link', { name: /^Active \(\d+\)$/ });
    this.pendingChats = this.page.getByRole('link', { name: /^Pending \(\d+\)$/ });
    this.history = this.page.getByRole('link', { name: 'History', exact: true });

    this.overview = this.page.getByRole('link', { name: 'Overview', exact: true });
    this.chats = this.page.getByRole('link', { name: 'Chats', exact: true });
    this.feedback = this.page
      .getByRole('link', { name: 'Feedback', exact: true })
      .and(this.page.locator('[href$="/analytics/feedback"]'));

    this.users = this.page.getByRole('link', { name: 'Users', exact: true });
    this.chatbot = this.page.getByRole('button', { name: 'Chatbot' });
    this.chatbotSettings = this.page.getByRole('link', { name: 'Settings', exact: true });
    this.chatbotWelcomeMessage = this.page.getByRole('link', { name: 'Welcome message', exact: true });
    this.chatbotAppearanceAndBehavior = this.page.getByRole('link', {
      name: 'Appearance and behavior',
      exact: true,
    });
    this.chatbotEmergencyNotices = this.page.getByRole('link', { name: 'Emergency notices', exact: true });
    this.chatbotFeedback = this.page
      .getByRole('link', { name: 'Feedback', exact: true })
      .and(this.page.locator('[href$="/chatbot/feedback"]'));
    this.chatAnalysis = this.page.getByRole('link', { name: 'Chat analysis', exact: true });
    this.officeOpeningHours = this.page.getByRole('link', { name: 'Office opening hours', exact: true });
    this.sessionLength = this.page.getByRole('link', { name: 'Session length', exact: true });
    this.skmConfiguration = this.page.getByRole('link', { name: 'SKM Configuration', exact: true });
    this.deleteConversations = this.page.getByRole('link', { name: 'Delete Conversations', exact: true });
    this.anonymizer = this.page.getByRole('link', { name: 'Anonymizer', exact: true });
    this.multiDomains = this.page.getByRole('link', { name: 'Multi-Domains', exact: true });

    this.menuClose = this.page.getByRole('button', { name: 'Close menu' });
    this.menuOpen = this.page.getByRole('button', { name: 'Open menu' });
  }

  async list(): Promise<void> {
    await this.setSection('Conversations', true);
    await this.setSection('Analytics', true);
    await this.setSection('Administration', true);
    await this.setSection('Chatbot', true);

    await this.state('open');
  }

  async collapseWholeMenu(): Promise<void> {
    await this.menuClose.click();
  }

  async expandWholeMenu(): Promise<void> {
    await this.menuOpen.click();
  }

  async hideAllSubmenus(): Promise<void> {
    await expect(this.menuOpen.or(this.menuClose)).toBeVisible();
    if (await this.menuOpen.isVisible()) await this.menuOpen.click();
    await expect(this.menuClose).toBeVisible();

    await this.setSection('Administration', true);
    await this.setSection('Chatbot', false);
    await this.setSection('Administration', false);
    await this.setSection('Conversations', false);
    await this.setSection('Analytics', false);
    await this.state('idle');
  }

  async state(state: 'idle' | 'hide' | 'open'): Promise<void> {
    if (state === 'open') {
      for (const name of ['Conversations', 'Analytics', 'Administration', 'Chatbot']) {
        await expect(this.page.getByRole('button', { name, expanded: true })).toBeVisible();
      }

      await this.verifyConversations();
      await this.verifyAnalytics();
      await this.verifyAdministration();
      await this.verifyChatbot();
    } else {
      await expect(state === 'idle' ? this.menuClose : this.menuOpen).toBeVisible();
      for (const name of ['Conversations', 'Analytics', 'Administration']) {
        const module = this.page.getByRole('button', { name });
        await expect(module).toBeVisible();
        if (state === 'idle') {
          await expect(this.page.getByRole('button', { name, expanded: false })).toBeVisible();
        }
      }

      await expect(this.unansweredChats).toBeHidden();
      await expect(this.activeChats).toBeHidden();
      await expect(this.pendingChats).toBeHidden();
      await expect(this.history).toBeHidden();

      await expect(this.overview).toBeHidden();
      await expect(this.chats).toBeHidden();
      await expect(this.feedback).toBeHidden();

      await expect(this.users).toBeHidden();
      await expect(this.chatbot).toBeHidden();
      await expect(this.chatbotSettings).toBeHidden();
      await expect(this.chatbotWelcomeMessage).toBeHidden();
      await expect(this.chatbotAppearanceAndBehavior).toBeHidden();
      await expect(this.chatbotEmergencyNotices).toBeHidden();
      await expect(this.chatbotFeedback).toBeHidden();
      await expect(this.chatAnalysis).toBeHidden();
      await expect(this.officeOpeningHours).toBeHidden();
      await expect(this.sessionLength).toBeHidden();
      await expect(this.skmConfiguration).toBeHidden();
      await expect(this.deleteConversations).toBeHidden();
      await expect(this.anonymizer).toBeHidden();
      await expect(this.multiDomains).toBeHidden();
    }
  }

  private async verifyConversations(): Promise<void> {
    await expect(this.unansweredChats).toHaveAttribute('href', /\/chat\/unanswered$/);
    await expect(this.activeChats).toHaveAttribute('href', /\/chat\/active$/);
    await expect(this.pendingChats).toHaveAttribute('href', /\/chat\/pending$/);
    await expect(this.history).toHaveAttribute('href', /\/chat\/history$/);
  }

  private async verifyAnalytics(): Promise<void> {
    await expect(this.overview).toHaveAttribute('href', /\/analytics\/overview$/);
    await expect(this.chats).toHaveAttribute('href', /\/analytics\/chats$/);
    await expect(this.feedback).toHaveAttribute('href', /\/analytics\/feedback$/);
  }

  private async verifyAdministration(): Promise<void> {
    await expect(this.users).toHaveAttribute('href', /\/chat\/users$/);
    await expect(this.chatbot).toBeVisible();
    await expect(this.chatAnalysis).toHaveAttribute('href', /\/chat\/chat-analysis$/);
    await expect(this.officeOpeningHours).toHaveAttribute('href', /\/chat\/working-time$/);
    await expect(this.sessionLength).toHaveAttribute('href', /\/chat\/session-length$/);
    await expect(this.skmConfiguration).toHaveAttribute('href', /\/chat\/skm-configuration$/);
    await expect(this.deleteConversations).toHaveAttribute('href', /\/chat\/delete-conversations$/);
    await expect(this.anonymizer).toHaveAttribute('href', /\/chat\/anonymizer$/);
    await expect(this.multiDomains).toHaveAttribute('href', /\/chat\/multi-domains$/);
  }

  private async verifyChatbot(): Promise<void> {
    await expect(this.chatbotSettings).toHaveAttribute('href', /\/chat\/chatbot\/settings$/);
    await expect(this.chatbotWelcomeMessage).toHaveAttribute('href', /\/chat\/chatbot\/welcome-message$/);
    await expect(this.chatbotAppearanceAndBehavior).toHaveAttribute('href', /\/chat\/chatbot\/appearance$/);
    await expect(this.chatbotEmergencyNotices).toHaveAttribute('href', /\/chat\/chatbot\/emergency-notices$/);
    await expect(this.chatbotFeedback).toHaveAttribute('href', /\/chat\/chatbot\/feedback$/);
  }

  private async setSection(
    name: 'Conversations' | 'Analytics' | 'Administration' | 'Chatbot',
    open: boolean,
  ): Promise<void> {
    const before = this.page.getByRole('button', { name, expanded: !open });
    const wanted = this.page.getByRole('button', { name, expanded: open });

    await expect(before.or(wanted)).toBeVisible();
    if (await before.isVisible()) await before.click();
    await expect(wanted).toBeVisible();
  }
}
