
import { db } from '../lib/mockDb';
import { Session, Event, Outcome, UserType, Device, PaymentMethod, Gateway } from '../types';

const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune'];
const gateways: Gateway[] = ['G1', 'G2', 'G3'];
const methods: PaymentMethod[] = ['UPI_INTENT', 'UPI_COLLECT', 'COD', 'CARD', 'NETBANKING'];

export async function seedDemoData(count: number = 2000) {
  db.clear();
  const sessions: Session[] = [];
  const events: Event[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const startedAt = new Date(now.getTime() - Math.random() * 14 * 24 * 60 * 60 * 1000);
    const userType: UserType = Math.random() > 0.4 ? 'returning' : 'new';
    const device: Device = Math.random() > 0.6 ? 'android' : (Math.random() > 0.5 ? 'ios' : 'desktop');
    const city = cities[Math.floor(Math.random() * cities.length)];
    const pincode = Math.floor(100000 + Math.random() * 899999).toString();
    const cartValue = Math.floor(500 + Math.random() * 4500);
    const shippingEtaShown = Math.random() > 0.3;
    const prepaid = Math.random() > 0.5;
    
    // Outcome Logic
    let outcome: Outcome = 'converted';
    const rand = Math.random();

    // Problem A: Android + G1 failure spike (High correlation)
    let gateway: Gateway | null = gateways[Math.floor(Math.random() * gateways.length)];
    let method: PaymentMethod | null = methods[Math.floor(Math.random() * methods.length)];
    
    if (device === 'android' && gateway === 'G1' && method === 'UPI_INTENT') {
      if (Math.random() > 0.3) outcome = 'payment_failed';
    } else if (userType === 'new' && method === 'COD' && !shippingEtaShown) {
      if (Math.random() > 0.5) outcome = 'abandoned';
    } else if (cartValue > 3000 && !prepaid) {
      if (Math.random() > 0.6) outcome = 'abandoned';
    } else {
      if (rand < 0.20) outcome = 'abandoned';
      else if (rand < 0.30) outcome = 'payment_failed';
    }

    const sessionId = `sess_${i}_${Math.random().toString(36).substr(2, 5)}`;
    const session: Session = {
      id: sessionId,
      startedAt,
      userType,
      city,
      pincode,
      device,
      cartValue,
      shippingEtaShown,
      paymentMethod: method,
      gateway: gateway,
      couponStatus: Math.random() > 0.8 ? 'invalid' : (Math.random() > 0.4 ? 'applied' : 'none'),
      modulesUsed: ['shipping', 'payment'],
      outcome,
      prepaid,
      orderValue: outcome === 'converted' ? cartValue : 0,
      createdAt: startedAt,
    };
    sessions.push(session);

    // Events Generation
    events.push({ id: `ev_${sessionId}_1`, sessionId, type: 'checkout_started', ts: startedAt, meta: {} });
    
    if (outcome !== 'abandoned' || Math.random() > 0.4) {
      const t2 = new Date(startedAt.getTime() + 5000 + Math.random() * 5000);
      events.push({ id: `ev_${sessionId}_2`, sessionId, type: 'address_added', ts: t2, meta: {} });
      
      const t3 = new Date(t2.getTime() + 10000 + Math.random() * 5000);
      events.push({ id: `ev_${sessionId}_3`, sessionId, type: 'payment_method_selected', ts: t3, meta: { method } });
      
      if (outcome === 'converted') {
        const t4 = new Date(t3.getTime() + 5000);
        events.push({ id: `ev_${sessionId}_4`, sessionId, type: 'payment_attempt', ts: t4, meta: {} });
        events.push({ id: `ev_${sessionId}_5`, sessionId, type: 'conversion', ts: new Date(t4.getTime() + 2000), meta: {} });
      } else if (outcome === 'payment_failed') {
        const t4 = new Date(t3.getTime() + 5000);
        events.push({ id: `ev_${sessionId}_4`, sessionId, type: 'payment_attempt', ts: t4, meta: {} });
        events.push({ id: `ev_${sessionId}_5`, sessionId, type: 'failure', ts: new Date(t4.getTime() + 1000), meta: { reason: 'gateway_timeout' } });
      } else {
        events.push({ id: `ev_${sessionId}_4`, sessionId, type: 'abandonment', ts: new Date(t3.getTime() + 15000), meta: {} });
      }
    }
  }

  db.seed(sessions, events);
}
