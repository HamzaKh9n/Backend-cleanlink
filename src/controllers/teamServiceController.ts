import type { Request, Response } from 'express';
import { teamServiceClient } from '../services/teamServiceClient';
import db from '../config/sqlite';

// This controller is a thin Node -> Django proxy layer.
// Frontend MUST call Node only; Node calls Django team-service.

export const listTeams = async (_req: Request, res: Response) => {
  try {
    const r = await teamServiceClient.get('/teams/');
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to list teams',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const createTeam = async (req: Request, res: Response) => {
  try {
    const { name, leader } = req.body || {};
    const r = await teamServiceClient.post('/createTeam/', { name, leader });
    return res.status(r.status || 201).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to create team',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const deleteTeam = async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const r = await teamServiceClient.post('/deleteTeam/', { team_id: teamId });
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to delete team',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const addMembers = async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { usernames, username } = req.body || {};

    // Django expects "username" as a list (per your api/views.py).
    const list =
      Array.isArray(usernames) ? usernames : Array.isArray(username) ? username : [];

    const r = await teamServiceClient.post('/addMember/', {
      team_id: teamId,
      username: list,
    });
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to add members',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const deleteMember = async (req: Request, res: Response) => {
  try {
    const { username } = req.params;
    const r = await teamServiceClient.post('/deleteMember/', { username });
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to delete member',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const triggerReport = async (req: Request, res: Response) => {
  try {
    const { reporter, latitude, longitude } = req.body || {};
    const r = await teamServiceClient.post('/triggerReport/', {
      reporter,
      latitude,
      longitude,
    });
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to trigger report',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const getMyTeam = async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
    }

    const stmt = db.prepare('SELECT username FROM users WHERE id = ?');
    const user: any = stmt.get(req.userId);

    if (!user || !user.username) {
      return res.status(200).json({ hasTeam: false });
    }

    const r = await teamServiceClient.get(
      `/teamSummary/${encodeURIComponent(user.username)}/`
    );

    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to load team summary',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

export const getTeamAreas = async (_req: Request, res: Response) => {
  try {
    const r = await teamServiceClient.get('/teamAreas/');
    return res.status(200).json(r.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    return res.status(status).json({
      error: {
        code: 'TEAM_SERVICE_ERROR',
        message: 'Failed to load team areas',
        details: error?.response?.data || error?.message || String(error),
      },
    });
  }
};

