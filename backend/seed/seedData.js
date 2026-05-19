const { Topic, Setup } = require('../models');
const { calculateReviewFields } = require('../utils/reviewCalculator');
const { format, subDays } = require('date-fns');

const seed = async () => {
  try {
    // Clear existing data
    await Topic.destroy({ where: {}, truncate: true, cascade: true });
    await Setup.destroy({ where: {}, truncate: true, cascade: true });

    console.log('Database cleared');

    // Create Initial Setup
    await Setup.create({
      startDate: '2026-04-01',
      examDate: '2026-06-01',
      subjects: ["Java", "Operating System", "DSA", "Probability"],
      reviewIntervals: [1, 3, 7, 14, 30]
    });

    const topicsBatch = [
      {
        subject: 'Java',
        topic: 'Servlet Life Cycle',
        topicType: 'Theory',
        priority: 'High',
        learnedOn: '2026-04-20',
        confidence: 3,
        recallPrompt: 'Explain init(), service(), destroy(), and draw lifecycle diagram.',
        d1Done: '2026-04-21'
      },
      {
        subject: 'Java',
        topic: 'PreparedStatement',
        topicType: 'Theory + Code',
        priority: 'High',
        learnedOn: '2026-04-22',
        confidence: 2,
        recallPrompt: 'Why is PreparedStatement better than Statement? Write insert and update examples.'
      },
      {
        subject: 'Java',
        topic: 'TCP Client Server',
        topicType: 'Code',
        priority: 'High',
        learnedOn: '2026-04-18',
        confidence: 4,
        recallPrompt: 'Explain socket, streams, send, receive, and close steps.',
        d1Done: '2026-04-19',
        d3Done: '2026-04-21'
      },
      {
        subject: 'Operating System',
        topic: 'Deadlock Conditions',
        topicType: 'Theory',
        priority: 'Medium',
        learnedOn: '2026-04-15',
        confidence: 4,
        recallPrompt: 'List and explain the 4 Coffman conditions.',
        d1Done: '2026-04-16',
        d3Done: '2026-04-18',
        d7Done: '2026-04-22'
      },
      {
        subject: 'DSA',
        topic: 'AVL Rotations',
        topicType: 'Code',
        priority: 'Medium',
        learnedOn: '2026-04-21',
        confidence: 2,
        recallPrompt: 'Explain LL, RR, LR, and RL rotations with examples.',
        d1Done: '2026-04-22'
      },
      {
        subject: 'Probability',
        topic: 'Bayes Theorem',
        topicType: 'Formula',
        priority: 'Low',
        learnedOn: '2026-04-10',
        confidence: 5,
        recallPrompt: 'State Bayes theorem and solve one probability problem.',
        d1Done: '2026-04-11',
        d3Done: '2026-04-13',
        d7Done: '2026-04-17'
      }
    ];

    for (const data of topicsBatch) {
      const calculated = calculateReviewFields(data);
      await Topic.create({ ...data, ...calculated });
    }

    console.log('Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seed();
