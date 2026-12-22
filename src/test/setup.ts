import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import '../i18n';

// Mock global fetch (return empty JSON by default for component mount effects)
global.fetch = vi.fn().mockResolvedValue({
  ok: true,
  json: async () => [],
});

// jsdom does not implement scrollIntoView (used by ChatSidebar)
Element.prototype.scrollIntoView = vi.fn();

Element.prototype.setPointerCapture = vi.fn();
Element.prototype.releasePointerCapture = vi.fn();

// Required by lightweight-charts / fancy-canvas in jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// jsdom canvas stub for lightweight-charts
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  canvas: document.createElement('canvas'),
  clearRect: vi.fn(),
  fillRect: vi.fn(),
  getImageData: vi.fn(),
  putImageData: vi.fn(),
  createImageData: vi.fn(),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  measureText: vi.fn(() => ({ width: 0 })),
  transform: vi.fn(),
  rect: vi.fn(),
  arc: vi.fn(),
  scale: vi.fn(),
  rotate: vi.fn(),
  translate: vi.fn(),
  clip: vi.fn(),
  fillText: vi.fn(),
  strokeText: vi.fn(),
})) as unknown as typeof HTMLCanvasElement.prototype.getContext;

// Proper EventSource mock implementation
class MockEventSource {
  url: string;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onopen: ((event: Event) => void) | null = null;
  readyState: number = 0;
  CONNECTING = 0;
  OPEN = 1;
  CLOSED = 2;
  
  private listeners: Map<string, ((event: MessageEvent) => void)[]> = new Map();

  constructor(url: string) {
    this.url = url;
    
    // Bind methods to ensure they work correctly
    this.addEventListener = this.addEventListener.bind(this);
    this.removeEventListener = this.removeEventListener.bind(this);
    this.close = this.close.bind(this);
    
    // Simulate connection opening
    setTimeout(() => {
      this.readyState = this.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 0);
  }

  addEventListener(type: string, listener: (event: MessageEvent) => void): void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)!.push(listener);
  }

  removeEventListener(type: string, listener: (event: MessageEvent) => void): void {
    const typeListeners = this.listeners.get(type);
    if (typeListeners) {
      const index = typeListeners.indexOf(listener);
      if (index > -1) {
        typeListeners.splice(index, 1);
      }
    }
  }

  close(): void {
    this.readyState = this.CLOSED;
  }

  // Helper method for tests to simulate events
  simulateMessage(type: string, data: any): void {
    const event = new MessageEvent('message', { data: JSON.stringify(data) });
    
    // Call specific event listeners
    const typeListeners = this.listeners.get(type);
    if (typeListeners) {
      typeListeners.forEach(listener => listener(event));
    }
    
    // Call generic onmessage handler
    if (this.onmessage) {
      this.onmessage(event);
    }
  }

  simulateError(): void {
    const event = new Event('error');
    if (this.onerror) {
      this.onerror(event);
    }
  }
}

// Create a constructor function that returns MockEventSource instances
const EventSourceInstances: MockEventSource[] = [];

// Create the mock constructor
function MockEventSourceConstructor(url: string) {
  const instance = new MockEventSource(url);
  EventSourceInstances.push(instance);
  return instance;
}

// Add static properties to the constructor
MockEventSourceConstructor.CONNECTING = 0;
MockEventSourceConstructor.OPEN = 1;
MockEventSourceConstructor.CLOSED = 2;

// Replace global EventSource with our mock
global.EventSource = vi.fn(MockEventSourceConstructor) as any;

// Helper to get the latest EventSource instance for tests
(global as any).getLatestEventSourceInstance = () => {
  return EventSourceInstances[EventSourceInstances.length - 1];
};

// Helper to clear instances between tests
(global as any).clearEventSourceInstances = () => {
  EventSourceInstances.length = 0;
};

// Mock localStorage: patch existing Storage so modules that captured it earlier
// (e.g. zustand persist created during setup import) see the same backing store.
const localStorageBacking: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => (key in localStorageBacking ? localStorageBacking[key] : null),
  setItem: (key: string, value: string) => {
    localStorageBacking[key] = String(value);
  },
  removeItem: (key: string) => {
    delete localStorageBacking[key];
  },
  clear: () => {
    for (const key of Object.keys(localStorageBacking)) delete localStorageBacking[key];
  },
};
Object.assign(window.localStorage, localStorageMock);
if (globalThis.localStorage && globalThis.localStorage !== window.localStorage) {
  Object.assign(globalThis.localStorage, localStorageMock);
}

// Mock matchMedia for JSDOM / responsive components
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock ResizeObserver for JSDOM / charts
class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
global.ResizeObserver = ResizeObserverMock as any;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorageMock.clear();
  // Clear EventSource instances between tests
  (global as any).clearEventSourceInstances?.();
});
