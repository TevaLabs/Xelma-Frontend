import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AvatarCropModal from './AvatarCropModal';

describe('AvatarCropModal', () => {
  const dummySrc = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  it('renders crop modal with controls', async () => {
    render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByText('CROP YOUR AVATAR')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply Crop' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('calls onClose when Cancel button is clicked', () => {
    const onClose = vi.fn();
    render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('updates scale when zoom range slider is changed', () => {
    render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

    const zoomInput = screen.getByLabelText('Avatar Zoom');
    fireEvent.change(zoomInput, { target: { value: '2' } });
    expect(screen.getByText('200%')).toBeInTheDocument();
  });

  describe('pointer and touch drag support', () => {
    it('supports pointer down event to start dragging', () => {
      render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

      const cropArea = screen.getByRole('dialog').querySelector('.cursor-grab');
      expect(cropArea).toBeInTheDocument();

      if (cropArea) {
        fireEvent.pointerDown(cropArea, { clientX: 100, clientY: 100, pointerId: 1 });
        expect(cropArea).toHaveClass('touch-none');
      }
    });

    it('supports pointer move event for dragging', () => {
      render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

      const cropArea = screen.getByRole('dialog').querySelector('.cursor-grab');
      expect(cropArea).toBeInTheDocument();

      if (cropArea) {
        fireEvent.pointerDown(cropArea, { clientX: 100, clientY: 100, pointerId: 1 });
        fireEvent.pointerMove(cropArea, { clientX: 150, clientY: 150, pointerId: 1 });
        fireEvent.pointerUp(cropArea, { pointerId: 1 });
      }
    });

    it('supports pointer cancel event', () => {
      render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

      const cropArea = screen.getByRole('dialog').querySelector('.cursor-grab');
      expect(cropArea).toBeInTheDocument();

      if (cropArea) {
        fireEvent.pointerDown(cropArea, { clientX: 100, clientY: 100, pointerId: 1 });
        fireEvent.pointerCancel(cropArea, { pointerId: 1 });
      }
    });

    it('applies touch-none class to prevent default touch scrolling', () => {
      render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

      const cropArea = screen.getByRole('dialog').querySelector('.cursor-grab');
      expect(cropArea).toHaveClass('touch-none');
    });

    it('removes pointer-events-none from canvas to enable interaction', () => {
      render(<AvatarCropModal imageSrc={dummySrc} onCropComplete={vi.fn()} onClose={vi.fn()} />);

      const canvas = screen.getByRole('dialog').querySelector('canvas');
      expect(canvas).not.toHaveClass('pointer-events-none');
    });
  });
});
