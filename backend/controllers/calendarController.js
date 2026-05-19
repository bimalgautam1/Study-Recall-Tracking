const { Topic, Setup } = require("../models");
const { addDays, format, parseISO, isValid, differenceInCalendarDays, isBefore, startOfDay } = require("date-fns");
const { Op } = require("sequelize");

exports.getSixtyDayView = async (req, res) => {
  try {
    const { startDate: customStartDate, endDate: customEndDate, days = 60 } = req.query;

    let startDate;
    let numDays;

    if (customStartDate && customEndDate) {
      // Use custom date range
      startDate = startOfDay(parseISO(customStartDate));
      const endDate = startOfDay(parseISO(customEndDate));

      if (!isValid(startDate) || !isValid(endDate)) {
        return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD format.' });
      }

      // Ensure start is before or equal to end
      if (isBefore(endDate, startDate)) {
        return res.status(400).json({ message: 'End date must be after start date.' });
      }

      // inclusive count of days (use differenceInCalendarDays on startOfDay Dates, works fine)
      numDays = Math.max(1, differenceInCalendarDays(endDate, startDate) + 1);
    } else if (customStartDate) {
      // Use custom start date with specified number of days
      startDate = startOfDay(parseISO(customStartDate));

      if (!isValid(startDate)) {
        return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD format.' });
      }

      numDays = parseInt(days) || 60;

      if (isNaN(numDays) || numDays < 1) {
        return res.status(400).json({ message: 'Days must be a positive number.' });
      }
    } else {
      // Default: use Setup startDate and endDate (or 60 days from startDate)
      const setup = await Setup.findOne();
      const startDateStr = setup?.startDate || format(new Date(), 'yyyy-MM-dd');
      startDate = startOfDay(parseISO(startDateStr));

      if (setup?.endDate) {
        // Use endDate from setup - calculate exact number of days
        const endDate = startOfDay(parseISO(setup.endDate));
        numDays = Math.max(1, differenceInCalendarDays(endDate, startDate) + 1);
      } else {
        // Fallback to 60 days
        numDays = 60;
      }
    }

    const topics = await Topic.findAll();

    const calendar = [];

    for (let i = 0; i < numDays; i++) {
        const currentDate = addDays(startDate, i);
        const dateStr = format(currentDate, 'yyyy-MM-dd');

        const learnedTopics = topics.filter(t => t.learnedOn === dateStr);

        const reviewsDue = topics.filter(t => {
            const dues = [t.d1Due, t.d3Due, t.d7Due, t.d14Due, t.d30Due];
            const dones = [t.d1Done, t.d3Done, t.d7Done, t.d14Done, t.d30Done];
            return dues.some((due, idx) => due === dateStr && !dones[idx]);
        });

        const reviewsCompleted = topics.filter(t => {
            const dones = [t.d1Done, t.d3Done, t.d7Done, t.d14Done, t.d30Done];
            return dones.some(done => done === dateStr);
        });

        calendar.push({
            date: dateStr,
            learnedTopics: learnedTopics.map(t => ({ id: t.id, topic: t.topic, subject: t.subject })),
            reviewsDue: reviewsDue.map(t => ({ id: t.id, topic: t.topic, subject: t.subject })),
            reviewsCompleted: reviewsCompleted.map(t => ({ id: t.id, topic: t.topic, subject: t.subject }))
        });
    }

    // Sanity check: ensure we return exactly numDays entries
    if (calendar.length !== numDays) {
      console.warn(`Calendar length mismatch: expected ${numDays}, got ${calendar.length}`);
    }

    res.json(calendar);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
