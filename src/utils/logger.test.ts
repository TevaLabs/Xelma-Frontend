import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * logger.ts captures `import.meta.env.DEV` at module load time, so each
 * describe block resets the module registry and re-imports with a stubbed env.
 */

describe('logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  describe('production mode (DEV = false)', () => {
    it('logger.debug does not call console.debug', async () => {
      vi.stubEnv('DEV', false as unknown as string);
      const { logger } = await import('./logger');
      logger.debug('test message');
      expect(console.debug).not.toHaveBeenCalled();
    });

    it('logger.info does not call console.info', async () => {
      vi.stubEnv('DEV', false as unknown as string);
      const { logger } = await import('./logger');
      logger.info('test message');
      expect(console.info).not.toHaveBeenCalled();
    });

    it('logger.warn does not call console.warn', async () => {
      vi.stubEnv('DEV', false as unknown as string);
      const { logger } = await import('./logger');
      logger.warn('test message');
      expect(console.warn).not.toHaveBeenCalled();
    });

    it('logger.error always calls console.error', async () => {
      vi.stubEnv('DEV', false as unknown as string);
      const { logger } = await import('./logger');
      logger.error('something broke');
      expect(console.error).toHaveBeenCalledWith('something broke');
    });

    it('logger.error forwards all arguments', async () => {
      vi.stubEnv('DEV', false as unknown as string);
      const { logger } = await import('./logger');
      const err = new Error('oops');
      logger.error('[ctx] error:', err, { extra: true });
      expect(console.error).toHaveBeenCalledWith('[ctx] error:', err, { extra: true });
    });
  });

  describe('development mode (DEV = true)', () => {
    it('logger.debug calls console.debug', async () => {
      vi.stubEnv('DEV', true as unknown as string);
      const { logger } = await import('./logger');
      logger.debug('dev message');
      expect(console.debug).toHaveBeenCalledWith('dev message');
    });

    it('logger.info calls console.info', async () => {
      vi.stubEnv('DEV', true as unknown as string);
      const { logger } = await import('./logger');
      logger.info('dev message');
      expect(console.info).toHaveBeenCalledWith('dev message');
    });

    it('logger.warn calls console.warn', async () => {
      vi.stubEnv('DEV', true as unknown as string);
      const { logger } = await import('./logger');
      logger.warn('dev message');
      expect(console.warn).toHaveBeenCalledWith('dev message');
    });

    it('logger.error calls console.error', async () => {
      vi.stubEnv('DEV', true as unknown as string);
      const { logger } = await import('./logger');
      logger.error('dev error');
      expect(console.error).toHaveBeenCalledWith('dev error');
    });
  });
});
