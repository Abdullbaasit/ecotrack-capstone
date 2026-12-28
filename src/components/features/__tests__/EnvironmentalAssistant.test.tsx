
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from '@testing-library/react';

import EnvironmentalAssistant from '../EnvironmentalAssistant';

// Keep these tests focused on the chat component.
vi.mock('../StationAnalysisPanel', () => ({
  default: () => <div>Station analysis tool</div>,
}));

function createStreamResponse(chunks: string[]) {
  const encoder = new TextEncoder();

  const body = new ReadableStream({
    start(controller) {
      chunks.forEach(chunk => {
        controller.enqueue(encoder.encode(chunk));
      });

      controller.close();
    },
  });

  return {
    ok: true,
    status: 200,
    body,
  };
}

describe('EnvironmentalAssistant', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn()
    );

    // jsdom does not implement scrollIntoView.
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the initial assistant greeting', () => {
    render(<EnvironmentalAssistant />);

    expect(
  screen.getAllByText('EcoTrack Assistant')
).toHaveLength(2);

    expect(
      screen.getByText(/Welcome to EcoTrack Environmental Assistant/)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('Ask EcoTrack a question')
    ).toBeInTheDocument();
  });

  it('disables the send button when the question is empty', () => {
    render(<EnvironmentalAssistant />);

    expect(
      screen.getByRole('button', { name: 'Send message' })
    ).toBeDisabled();
  });

  it('displays a validation notice for an empty question', () => {
    render(<EnvironmentalAssistant />);

    const input = screen.getByLabelText(
      'Ask EcoTrack a question'
    );

    fireEvent.change(input, {
      target: { value: '   ' },
    });

    // The send button remains disabled for whitespace-only input.
    expect(
      screen.getByRole('button', { name: 'Send message' })
    ).toBeDisabled();
  });

  it('submits a question and displays the streamed response', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      createStreamResponse([
        'The air quality ',
        'in Ikeja is moderate.',
      ])
    );

    vi.stubGlobal('fetch', mockFetch);

    render(<EnvironmentalAssistant />);

    const input = screen.getByLabelText(
      'Ask EcoTrack a question'
    );

    fireEvent.change(input, {
      target: {
        value: 'What is the air quality in Ikeja?',
      },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Send message' })
    );

    expect(
      screen.getByText('What is the air quality in Ikeja?')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Preparing your environmental summary…')
    ).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      screen.getByText('The air quality in Ikeja is moderate.')
    ).toBeInTheDocument();

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          question: 'What is the air quality in Ikeja?',
        }),
      })
    );

    expect(
      screen.getByLabelText('Ask EcoTrack a question')
    ).toHaveValue('');
  });

  it('displays an error when the chat API returns an unsuccessful response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({
        error: 'Unable to process your request.',
      }),
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<EnvironmentalAssistant />);

    fireEvent.change(
      screen.getByLabelText('Ask EcoTrack a question'),
      {
        target: { value: 'Explain air quality' },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Send message' })
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      screen.getByText('Unable to process your request.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Response failed')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /retry/i })
    ).toBeInTheDocument();
  });

  it('handles network errors gracefully', async () => {
    const mockFetch = vi.fn().mockRejectedValue(
      new Error('Network unavailable')
    );

    vi.stubGlobal('fetch', mockFetch);

    render(<EnvironmentalAssistant />);

    fireEvent.change(
      screen.getByLabelText('Ask EcoTrack a question'),
      {
        target: { value: 'Explain environmental monitoring' },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Send message' })
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      screen.getByText('Network unavailable')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Response failed')
    ).toBeInTheDocument();
  });
});
