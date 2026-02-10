
import { AnalyticsData } from '../types';

export const MOCK_ANALYTICS: AnalyticsData = {
  totalUsers: 124,
  activeToday: 18,
  totalSessions: 452,
  avgAccuracy: 78,
  avgScore: 3250,
  mostFailedQuestion: "Which part of the URL is often spoofed in phishing?",
  gamePopularity: [
    { name: 'Phishing', plays: 156 },
    { name: 'Hacker/Def', plays: 124 },
    { name: 'Deepfake', plays: 89 },
    { name: 'Quiz', plays: 83 },
  ],
  accuracyTrend: [
    { date: 'Mon', accuracy: 65 },
    { date: 'Tue', accuracy: 72 },
    { date: 'Wed', accuracy: 68 },
    { date: 'Thu', accuracy: 85 },
    { date: 'Fri', accuracy: 82 },
    { date: 'Sat', accuracy: 78 },
    { date: 'Sun', accuracy: 91 },
  ],
  difficultyPerformance: [
    { level: 'Easy', success: 94 },
    { level: 'Medium', success: 62 },
    { level: 'Hard', success: 38 },
  ],
  topicWeaknesses: [
    { topic: 'URL Inspection', errorRate: 75 },
    { topic: 'MFA Logic', errorRate: 40 },
    { topic: 'Social Engineering', errorRate: 55 },
    { topic: 'Bio-Fakes', errorRate: 85 },
  ],
};
