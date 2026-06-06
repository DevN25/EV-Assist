const MultiDayJourneyService = {
  /**
   * Parses the naturally generated Multi-Hop Journey Plan and structures it into
   * daily segments based on the day_index natively assigned by TripOrchestrator.
   */
  segmentJourney: (totalDurationMinutes, journeyPlan) => {
    let maxDay = 1;
    for (const node of journeyPlan) {
      if (node.day_index && node.day_index > maxDay) {
        maxDay = node.day_index;
      }
    }

    if (maxDay === 1) {
      return {
        is_multi_day: false,
        days: {
          day_1: journeyPlan
        }
      };
    }

    const days = {};
    for (let i = 1; i <= maxDay; i++) {
      days[`day_${i}`] = [];
    }

    let currentAssignDay = 1;
    for (const node of journeyPlan) {
      if (node.day_index && node.day_index > currentAssignDay) {
        // If we hit a hotel node that triggers next day, we append it to the current day
        // because the hotel is where the night is spent.
        days[`day_${currentAssignDay}`].push(node);
        currentAssignDay = node.day_index;
      } else {
        days[`day_${currentAssignDay}`].push(node);
      }
    }

    return {
      is_multi_day: true,
      days: days
    };
  }
};

module.exports = MultiDayJourneyService;
