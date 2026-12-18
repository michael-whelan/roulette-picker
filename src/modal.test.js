import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './modal.tsx';

const renderModal = (overrides = {}) =>
  render(
    <Modal
      name="Rocio"
      url="https://example.com/rocio.png"
      removeWinnerNextSpin={false}
      onToggleRemoveWinner={() => {}}
      onSpinAgain={() => {}}
      onClose={() => {}}
      {...overrides}
    />
  );

test('shows the winner name and photo centred in a dialog', () => {
  renderModal();
  expect(screen.getByRole('dialog', { name: 'Winner' })).toBeInTheDocument();
  expect(screen.getByText('The winner is:')).toBeInTheDocument();
  expect(screen.getByText('Rocio')).toBeInTheDocument();
  expect(screen.getByAltText('Rocio')).toHaveAttribute(
    'src',
    'https://example.com/rocio.png'
  );
});

test('checkbox and buttons are wired up', async () => {
  const onToggleRemoveWinner = jest.fn();
  const onSpinAgain = jest.fn();
  const onClose = jest.fn();
  renderModal({ onToggleRemoveWinner, onSpinAgain, onClose });

  await userEvent.click(screen.getByRole('checkbox'));
  expect(onToggleRemoveWinner).toHaveBeenCalledWith(true);

  await userEvent.click(screen.getByRole('button', { name: /spin again/i }));
  expect(onSpinAgain).toHaveBeenCalledTimes(1);

  await userEvent.click(screen.getByRole('button', { name: /close/i }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('photo is omitted when there is no url', () => {
  renderModal({ url: undefined });
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});
