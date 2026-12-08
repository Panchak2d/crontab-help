import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PresetPicker } from '../../src/components/PresetPicker';
import { CRON_PRESETS } from '../../src/utils/constants';

describe('PresetPicker surprise button', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loads a preset and never repeats the previous pick back to back', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const onSelect = vi.fn();
    render(<PresetPicker currentFormat="unix" onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /surprise me/i });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onSelect).toHaveBeenNthCalledWith(1, CRON_PRESETS[0].expression, CRON_PRESETS[0].format);
    expect(onSelect).toHaveBeenNthCalledWith(2, CRON_PRESETS[1].expression, CRON_PRESETS[1].format);
  });
});
