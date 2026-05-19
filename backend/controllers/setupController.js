const { Setup } = require("../models");
const { format, addDays, isBefore, startOfDay, parseISO, isValid } = require("date-fns");

exports.getSetup = async (req, res) => {
  try {
    let setup = await Setup.findOne();
    if (!setup) {
      // Create default with startDate = today, endDate = 60 days from now
      const today = format(new Date(), 'yyyy-MM-dd');
      setup = await Setup.create({
        startDate: today,
        endDate: format(addDays(new Date(), 60), 'yyyy-MM-dd'),
        examDate: format(addDays(new Date(), 60), 'yyyy-MM-dd'),
        subjects: ["Java", "Operating System", "DSA", "Probability"],
        reviewIntervals: [1, 3, 7, 14, 30]
      });
    }
    res.json(setup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateSetup = async (req, res) => {
  try {
    let setup = await Setup.findOne();
    if (!setup) {
      // Create with provided values or defaults
      const { startDate, endDate, examDate, subjects, reviewIntervals } = req.body;
      
      // Validate provided date formats (if any)
      
      if (startDate) {
        const parsedStart = startOfDay(parseISO(startDate));
        if (!isValid(parsedStart)) {
          return res.status(400).json({ message: 'Invalid start date format. Use YYYY-MM-DD.' });
        }
      }
      
      if (endDate) {
        const parsedEnd = startOfDay(parseISO(endDate));
        if (!isValid(parsedEnd)) {
          return res.status(400).json({ message: 'Invalid end date format. Use YYYY-MM-DD.' });
        }
      }

      // If both dates are provided, ensure end date is after start date
      if (startDate && endDate) {
        const parsedStart = startOfDay(parseISO(startDate));
        const parsedEnd = startOfDay(parseISO(endDate));
        if (isBefore(parsedEnd, parsedStart)) {
          return res.status(400).json({ message: 'End date must be after start date.' });
        }
      }
      
      setup = await Setup.create({
        startDate: startDate || format(new Date(), 'yyyy-MM-dd'),
        endDate: endDate || format(addDays(new Date(), 60), 'yyyy-MM-dd'),
        examDate: examDate || format(addDays(new Date(), 60), 'yyyy-MM-dd'),
        subjects: subjects || ["Java", "Operating System", "DSA", "Probability"],
        reviewIntervals: reviewIntervals || [1, 3, 7, 14, 30]
      });
     } else {
       // Update - allow null values to clear fields
       const { startDate, endDate, examDate, subjects, reviewIntervals } = req.body;

       if (startDate !== undefined && startDate !== null) {
        const parsedStart = startOfDay(parseISO(startDate));
        if (!isValid(parsedStart)) {
          return res.status(400).json({ message: 'Invalid start date format. Use YYYY-MM-DD.' });
        }
      }
      
      if (endDate !== undefined && endDate !== null) {
        const parsedEnd = startOfDay(parseISO(endDate));
        if (!isValid(parsedEnd)) {
          return res.status(400).json({ message: 'Invalid end date format. Use YYYY-MM-DD.' });
        }
      }

      // If both dates are provided, ensure end date is after start date
      if (startDate !== undefined && startDate !== null && endDate !== undefined && endDate !== null) {
        const parsedStart = startOfDay(parseISO(startDate));
        const parsedEnd = startOfDay(parseISO(endDate));
        if (isBefore(parsedEnd, parsedStart)) {
          return res.status(400).json({ message: 'End date must be after start date.' });
        }
      }

      await setup.update({
        ...(startDate !== undefined && { startDate }),
        ...(endDate !== undefined && { endDate }),
        ...(examDate !== undefined && { examDate }),
        ...(subjects !== undefined && { subjects }),
        ...(reviewIntervals !== undefined && { reviewIntervals })
      });
    }
    res.json(setup);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
