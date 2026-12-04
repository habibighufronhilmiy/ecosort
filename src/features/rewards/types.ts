export type RewardKind = 'voucher' | 'merchandise' | 'donation' | string;
export type RedemptionStatus = 'pending' | 'fulfilled' | 'cancelled';

export interface RewardItem {
  id: string;
  name: string;
  description: string | null;
  cost_points: number;
  stock: number;
  kind: RewardKind;
  partner: string | null;
}

export interface RedeemResult {
  redemption_id: string;
  code: string;
  cost_points: number;
  status: RedemptionStatus;
}
