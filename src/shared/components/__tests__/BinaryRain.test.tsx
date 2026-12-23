import React from 'react';
import { render } from '../../test-utils';
import BinaryRain from '../BinaryRain';
import useRafMousemove from '../../hooks/useRafMousemove';

vi.mock('../../hooks/useRafMousemove', () => ({ default: vi.fn() }));

const mockCtx = {
  fillRect: vi.fn(),
  fillText: vi.fn(),
  font: '',
  fillStyle: '',
  globalAlpha: 1,
};

beforeAll(() => {
  // jsdom has no canvas implementation — provide minimal mock
  HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx as any);
  // ResizeObserver not available in jsdom
  (globalThis as any).ResizeObserver = class {
    observe = vi.fn();
    disconnect = vi.fn();
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('BinaryRain', () => {
  it('renders a canvas element', () => {
    const { container } = render(<BinaryRain />);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('requests a 2d canvas context on mount', () => {
    render(<BinaryRain />);
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d');
  });

  it('wires the shared rAF-paced mousemove hook', () => {
    render(<BinaryRain />);

    expect(useRafMousemove).toHaveBeenCalledWith(expect.any(Function), true);
  });
});
