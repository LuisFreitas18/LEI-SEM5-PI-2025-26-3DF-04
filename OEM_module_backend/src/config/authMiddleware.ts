import { FastifyReply, FastifyRequest } from "fastify";
import { UserRole } from "../Interfaces/User";

// Add type declaration for the user property
declare module "fastify" {
  interface FastifyRequest {
    user?: {
      role: UserRole;
      [key: string]: any;
    };
  }
}

export const authorize = (allowedRoles: string[]) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    // If toggle is set to disable authorization, skip checks
    if (process.env.DISABLE_AUTHORIZATION_JWT === 'true') {
      // Optional: inject a "mock" user to avoid breaking the Service
      request.user = { id: 'dev-id', role: UserRole.Administrator, name: 'Dev User' };
      return; 
    }

    // Normal JWT and Roles logic here...
    const user = request.user;
    if (!user || !allowedRoles.includes(user.role)) {
      return reply.status(403).send({ message: "Access denied: your role does not permit this action." });
    }
  };
};