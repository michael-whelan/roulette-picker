import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

test('renders the wheel title from state', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { level: 1, name: 'Roulette picker' })
  ).toBeInTheDocument();
});

test('editing the title updates the page heading', async () => {
  render(<App />);
  const titleInput = screen.getByLabelText('Title:');
  await userEvent.type(titleInput, ' for the team');
  expect(
    screen.getByRole('heading', { level: 1, name: 'Roulette picker for the team' })
  ).toBeInTheDocument();
});
