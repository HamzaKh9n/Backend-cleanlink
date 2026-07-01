import { getRedisClient, isRedisEnabled } from '../config/redis';

export const enqueueAIAnalysis = async (reportId: string) => {
  if (!isRedisEnabled()) {
    return;
  }

  const redis = getRedisClient();
  if (!redis) {
    return;
  }

  try {
    await redis.lpush('ai_processing_queue', reportId);
  } catch (error) {
    console.error('❌ Failed to queue AI analysis:', error);
  }
};

export const processAIQueue = async () => {
  if (!isRedisEnabled()) {
    return;
  }

  const redis = getRedisClient();
  if (!redis) {
    return;
  }

  try {
    const reportId = await redis.rpop('ai_processing_queue');
    if (reportId) {
      const { processReportWithAI } = await import('../workers/aiWorker');
      await processReportWithAI(reportId);
    }
  } catch (error) {
    console.error('❌ AI queue processing error:', error);
  }
};

// Start queue processor only when Redis is enabled.
if (isRedisEnabled()) {
  setInterval(processAIQueue, 10000);
}