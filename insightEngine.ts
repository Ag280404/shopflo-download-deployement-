
import { db } from '../lib/mockDb';
import { Insight, Session } from '../types';
import { generateAIInsight } from './geminiService';

function computeTopDrivers(segmentSessions: Session[]): { feature: string; score: number }[] {
  const badOutcomes = segmentSessions.filter(s => s.outcome !== 'converted');
  if (badOutcomes.length === 0) return [];

  const features: Record<string, number> = {};
  badOutcomes.forEach(s => {
    const keys = [
      `Device: ${s.device}`,
      `Method: ${s.paymentMethod}`,
      `Gateway: ${s.gateway}`,
      `User: ${s.userType}`,
      s.shippingEtaShown ? 'ETA Shown' : 'ETA Hidden',
      `Coupon: ${s.couponStatus}`
    ];
    keys.forEach(k => {
      features[k] = (features[k] || 0) + 1;
    });
  });

  return Object.entries(features)
    .map(([feature, count]) => ({ feature, score: (count / badOutcomes.length) * 100 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

export async function recomputeInsights() {
  const sessions = db.sessions;
  if (sessions.length === 0) return;

  const totalSessionsCount = sessions.length;
  const baselineAR = sessions.filter(s => s.outcome === 'abandoned').length / totalSessionsCount;
  const converted = sessions.filter(s => s.outcome === 'converted').length;
  const failed = sessions.filter(s => s.outcome === 'payment_failed').length;
  const baselinePFR = failed / (failed + converted || 1);

  const getLift = (segment: Session[], metric: 'AR' | 'PFR') => {
    if (segment.length === 0) return 0;
    if (metric === 'AR') {
      const segAR = segment.filter(s => s.outcome === 'abandoned').length / segment.length;
      return (segAR - baselineAR) * 100;
    } else {
      const sFails = segment.filter(s => s.outcome === 'payment_failed').length;
      const sConvs = segment.filter(s => s.outcome === 'converted').length;
      const segPFR = sFails / (sFails + sConvs || 1);
      return (segPFR - baselinePFR) * 100;
    }
  };

  const segments = [
    { name: 'Android + G1 (UPI)', filter: (s: Session) => s.device === 'android' && s.gateway === 'G1' && s.paymentMethod === 'UPI_INTENT', metric: 'PFR' as const },
    { name: 'New Users (COD, No ETA)', filter: (s: Session) => s.userType === 'new' && s.paymentMethod === 'COD' && !s.shippingEtaShown, metric: 'AR' as const },
    { name: 'High Cart Value (>3000, Prepaid Missing)', filter: (s: Session) => s.cartValue > 3000 && !s.prepaid, metric: 'AR' as const },
    { name: 'iOS (Coupon Invalid)', filter: (s: Session) => s.device === 'ios' && s.couponStatus === 'invalid', metric: 'AR' as const },
    { name: 'Returning Users (Pincode Bucket 4)', filter: (s: Session) => s.userType === 'returning' && s.pincode.startsWith('4'), metric: 'PFR' as const },
  ];

  db.insights = [];

  for (const seg of segments) {
    const segmentSessions = sessions.filter(seg.filter);
    // Lowered threshold to 5 for demo purposes
    if (segmentSessions.length < 5) continue;

    const lift = getLift(segmentSessions, seg.metric);
    // Lowered threshold to 2% for demo purposes
    if (lift > 2) {
      const aiResponse = await generateAIInsight({
        name: seg.name,
        metricType: seg.metric === 'AR' ? 'Abandonment' : 'Payment Failure',
        metricLift: lift,
        volume: segmentSessions.length,
        baseline: seg.metric === 'AR' ? baselineAR : baselinePFR
      });

      const insight: Insight = {
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
        windowStart: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        windowEnd: new Date(),
        filters: {},
        title: aiResponse.title,
        evidence: aiResponse.evidence,
        impactScore: (lift * segmentSessions.length) / (totalSessionsCount || 1),
        recommendedFixes: aiResponse.recommendedFixes,
        experimentPlan: aiResponse.experimentPlan,
        status: 'active',
        segmentName: seg.name,
        segmentMetric: lift + (seg.metric === 'AR' ? baselineAR * 100 : baselinePFR * 100),
        baselineMetric: (seg.metric === 'AR' ? baselineAR * 100 : baselinePFR * 100),
        topDrivers: computeTopDrivers(segmentSessions)
      };

      db.addInsight(insight);
    }
  }
}
