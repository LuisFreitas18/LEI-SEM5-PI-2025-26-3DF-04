export interface ShippingAgentRepresentative {
  id: string;
  name: string;
  citizenId: string;
  nationality: string;
  email: string;
  phoneNumber: string;
  active: boolean;
}

export interface CreateShippingAgentRepresentativeDto {
  name: string;
  citizenId: string;
  nationality: string;
  email: string;
  phoneNumber: string;
}

export interface UpdateShippingAgentRepresentativeDto extends CreateShippingAgentRepresentativeDto {
  id: string;
  active?: boolean;
}

export interface ShippingAgentOrganization {
  id: string;
  legalName: string;
  alternativeName?: string;
  address: string;
  taxNumber: string;
  representatives: ShippingAgentRepresentative[];
}

export interface CreateShippingAgentOrganizationDto {
  legalName: string;
  alternativeName?: string;
  address: string;
  taxNumber: string;
  representatives: CreateShippingAgentRepresentativeDto[];
}

export interface ShippingAgentOrganizationFilters {
  legalName?: string;
  alternativeName?: string;
  taxNumber?: string;
}
