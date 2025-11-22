/**
 * Scheduling API Service
 * US 3.4.1 - REST API Integration
 */

import httpClient from '../http/httpClient';
import {
  VesselSchedulingDto,
  OptimalSchedulingRequest,
  HeuristicSchedulingRequest,
  SchedulingResult,
  HeuristicsComparisonResult,
  HeuristicName,
  MultiCraneResult
} from '@/types/scheduling.types';

const BASE_URL = '/api/scheduling';

export const schedulingService = {
  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<{ status: string; message: string; timestamp: string }> {
    return httpClient.get(`${BASE_URL}/health`);
  },

  /**
   * Get sample vessel data (hardcoded test data)
   */
  async getSampleData(): Promise<{ description: string; vessels: VesselSchedulingDto[] }> {
    return httpClient.get(`${BASE_URL}/sample-data`);
  },

  /**
   * Get pending vessel visits from database
   */
  async getPendingVessels(): Promise<{ description: string; vessels: VesselSchedulingDto[] }> {
    return httpClient.get(`${BASE_URL}/pending-vessels`);
  },

  /**
   * Run optimal scheduling algorithm (US 3.4.2)
   * @param vessels - List of vessels to schedule
   * @returns Optimal schedule with minimum delay
   */
  async runOptimalScheduling(vessels: VesselSchedulingDto[]): Promise<SchedulingResult> {
    const request: OptimalSchedulingRequest = { vessels };
    return httpClient.post(`${BASE_URL}/optimal`, request);
  },

  /**
   * Run heuristic scheduling algorithm (US 3.4.4)
   * @param vessels - List of vessels to schedule
   * @param heuristic - Heuristic name (eat, edt, spt, mst, spt_improved, custom)
   * @returns Schedule using the specified heuristic
   */
  async runHeuristicScheduling(
    vessels: VesselSchedulingDto[],
    heuristic: HeuristicName
  ): Promise<SchedulingResult> {
    const request: HeuristicSchedulingRequest = { vessels, heuristic };
    return httpClient.post(`${BASE_URL}/heuristic/${heuristic}`, request);
  },

  /**
   * Compare all 6 heuristics
   * @param vessels - List of vessels to schedule
   * @returns Comparison results for all heuristics
   */
  async compareAllHeuristics(vessels: VesselSchedulingDto[]): Promise<HeuristicsComparisonResult> {
    const request: OptimalSchedulingRequest = { vessels };
    return httpClient.post(`${BASE_URL}/compare`, request);
  },

  /**
   * Run multi-crane scheduling (US 3.4.5)
   * Tries single-crane first, then multi-crane if delays exist
   * @param vessels - List of vessels to schedule
   * @returns Multi-crane result with comparison
   */
  async runMultiCraneScheduling(vessels: VesselSchedulingDto[]): Promise<MultiCraneResult> {
    const request: OptimalSchedulingRequest = { vessels };
    return httpClient.post(`${BASE_URL}/multi-crane`, request);
  }
};

export default schedulingService;
