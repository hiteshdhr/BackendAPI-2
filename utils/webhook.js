const axios = require("axios");

const sendWebhookCompletion = async (task) => {
  const payload = {
    taskId: task._id,
    title: task.title,
    userId: task.userId,
    completedAt: new Date().toISOString(),
  };

  const webhookUrl = process.env.WEBHOOK_URL;
  if (!webhookUrl) {
    console.log("No WEBHOOK_URL defined, skipping external POST");
    return;
  }

  // Retry logic with exponential backoff
  let attempt = 0;
  const maxRetries = 3;
  let delay = 1000; // 1 second initially

  while (attempt < maxRetries) {
    try {
      await axios.post(webhookUrl, payload);
      console.log(`Webhook sent successfully for completed task: ${task.title}`);
      return; // Stop trying if successful
    } catch (err) {
      attempt++;
      console.error(`Webhook attempt ${attempt} failed:`, err.message);
      if (attempt < maxRetries) {
        // Wait before retrying (exponential backoff)
        console.log(`Retrying webhook in ${delay / 1000} seconds...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; 
      }
    }
  }

  console.error("All webhook retries failed for task:", task.title);
};

module.exports = { sendWebhookCompletion };
