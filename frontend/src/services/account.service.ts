// Add this method to accountService or create a new service file

import api from './auth.service';

export interface CreditInfo {
  has_credit: boolean;
  credit_limit: number;
  available_credit: number;
  outstanding_balance: number;
  payment_terms: string | null;
  organization_name: string;
}

export const accountService = {
  async getCreditInfo(): Promise<CreditInfo> {
    const response = await api.get('/account/credit');
    return response.data;
  },
};
