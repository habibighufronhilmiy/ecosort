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

export interface UserRedemptionItem {
  id: string;
  reward_id: string;
  cost_points: number;
  status: RedemptionStatus;
  code: string;
  created_at: string;
  rewards: {
    name: string;
    kind: RewardKind;
    partner: string | null;
  } | null;
}
