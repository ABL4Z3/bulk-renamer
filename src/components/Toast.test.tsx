import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Toast } from './Toast';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders success toast with correct styling', () => {
    const onClose = vi.fn();
    render(<Toast message="Success!" type="success" onClose={onClose} />);
    
    expect(screen.getByText('Success!')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('bg-green-50');
  });

  it('renders error toast with correct styling', () => {
    const onClose = vi.fn();
    render(<Toast message="Error occurred" type="error" onClose={onClose} />);
    
    expect(screen.getByText('Error occurred')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveClass('bg-red-50');
  });

  it('renders info toast with correct styling', () => {
    const onClose = vi.fn();
    render(<Toast message="Info message" type="info" onClose={onClose} />);
    
    expect(screen.getByText('Info message')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('bg-blue-50');
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<Toast message="Test" type="success" onClose={onClose} />);
    
    const closeButton = screen.getByLabelText('Close notification');
    closeButton.click();
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('auto-closes after specified duration', () => {
    const onClose = vi.fn();
    render(<Toast message="Test" type="success" onClose={onClose} duration={3000} />);
    
    expect(onClose).not.toHaveBeenCalled();
    
    vi.advanceTimersByTime(3000);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not auto-close when duration is 0', () => {
    const onClose = vi.fn();
    render(<Toast message="Test" type="success" onClose={onClose} duration={0} />);
    
    vi.advanceTimersByTime(10000);
    
    expect(onClose).not.toHaveBeenCalled();
  });
});
