const axios = require("axios");

// In-memory object to keep track of active setTimeout timers for tasks
const activeTimers = {};

const scheduleReminder = (task) => {
  // Clear any existing reminder for this task before setting a new one
  cancelReminder(task._id.toString());

  if (!task.dueDate) return;

  const dueDateMs = new Date(task.dueDate).getTime();
  const ONE_HOUR = 60 * 60 * 1000;
  const timeToTrigger = dueDateMs - ONE_HOUR - Date.now();

  // Only schedule if due date is still more than an hour away
  if (timeToTrigger > 0) {
    const timerId = setTimeout(async () => {
      console.log(`Reminder: Task '${task.title}' is due soon`);
      try {
        // Dummy webhook call for reminder
        await axios.post(process.env.WEBHOOK_URL || "https://webhook.site/dummy", {
          message: `Reminder: Task ${task.title} is due in 1 hour`,
          taskId: task._id,
        });
        console.log("Reminder webhook payload sent.");
      } catch (err) {
        console.error("Reminder webhook failed:", err.message);
      }
      
      // Cleanup the reference after execution
      delete activeTimers[task._id.toString()];
    }, timeToTrigger);

    activeTimers[task._id.toString()] = timerId;
    console.log(`Scheduled reminder for task ${task.title} in ${Math.round(timeToTrigger / 1000)}s`);
  }
};

const cancelReminder = (taskId) => {
  if (activeTimers[taskId]) {
    clearTimeout(activeTimers[taskId]);
    delete activeTimers[taskId];
    console.log(`Cancelled reminder for task ${taskId}`);
  }
};

module.exports = { scheduleReminder, cancelReminder };
