import { DashboardService } from './dashboard.service';

type Prisma = Record<string, any>;

function makeService(prisma: Prisma) {
  const logger = { setContext: jest.fn(), log: jest.fn(), error: jest.fn() };
  return new DashboardService(prisma as any, logger as any);
}

describe('DashboardService', () => {
  describe('getSeries', () => {
    it('returns one point per day, zero-filled, split by provider', async () => {
      const today = new Date();
      const yesterday = new Date(today.getTime() - 86_400_000);
      const prisma = {
        transaction: {
          findMany: jest.fn().mockResolvedValue([
            { amount: 1000, createdAt: today, provider: { code: 'wave' } },
            { amount: 500, createdAt: today, provider: { code: 'om' } },
            { amount: 250, createdAt: today, provider: { code: 'wave' } },
          ]),
        },
      };
      const service = makeService(prisma);

      const series = await (service as any).getSeries('p1', yesterday);

      expect(series.length).toBeGreaterThanOrEqual(2);
      const last = series[series.length - 1];
      expect(last.total).toBe(1750);
      expect(last.byProvider).toEqual({ wave: 1250, om: 500 });
      // les jours sans paiement sont présents avec un total nul
      expect(series[0].total).toBe(0);
    });
  });

  describe('getAlerts', () => {
    const base = (providers: any[], counts: [number, number]) => ({
      transaction: {
        count: jest
          .fn()
          .mockResolvedValueOnce(counts[0])
          .mockResolvedValueOnce(counts[1]),
      },
      paymentProvider: { findMany: jest.fn().mockResolvedValue(providers) },
    });

    it('flags missing and misconfigured providers', async () => {
      const service = makeService(base([], [0, 0]));
      expect(await (service as any).getAlerts('p1')).toMatchObject({
        noActiveProvider: true,
        misconfiguredProviders: 0,
      });

      const service2 = makeService(
        base(
          [
            { isActive: true, hasValidSecretConfig: true, hasValidWebhookConfig: false },
            { isActive: true, hasValidSecretConfig: true, hasValidWebhookConfig: true },
            { isActive: false, hasValidSecretConfig: false, hasValidWebhookConfig: false },
          ],
          [3, 4],
        ),
      );
      expect(await (service2 as any).getAlerts('p1')).toEqual({
        expiringSoon: 3,
        failedLast24h: 4,
        misconfiguredProviders: 1,
        noActiveProvider: false,
      });
    });
  });

  describe('calculateGrowth', () => {
    it('handles an empty previous period', () => {
      const service = makeService({});
      expect((service as any).calculateGrowth(10, 0)).toBe(100);
      expect((service as any).calculateGrowth(0, 0)).toBe(0);
      expect((service as any).calculateGrowth(150, 100)).toBe(50);
    });
  });
});
