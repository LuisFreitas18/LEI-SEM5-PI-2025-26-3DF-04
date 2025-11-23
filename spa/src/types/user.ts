export interface InternalUser {
  id: string;
  userId: string;
  email: string;
  name: string;
  roles: string[];
  status: string;
  activationLink?: string;
}

export interface AssignUserPayload {
  userId: string;
  email: string;
  name: string;
  roles: string[];
  resendActivationLink?: boolean;
}
