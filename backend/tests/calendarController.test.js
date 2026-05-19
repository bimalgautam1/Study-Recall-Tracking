const calendarController = require('../controllers/calendarController');
const { Topic, Setup } = require('../models');
const { parseISO, isValid, startOfDay, differenceInCalendarDays, isBefore } = require('date-fns');

// Mock the models
jest.mock('../models', () => ({
  Topic: {
    findAll: jest.fn()
  },
  Setup: {
    findOne: jest.fn()
  }
}));

describe('Calendar Controller - getSixtyDayView', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = { query: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    Topic.findAll.mockClear();
    Setup.findOne.mockClear();
  });

  describe('Input Validation', () => {
    const PAST_DATE = '2000-01-01';
    const FUTURE_DATE = '2099-12-31';
    const VALID_START = '2030-01-01';
    const VALID_END = '2030-01-05';

    test('should return 400 if startDate and endDate are invalid format', async () => {
      mockReq.query = { startDate: 'invalid', endDate: 'also-invalid' };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid date format. Use YYYY-MM-DD format.' });
    });

    test('should return 400 if endDate is before startDate', async () => {
      mockReq.query = { startDate: FUTURE_DATE, endDate: VALID_START };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'End date must be after start date.' });
    });

    test('should accept past startDate without error when only startDate provided', async () => {
      Topic.findAll.mockResolvedValue([]);
      mockReq.query = { startDate: PAST_DATE };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(mockRes.status).not.toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(expect.any(Array));
    });

    test('should accept past dates in range without error', async () => {
      Topic.findAll.mockResolvedValue([]);
      const pastStart = '2000-01-01';
      const pastEnd = '2000-01-05';
      mockReq.query = { startDate: pastStart, endDate: pastEnd };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(mockRes.status).not.toHaveBeenCalledWith(400);
      const data = mockRes.json.mock.calls[0][0];
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(5);
    });

    test('should return 400 if only startDate is provided with invalid format', async () => {
      mockReq.query = { startDate: 'not-a-date' };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid date format. Use YYYY-MM-DD format.' });
    });
  });

  describe('Valid Requests', () => {
    const VALID_START = '2030-01-01';
    const VALID_END = '2030-01-05';
    const EXPECTED_DAYS = 5; // inclusive count

    beforeEach(() => {
      Setup.findOne.mockResolvedValue({ startDate: VALID_START, endDate: VALID_END });
      Topic.findAll.mockResolvedValue([]);
    });

    test('should return calendar array for valid custom date range', async () => {
      mockReq.query = { startDate: VALID_START, endDate: VALID_END };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(EXPECTED_DAYS);
      expect(data[0].date).toBe(VALID_START);
      expect(data[EXPECTED_DAYS - 1].date).toBe(VALID_END);
    });

    test('should return calendar for a single-day range', async () => {
      mockReq.query = { startDate: VALID_START, endDate: VALID_START };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(data.length).toBe(1);
      expect(data[0].date).toBe(VALID_START);
    });

    test('should use setup defaults when no custom dates', async () => {
      mockReq.query = {};
      await calendarController.getSixtyDayView(mockReq, mockRes);
      expect(Setup.findOne).toHaveBeenCalled();
      expect(Topic.findAll).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith(expect.any(Array));
    });

    test('should use custom startDate with days parameter', async () => {
      mockReq.query = { startDate: VALID_START, days: '7' };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(data.length).toBe(7);
      expect(data[0].date).toBe(VALID_START);
    });

    test('should default days to 60 when not provided with startDate only', async () => {
      mockReq.query = { startDate: VALID_START };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(data.length).toBe(60);
    });
  });

  describe('Edge Cases', () => {
    const VALID_START = '2030-01-01';
    const VALID_END = '2030-01-05';

    beforeEach(() => {
      Setup.findOne.mockResolvedValue({ startDate: VALID_START, endDate: VALID_END });
      Topic.findAll.mockResolvedValue([]);
    });

    test('should handle empty topics array without errors', async () => {
      mockReq.query = { startDate: VALID_START, endDate: VALID_END };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      data.forEach(day => {
        expect(day.learnedTopics).toEqual([]);
        expect(day.reviewsDue).toEqual([]);
        expect(day.reviewsCompleted).toEqual([]);
      });
    });

    test('should clamp numDays to at least 1 even if endDate equals startDate', async () => {
      mockReq.query = { startDate: VALID_START, endDate: VALID_START };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(data.length).toBe(1);
    });

    test('should correctly compute lengths for longer ranges', async () => {
      // Jan 1 to Mar 1 inclusive = 60 days in 2030 (non-leap year)
      const start = '2030-01-01';
      const end = '2030-03-01';
      mockReq.query = { startDate: start, endDate: end };
      await calendarController.getSixtyDayView(mockReq, mockRes);
      const data = mockRes.json.mock.calls[0][0];
      expect(data.length).toBe(60);
    });
  });
});
