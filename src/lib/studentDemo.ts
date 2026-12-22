import { challengeCategories } from './courseCatalog';

export const demoCompletedLessons = [1, 2, 3];
export const demoSubmissions = [
  { challengeId: 1, evidence: 'Transaction log: supplies $20; revenue $56; profit $36. Goal: $200. Result: missed the goal.', text: 'I used $20 for lemonade supplies and sold 28 cups at $2 each. My first location had almost no foot traffic. Moving closer to the community sports field helped, but I ran out of time before reaching $200.', reflection: 'I expected a good product to sell itself. I learned that location and timing matter as much as the product. Next time I would test demand before spending the entire budget.' },
  { challengeId: 7, evidence: 'Resale log: purchase $6; sale $15; profit $9, before travel costs.', text: 'I bought a used board game for $6, checked that all the pieces were there, and listed it for $18. One buyer offered $15 and picked it up that evening.', reflection: 'My first photos were too dark and nobody responded. Clear photos and an honest description made the difference. I also learned to count travel costs, not just the purchase price.' },
  { challengeId: 13, evidence: 'Content plan: Monday — tip; Wednesday — behind the scenes; Friday — customer question.', text: 'I reviewed a fictional school pop-up shop account. Product-only posts were repetitive, so I planned a week of helpful tips, behind-the-scenes stories, and one question for followers.', reflection: 'I used to think posting more was the whole strategy. Planning around what an audience actually needs gave each post a purpose. I would measure saves and replies instead of only likes.' },
  { challengeId: 25, evidence: 'Illustrative A/B results: post A — 120 views, 3 replies; post B — 110 views, 9 replies.', text: 'I compared a product photo caption with a question-led caption for the same fictional offer. The question-led version received fewer views but more replies.', reflection: 'The most-viewed post was not the most useful one. A small test helped me challenge my assumptions. With a real campaign I would repeat the test before drawing a firm conclusion.' },
  { challengeId: 32, evidence: 'Interview notes: 15 minutes; topics — first customers, pricing mistakes, asking for help.', text: 'In this sample scenario, I asked a local shop owner for a short conversation about their first year in business. They described underpricing their time and waiting too long to ask customers for feedback.', reflection: 'I was nervous that asking would be annoying. Making a specific, short request made it easier. My biggest takeaway was that asking questions is a business skill, not a sign of weakness.' },
];

export const demoReflections: Record<number, Record<string, string>> = {
  1: { surprise: 'Revenue is not profit. Small costs can quietly erase a sale, so I need to track what I spend as well as what I earn.', 'roi-learning': 'I can compare opportunities by calculating the return relative to my starting investment, while also thinking about time and risk.', 'selling-perspective': 'Selling can mean helping someone solve a problem. Listening before pitching is more useful than trying to pressure someone.', 'cuban-advice': 'Knowing my product and doing the work stood out. I want to test a small idea and learn from customer feedback rather than wait for a perfect plan.' },
  2: { 'recent-posts': 'In this fictional example, I shared a behind-the-scenes shop setup and a practical checklist for planning a small fundraiser.', 'shareability-factors': 'The setup felt relatable and the checklist was useful. Both gave someone a reason to share beyond simply promoting a product.' },
  3: { 'afraid-to-ask': 'I wanted to ask a small business owner for advice but worried I would be wasting their time.', 'what-if-asked': 'They could say no, but they might agree if I made the request specific and easy to fit into their schedule.', 'ask-result': 'In the sample scenario they agreed to a 15-minute conversation. Preparing three questions made the meeting focused and useful.' },
};

export const demoChallenges = Object.entries(challengeCategories).flatMap(([category, group]) =>
  group.challenges.map(challenge => ({ ...challenge, category, categoryTitle: group.title }))
);
export type DemoChallenge = typeof demoChallenges[number];
export function getDemoChallengeStatus(challenge: Pick<DemoChallenge, 'id' | 'requiredLessons'>) {
  if (demoSubmissions.some(submission => submission.challengeId === challenge.id)) return 'Completed';
  return challenge.requiredLessons.every(id => demoCompletedLessons.includes(id)) ? 'Unlocked' : 'Locked';
}
export const demoProgress = Math.round((demoCompletedLessons.length + demoSubmissions.length) / 24 * 100);
