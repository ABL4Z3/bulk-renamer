import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CaseTransformSelector } from './CaseTransformSelector';

describe('CaseTransformSelector', () => {
  it('renders all case transformation options', () => {
    const onChange = vi.fn();
    render(<CaseTransformSelector value="none" onChange={onChange} />);
    
    expect(screen.getByText('None')).toBeInTheDocument();
    expect(screen.getByText('kebab-case')).toBeInTheDocument();
    expect(screen.getByText('camelCase')).toBeInTheDocument();
    expect(screen.getByText('snake_case')).toBeInTheDocument();
  });

  it('displays examples for each transformation', () => {
    const onChange = vi.fn();
    render(<CaseTransformSelector value="none" onChange={onChange} />);
    
    expect(screen.getByText('My File Name')).toBeInTheDocument();
    expect(screen.getByText('my-file-name')).toBeInTheDocument();
    expect(screen.getByText('myFileName')).toBeInTheDocument();
    expect(screen.getByText('my_file_name')).toBeInTheDocument();
  });

  it('highlights the selected transformation', () => {
    const onChange = vi.fn();
    const { rerender } = render(<CaseTransformSelector value="kebab-case" onChange={onChange} />);
    
    const kebabButton = screen.getByRole('button', { name: /kebab-case transformation/i });
    expect(kebabButton).toHaveClass('bg-blue-500');
    
    rerender(<CaseTransformSelector value="camelCase" onChange={onChange} />);
    const camelButton = screen.getByRole('button', { name: /camelCase transformation/i });
    expect(camelButton).toHaveClass('bg-blue-500');
  });

  it('calls onChange when a transformation is selected', () => {
    const onChange = vi.fn();
    render(<CaseTransformSelector value="none" onChange={onChange} />);
    
    const snakeButton = screen.getByRole('button', { name: /snake_case transformation/i });
    snakeButton.click();
    
    expect(onChange).toHaveBeenCalledWith('snake_case');
  });

  it('allows changing between different transformations', () => {
    const onChange = vi.fn();
    render(<CaseTransformSelector value="none" onChange={onChange} />);
    
    // Click kebab-case
    screen.getByRole('button', { name: /kebab-case transformation/i }).click();
    expect(onChange).toHaveBeenCalledWith('kebab-case');
    
    // Click camelCase
    screen.getByRole('button', { name: /camelCase transformation/i }).click();
    expect(onChange).toHaveBeenCalledWith('camelCase');
    
    // Click snake_case
    screen.getByRole('button', { name: /snake_case transformation/i }).click();
    expect(onChange).toHaveBeenCalledWith('snake_case');
    
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});
