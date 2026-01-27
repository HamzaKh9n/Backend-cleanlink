import axios from 'axios';

const TEAM_SERVICE_BASE_URL =
  process.env.TEAM_SERVICE_BASE_URL?.trim() || 'http://localhost:8000/api';

// Dedicated axios client for the Django team-service.
export const teamServiceClient = axios.create({
  baseURL: TEAM_SERVICE_BASE_URL.replace(/\/+$/, ''),
  timeout: 15_000,
});

