import { apiClient } from "../api-client";

export interface DashboardResponse {
  stats: {
    totalVolume: number;
    totalTransactions: number;
    successRate: number;
    growth: {
      volume: number;
      transactions: number;
      successRate: number;
    };
  };
  providerStats: {
    name: string;
    code: string;
    logoUrl: string | null;
    volume: number;
    transactions: number;
    successRate: number;
    percentage: number;
  }[];
  quickStats: {
    averageTransaction: number;
    averageFees: number;
    newPayers: number;
    topMethods: {
      name: string;
      code: string;
      percentage: number;
    }[];
  };
  series: {
    date: string; // YYYY-MM-DD
    total: number;
    byProvider: Record<string, number>;
  }[];
  alerts: {
    expiringSoon: number;
    failedLast24h: number;
    misconfiguredProviders: number;
    noActiveProvider: boolean;
  };
  recentTransactions: {
    id: string;
    reference: string;
    amount: number;
    currency: string;
    status: "PENDING" | "SUCCEEDED" | "FAILED" | "CANCELLED" | "EXPIRED" | "REFUNDED";
    provider: {
      name: string;
      code: string;
    };
    payer: {
      phone: string;
      email: string;
      name: string;
    };
    createdAt: string; // ISO date string
    timeAgo: string;
  }[];
}

export const dashboardApi = {
  get: async (projectId: string, params?: { timeRange?: "1d" | "7d" | "30d" | "90d" }) => {
    const { data } = await apiClient.get<DashboardResponse>(`/projects/${projectId}/dashboard`, { params });
    return data;
  },
};