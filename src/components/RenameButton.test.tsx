import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RenameButton } from './RenameButton';

describe('RenameButton', () => {
  it('renders with download text when not generating', () => {
    const mockGenerateZip = vi.fn();
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={false}
        isDisabled={false}
      />
    );

    expect(screen.getByText('Download Zip')).toBeInTheDocument();
  });

  it('shows loading spinner when generating zip', () => {
    const mockGenerateZip = vi.fn();
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={true}
        isDisabled={false}
      />
    );

    expect(screen.getByText('Generating...')).toBeInTheDocument();
  });

  it('is disabled when isDisabled prop is true', () => {
    const mockGenerateZip = vi.fn();
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={false}
        isDisabled={true}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('is disabled when isGeneratingZip is true', () => {
    const mockGenerateZip = vi.fn();
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={true}
        isDisabled={false}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('calls onGenerateZip when clicked and not disabled', () => {
    const mockGenerateZip = vi.fn().mockResolvedValue(undefined);
    
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={false}
        isDisabled={false}
      />
    );

    const button = screen.getByRole('button');
    button.click();

    expect(mockGenerateZip).toHaveBeenCalledTimes(1);
  });

  it('does not call onGenerateZip when disabled', () => {
    const mockGenerateZip = vi.fn();
    
    render(
      <RenameButton
        onGenerateZip={mockGenerateZip}
        isGeneratingZip={false}
        isDisabled={true}
      />
    );

    const button = screen.getByRole('button');
    button.click();

    expect(mockGenerateZip).not.toHaveBeenCalled();
  });
});
