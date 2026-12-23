
const express = require('express');

const router = express.Router();

const JENKINS_URL = (process.env.JENKINS_URL || '').replace(/\/+$/, '');
const JENKINS_USER = process.env.JENKINS_USER || '';
const JENKINS_API_TOKEN = process.env.JENKINS_API_TOKEN || '';
const JENKINS_JOB = process.env.JENKINS_JOB || 'CloudForge-CI';

router.get('/status', async (_req, res) => {
  if (!JENKINS_URL || !JENKINS_USER || !JENKINS_API_TOKEN) {
    return res.status(503).json({
      status: 'unavailable',
      message: 'Jenkins integration is not configured',
    });
  }

  const credentials = Buffer.from(
    `${JENKINS_USER}:${JENKINS_API_TOKEN}`
  ).toString('base64');

  const jobUrl = `${JENKINS_URL}/job/${encodeURIComponent(JENKINS_JOB)}/api/json?tree=name,lastBuild[number,result,timestamp,duration,url,building]`;

  try {
    const response = await fetch(jobUrl, {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.status(502).json({
        status: 'unavailable',
        message: 'Unable to retrieve Jenkins build information',
      });
    }

    const job = await response.json();
    const build = job.lastBuild;

    if (!build) {
      return res.status(200).json({
        job: job.name || JENKINS_JOB,
        status: 'no_builds',
        buildNumber: null,
        duration: null,
        timestamp: null,
        buildUrl: null,
      });
    }

    return res.status(200).json({
      job: job.name || JENKINS_JOB,
      status: build.building ? 'BUILDING' : (build.result || 'UNKNOWN'),
      buildNumber: build.number,
      duration: build.duration,
      timestamp: build.timestamp
        ? new Date(build.timestamp).toISOString()
        : null,
      buildUrl: build.url || null,
    });
  } catch (_error) {
    return res.status(502).json({
      status: 'unavailable',
      message: 'Jenkins is unreachable or did not respond in time',
    });
  }
});

module.exports = router;
