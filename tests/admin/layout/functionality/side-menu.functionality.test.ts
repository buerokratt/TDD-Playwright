import { test } from '@setup/test-setup';

test.describe('SIDE MENU', { tag: ['@LAYOUT', '@FUNCTIONAL'] }, () => {
  test.beforeEach(async ({ landingPage, sideMenu }) => {
    await landingPage.open();
    await sideMenu.hideAllSubmenus();
  });

  test(
    'the side menu hides every open page on "Close menu", and lists those same pages on "Open menu"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ sideMenu }) => {
      await sideMenu.list();

      await test.step('submenu pages are hidden on "Close menu"', async () => {
        await sideMenu.collapseWholeMenu();
        await sideMenu.state('hide');
      });

      await test.step('submenu pages are listed on "Open menu"', async () => {
        await sideMenu.expandWholeMenu();
        await sideMenu.state('open');
      });
    },
  );

  test(
    'the side menu lists only its top-level sections on "Close menu" when no submenu is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ sideMenu }) => {
      await sideMenu.collapseWholeMenu();
      await sideMenu.state('idle');
    },
  );
});
