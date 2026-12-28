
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

import StationAnalysisPanel from '../StationAnalysisPanel';

const mockStation = {
  success: true,
  data: {
    stationId: 'ST-002',
    name: 'Ikeja Monitoring Station',
    area: 'Ikeja',
    readings: {
      air: 85,
      water: 72,
      temperature: 31,
      humidity: 65,
    },
    status: 'Moderate',
    dataSource: 'EcoTrack demonstration dataset',
    disclaimer: 'These measurements are illustrative.',
  },
};

describe('StationAnalysisPanel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders the station analysis form', () => {
    render(<StationAnalysisPanel />);

    expect(
      screen.getByText('Environmental Station Analysis')
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue('ST-002')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /analyse/i })
    ).toBeEnabled();
  });

  it('disables Analyse when the station ID is empty', () => {
    render(<StationAnalysisPanel />);

    fireEvent.change(screen.getByDisplayValue('ST-002'), {
      target: { value: '   ' },
    });

    expect(
      screen.getByRole('button', { name: /analyse/i })
    ).toBeDisabled();
  });

  it('updates the station ID input', () => {
    render(<StationAnalysisPanel />);

    const input = screen.getByDisplayValue('ST-002');

    fireEvent.change(input, {
      target: { value: 'ST-004' },
    });

    expect(input).toHaveValue('ST-004');
  });

  it('displays environmental readings after successful analysis', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockStation,
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<StationAnalysisPanel />);

    fireEvent.click(
      screen.getByRole('button', { name: /analyse/i })
    );

    expect(
      screen.getByText('Preparing tool input')
    ).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(
      screen.getByText('Ikeja Monitoring Station')
    ).toBeInTheDocument();

    expect(screen.getByText('Output available')).toBeInTheDocument();

    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('72')).toBeInTheDocument();
    expect(screen.getByText('31°C')).toBeInTheDocument();
    expect(screen.getByText('65%')).toBeInTheDocument();

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/station-analysis',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stationId: 'ST-002' }),
      })
    );
  });

  it('displays an error when station analysis fails', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        success: false,
        error: 'Station not found.',
      }),
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<StationAnalysisPanel />);

    fireEvent.click(
      screen.getByRole('button', { name: /analyse/i })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(screen.getByText('Analysis failed')).toBeInTheDocument();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Station not found.'
    );

    expect(screen.getByText('Output error')).toBeInTheDocument();
  });

  it('handles network errors gracefully', async () => {
    const mockFetch = vi.fn().mockRejectedValue(
      new Error('Network unavailable')
    );

    vi.stubGlobal('fetch', mockFetch);

    render(<StationAnalysisPanel />);

    fireEvent.click(
      screen.getByRole('button', { name: /analyse/i })
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Network unavailable'
    );

    expect(screen.getByText('Output error')).toBeInTheDocument();
  });
});
