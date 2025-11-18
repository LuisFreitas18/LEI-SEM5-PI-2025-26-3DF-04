import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Mock API Handlers
 */
export const handlers = [
  // Qualifications
  http.get(`${API_BASE_URL}/qualifications`, () => {
    return HttpResponse.json([
      { code: 'CRANE-OP', name: 'Crane Operator License' },
      { code: 'FORKLIFT', name: 'Forklift Operator' },
    ]);
  }),

  http.post(`${API_BASE_URL}/qualifications`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(body, { status: 201 });
  }),

  http.put(`${API_BASE_URL}/qualifications/:code`, async ({ params, request }) => {
    const body = await request.json();
    return HttpResponse.json({ ...(body as object), code: params.code });
  }),

  http.delete(`${API_BASE_URL}/qualifications/:code`, () => {
    return HttpResponse.json({ message: 'Deleted successfully' });
  }),

  // Vessels
  http.get(`${API_BASE_URL}/vessels`, () => {
    return HttpResponse.json([
      {
        imo: '1234567',
        name: 'Test Vessel',
        callSign: 'ABC123',
        vesselTypeCode: 'CONTAINER',
      },
    ]);
  }),

  http.post(`${API_BASE_URL}/vessels`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(body, { status: 201 });
  }),

  // Vessel Types
  http.get(`${API_BASE_URL}/vesselTypes`, () => {
    return HttpResponse.json([
      { code: 'CONTAINER', name: 'Container Ship' },
      { code: 'TANKER', name: 'Tanker' },
    ]);
  }),

  // Docks
  http.get(`${API_BASE_URL}/docks`, () => {
    return HttpResponse.json([
      {
        code: 'DOCK-A',
        name: 'Dock A',
        maxLength: 300,
        maxWidth: 50,
        maxDraught: 15,
      },
    ]);
  }),

  // Storage Areas
  http.get(`${API_BASE_URL}/storageAreas`, () => {
    return HttpResponse.json([
      {
        code: 'AREA-1',
        name: 'Storage Area 1',
        capacity: 1000,
      },
    ]);
  }),

  // Staff Members
  http.get(`${API_BASE_URL}/staffMembers`, () => {
    return HttpResponse.json([
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        qualifications: ['CRANE-OP'],
      },
    ]);
  }),

  // Resources
  http.get(`${API_BASE_URL}/resources`, () => {
    return HttpResponse.json([
      {
        code: 'RES-001',
        name: 'Crane 1',
        type: 'CRANE',
      },
    ]);
  }),

  // Vessel Visits
  http.get(`${API_BASE_URL}/vesselVisits`, () => {
    return HttpResponse.json([
      {
        id: '1',
        vesselImo: '1234567',
        arrivalDate: '2025-11-20T10:00:00Z',
        departureDate: '2025-11-21T14:00:00Z',
        status: 'Scheduled',
      },
    ]);
  }),
];

/**
 * Setup MSW Server for Node (tests)
 */
export const server = setupServer(...handlers);

/**
 * Mock API Responses for specific scenarios
 */
export const mockApiError = (endpoint: string, status = 500) => {
  server.use(
    http.get(`${API_BASE_URL}${endpoint}`, () => {
      return HttpResponse.json(
        { message: 'Internal Server Error' },
        { status }
      );
    })
  );
};

export const mockApiSuccess = (endpoint: string, data: any) => {
  server.use(
    http.get(`${API_BASE_URL}${endpoint}`, () => {
      return HttpResponse.json(data);
    })
  );
};
