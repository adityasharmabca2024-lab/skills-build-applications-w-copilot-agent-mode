import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login page when not authenticated', () => {
  render(<App />);
  const heading = screen.getByText(/OctoFit Tracker/i);
  expect(heading).toBeInTheDocument();
});

test('renders login form with username and password fields', () => {
  render(<App />);
  const usernameInput = screen.getByPlaceholderText(/Enter your username/i);
  const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
  const signInButton = screen.getByRole('button', { name: /Sign In/i });
  expect(usernameInput).toBeInTheDocument();
  expect(passwordInput).toBeInTheDocument();
  expect(signInButton).toBeInTheDocument();
});

test('renders demo credentials on login page', () => {
  render(<App />);
  const trainerText = screen.getByText(/paul_trainer/i);
  expect(trainerText).toBeInTheDocument();
});
