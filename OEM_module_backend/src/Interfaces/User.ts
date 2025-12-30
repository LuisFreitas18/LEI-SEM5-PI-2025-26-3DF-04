export enum UserRole {
  Administrator = 'Administrator',
  LogisticsOperator = 'LogisticsOperator',
  PortAuthorityOfficer = 'PortAuthorityOfficer',
  PortOperationsSupervisor = 'PortOperationsSupervisor',
  ShippingAgentRepresentative = 'ShippingAgentRepresentative'
}

export interface IUser {
    id: string;
    username: string;
    role: UserRole;
}