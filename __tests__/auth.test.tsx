import { render } from '@testing-library/react-native';
import React from 'react';
import Index from '../app/index';

const mockUseAuth = jest.fn();

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock('expo-router', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    Redirect: ({ href }: { href: string }) => <Text>{`REDIRECT:${href}`}</Text>,
  };
});

describe('Auth guard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redirecter til login når bruker ikke er logget inn', () => {
    mockUseAuth.mockReturnValue({
      session: null,
      loading: false,
    });

    const { getByText, queryByText } = render(<Index />);

    expect(getByText('REDIRECT:/login')).toBeTruthy();
    expect(queryByText('REDIRECT:/(tabs)')).toBeNull();
  });

  it('redirecter til tabs når bruker er logget inn', () => {
    mockUseAuth.mockReturnValue({
      session: { user: { id: 'abc' } },
      loading: false,
    });

    const { getByText } = render(<Index />);

    expect(getByText('REDIRECT:/(tabs)')).toBeTruthy();
  });
});