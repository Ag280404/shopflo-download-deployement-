
export type Outcome = 'converted' | 'abandoned' | 'payment_failed';
export type UserType = 'new' | 'returning';
export type Device = 'android' | 'ios' | 'desktop';
export type PaymentMethod = 'UPI_INTENT' | 'UPI_COLLECT' | 'COD' | 'CARD' | 'NETBANKING';
export type Gateway = 'G1' | 'G2' | 'G3';

export interface Session {
  id: string;
  startedAt: Date;
  userType: UserType;
  city: string;
  pincode: string;
  device: Device;
  cartValue: number;
  shippingEtaShown: boolean;
  paymentMethod: PaymentMethod | null;
  gateway: Gateway | null;
  couponStatus: 'none' | 'applied' | 'invalid';
  modulesUsed: string[];
  outcome: Outcome;
  prepaid: boolean;
  orderValue: number;
  createdAt: Date;
}

export interface Event {
  id: string;
  sessionId: string;
  type: 'checkout_started' | 'address_added' | 'payment_method_selected' | 'payment_attempt' | 'conversion' | 'failure' | 'abandonment';
  ts: Date;
  meta: any;
}

export interface Insight {
  id: string;
  createdAt: Date;
  windowStart: Date;
  windowEnd: Date;
  filters: any;
  title: string;
  evidence: string[];
  impactScore: number;
  recommendedFixes: string[];
  experimentPlan: ExperimentPlan;
  status: 'active' | 'resolved' | 'archived';
  segmentName: string;
  segmentMetric: number;
  baselineMetric: number;
  topDrivers: { feature: string; score: number }[];
}

export interface ExperimentPlan {
  hypothesis: string;
  targeting: {
    userType?: UserType;
    device?: Device;
    paymentMethod?: PaymentMethod;
    gateway?: Gateway;
    cartValueMin?: number;
    pincodeBucket?: string;
  };
  variants: {
    name: string;
    changes: { module: string; key: string; value: any }[];
  }[];
  primaryMetric: string;
  secondaryMetrics: string[];
  guardrails: string[];
  sampleSizeHeuristic: string;
  runtimeDays: number;
}
