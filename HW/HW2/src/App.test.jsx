import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App.jsx';

describe('HW2 Evidence Telemetry, Ban Timeline & Appeal Chat UI', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders telemetry metrics and server ban log vs handcam timeline', () => {
    render(<App />);

    const telemetrySection = screen.getByRole('region', {
      name: /evidence telemetry/i,
    });
    expect(within(telemetrySection).getByText('CLIP-HIMASS-01')).toBeTruthy();
    expect(within(telemetrySection).getByText(/1\.42°/)).toBeTruthy();

    const timelineSection = screen.getByRole('region', {
      name: /ban timeline comparison/i,
    });
    expect(within(timelineSection).getByText('BAN-2026-0923-01')).toBeTruthy();
    expect(within(timelineSection).getByText('AUTOMATED_RECOIL_ANOMALY')).toBeTruthy();
  });

  it('filters evidence telemetry and timeline entries by player tag', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'TanVuu' }));

    const telemetrySection = screen.getByRole('region', {
      name: /evidence telemetry/i,
    });
    expect(within(telemetrySection).getByText('CLIP-TANVUU-02')).toBeTruthy();
    expect(within(telemetrySection).queryByText('CLIP-HIMASS-01')).toBeNull();
  });

  it('allows submitting a community appeal message via the chat form', () => {
    render(<App />);

    const authorInput = screen.getByLabelText(/author tag/i);
    const messageInput = screen.getByLabelText(/appeal message/i);
    const submitBtn = screen.getByRole('button', { name: /submit appeal/i });

    fireEvent.change(authorInput, { target: { value: 'AnalystVN' } });
    fireEvent.change(messageInput, {
      target: { value: 'Handcam frame 120 confirms manual recoil pull (+4ms).' },
    });
    fireEvent.click(submitBtn);

    const chatSection = screen.getByRole('region', {
      name: /community appeal/i,
    });
    expect(within(chatSection).getByText('AnalystVN')).toBeTruthy();
    expect(
      within(chatSection).getByText(
        /Handcam frame 120 confirms manual recoil pull/i,
      ),
    ).toBeTruthy();
  });
});
