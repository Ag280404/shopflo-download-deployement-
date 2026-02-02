
import { Session, Event, Insight, Outcome, UserType, Device, PaymentMethod, Gateway } from '../types';

class MockDB {
  sessions: Session[] = [];
  events: Event[] = [];
  insights: Insight[] = [];

  constructor() {
    this.load();
  }

  load() {
    const data = localStorage.getItem('dropoff_detective_db');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.sessions = parsed.sessions.map((s: any) => ({ ...s, startedAt: new Date(s.startedAt), createdAt: new Date(s.createdAt) }));
        this.events = parsed.events.map((e: any) => ({ ...e, ts: new Date(e.ts) }));
        this.insights = parsed.insights.map((i: any) => ({ ...i, createdAt: new Date(i.createdAt), windowStart: new Date(i.windowStart), windowEnd: new Date(i.windowEnd) }));
      } catch (e) {
        console.error("Failed to load DB", e);
      }
    }
  }

  save() {
    localStorage.setItem('dropoff_detective_db', JSON.stringify({
      sessions: this.sessions,
      events: this.events,
      insights: this.insights,
    }));
  }

  clear() {
    this.sessions = [];
    this.events = [];
    this.insights = [];
    this.save();
  }

  seed(sessions: Session[], events: Event[]) {
    this.sessions = sessions;
    this.events = events;
    this.save();
  }

  addInsight(insight: Insight) {
    this.insights.push(insight);
    this.save();
  }
}

export const db = new MockDB();
