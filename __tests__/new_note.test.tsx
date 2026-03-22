import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';

const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
const mockInsert = jest.fn();
const mockGetUser = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    replace: mockReplace,
    push: mockPush,
    back: mockBack,
  },
}));

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn().mockResolvedValue(undefined),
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
    auth: {
      getUser: mockGetUser,
    },
    from: jest.fn(() => ({
      insert: mockInsert,
    })),
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn(),
        getPublicUrl: jest.fn(() => ({
          data: { publicUrl: 'https://example.com/test.jpg' },
        })),
      })),
    },
  },
}));

describe('NewNoteScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());

    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: 'user-1',
          email: 'test@example.com',
        },
      },
    });

    mockInsert.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('oppretter notat og navigerer tilbake til tabs', async () => {
    const NewNoteScreen = require('../app/(tabs)/new_note').default;

    const { getByPlaceholderText, getByText } = render(<NewNoteScreen />);

    fireEvent.changeText(getByPlaceholderText('Title'), 'Test note');
    fireEvent.changeText(getByPlaceholderText('Write your note...'), 'Dette er en test');

    fireEvent.press(getByText('Save'));

    await waitFor(() => {
      expect(mockGetUser).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith({
        title: 'Test note',
        content: 'Dette er en test',
        created_by: 'user-1',
        created_by_email: 'test@example.com',
        image_url: null,
      });
    });

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    });
  });
});