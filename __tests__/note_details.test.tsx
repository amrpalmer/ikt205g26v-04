import { render, waitFor } from '@testing-library/react-native';
import React from 'react';

const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockSingle = jest.fn();
const mockEq = jest.fn(() => ({ single: mockSingle }));
const mockSelect = jest.fn(() => ({ eq: mockEq }));
const mockFrom = jest.fn(() => ({ select: mockSelect }));

jest.mock('expo-router', () => ({
  router: {
    back: mockBack,
    replace: mockReplace,
  },
  useLocalSearchParams: () => ({ id: '1' }),
}));

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('@/components/themed-text', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    ThemedText: ({ children, ...props }: any) => <Text {...props}>{children}</Text>,
  };
});

jest.mock('@/components/themed-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    ThemedView: ({ children, ...props }: any) => <View {...props}>{children}</View>,
  };
});

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: mockFrom,
  },
}));

describe('DetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('viser loader mens notatet hentes og skjuler den når data er lastet', async () => {
    let resolvePromise!: (value: any) => void;

    const pendingPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    mockSingle.mockReturnValue(pendingPromise);

    const DetailScreen = require('../app/(tabs)/note_details/[id]').default;

    const { getByTestId, queryByTestId, getByDisplayValue } = render(<DetailScreen />);

    expect(getByTestId('loader')).toBeTruthy();

    resolvePromise({
      data: {
        id: '1',
        title: 'Mitt notat',
        content: 'Dette ble hentet fra mock',
        image_url: null,
      },
      error: null,
    });

    await waitFor(() => {
      expect(queryByTestId('loader')).toBeNull();
    });

    expect(getByDisplayValue('Mitt notat')).toBeTruthy();
    expect(getByDisplayValue('Dette ble hentet fra mock')).toBeTruthy();
  });
});