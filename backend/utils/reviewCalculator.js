const { addDays, parseISO, format, differenceInDays, isBefore, isSameDay, isAfter } = require('date-fns');

const calculateReviewFields = (topicData) => {
  const learnedOn = typeof topicData.learnedOn === 'string' ? parseISO(topicData.learnedOn) : new Date(topicData.learnedOn);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. Calculate Due Dates
  const d1Due = format(addDays(learnedOn, 1), 'yyyy-MM-dd');
  const d3Due = format(addDays(learnedOn, 3), 'yyyy-MM-dd');
  const d7Due = format(addDays(learnedOn, 7), 'yyyy-MM-dd');
  const d14Due = format(addDays(learnedOn, 14), 'yyyy-MM-dd');
  const d30Due = format(addDays(learnedOn, 30), 'yyyy-MM-dd');

  const dues = [d1Due, d3Due, d7Due, d14Due, d30Due];
  const dones = [
    topicData.d1Done,
    topicData.d3Done,
    topicData.d7Done,
    topicData.d14Done,
    topicData.d30Done
  ];

  // 2. reviewsDone
  const reviewsDone = dones.filter(d => d !== null && d !== undefined && d !== '').length;

  // 3. lastDone
  const validDones = dones.filter(d => d).map(d => parseISO(d));
  let lastDone = null;
  if (validDones.length > 0) {
    lastDone = format(new Date(Math.max(...validDones)), 'yyyy-MM-dd');
  }

  // 4. nextReview
  let nextReview = null;
  for (let i = 0; i < dues.length; i++) {
    if (!dones[i]) {
      nextReview = dues[i];
      break;
    }
  }

  // 5. status
  let status = topicData.status || 'Active';
  if (reviewsDone === 5) {
    status = 'Completed';
  } else if (status !== 'Paused') {
    status = 'Active';
  }

  // 6. daysSinceLearned
  const daysSinceLearned = differenceInDays(today, learnedOn);

  // 7. reviewState
  let reviewState = 'Upcoming';
  if (reviewsDone === 5) {
    reviewState = 'Completed';
  } else if (nextReview) {
    const nextReviewDate = parseISO(nextReview);
    const threeDaysFromNow = addDays(today, 3);

    if (isBefore(nextReviewDate, today)) {
      reviewState = 'Overdue';
    } else if (isSameDay(nextReviewDate, today)) {
      reviewState = 'Due Today';
    } else if (isBefore(nextReviewDate, threeDaysFromNow) || isSameDay(nextReviewDate, threeDaysFromNow)) {
      reviewState = 'Due Soon';
    } else {
      reviewState = 'Upcoming';
    }

    // Check "Done for now"
    // If the current date is after lastDone but before nextReview, and we just finished a review today?
    // User logic: "If current review is done and next review is later"
    if (lastDone && isSameDay(parseISO(lastDone), today) && isAfter(nextReviewDate, today)) {
      reviewState = 'Done for now';
    }
  }

  return {
    d1Due, d3Due, d7Due, d14Due, d30Due,
    nextReview,
    reviewsDone,
    daysSinceLearned,
    status,
    reviewState,
    lastDone
  };
};

module.exports = { calculateReviewFields };
