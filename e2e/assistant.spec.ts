
import { test, expect } from '@playwright/test';

test('user can ask EcoTrack about environmental conditions', async ({ page }) => {
  test.setTimeout(60000);

  // Open the assistant
  await page.goto('/assistant');

  await expect(
    page.getByText('EcoTrack Assistant').first()
  ).toBeVisible();

  // Locate the question input
  const input = page.getByRole('textbox', {
    name: 'Ask EcoTrack a question',
  });

  // Enter a question
  await input.fill(
    'What is the air quality situation in Ikeja?'
  );

  // Submit the question
  await page.getByRole('button', {
    name: 'Send message',
  }).click();

  // Verify the user's question
  await expect(
    page.getByText('What is the air quality situation in Ikeja?')
  ).toBeVisible();

  // Verify that the environmental response starts appearing
  await expect(
    page.getByText(/air quality summary/i)
  ).toBeVisible({ timeout: 30000 });

  // Wait until the complete streamed response has finished
  await expect(input).toBeEnabled({
    timeout: 45000,
  });

  // Verify the input has been cleared
  await expect(input).toHaveValue('');
});
