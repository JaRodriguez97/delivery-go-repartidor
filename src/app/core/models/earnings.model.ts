export type EarningsPeriod = 'today' | 'week' | 'month';

export interface EarningsSummary {
  period: EarningsPeriod;
  total: number;
  deliveries: number;
  tips: number;
}

export interface EarningsTransaction {
  id: string;
  orderCode?: string;
  amount: number;
  tipAmount?: number;
  createdAt: string;
  status?: string;
}

export interface EarningsTransactionsResponse {
  data: EarningsTransaction[];
  page: number;
  limit: number;
  total: number;
}
