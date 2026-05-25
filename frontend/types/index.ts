export type TourType = 'FIT' | 'GIT' | 'MICE';

export interface ServiceItemForm {
  serviceType: string;
  serviceName: string;
  provider: string;
  quantity: number;
  unitPrice: number;
  note: string;
}

export interface CreateTourRequestPayload {
  tourName: string;
  departureDate: string;
  personInCharge: string;
  tourType: TourType;
  guestCount: number;
  services: ServiceItemForm[];
}

export interface ServiceItemResponse {
  serviceType: string;
  serviceName: string;
  provider: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  note?: string;
}

export interface TourRequestDetail {
  id: string;
  tourName: string;
  departureDate: string;
  personInCharge?: string;
  tourType: string;
  guestCount: number;
  services: ServiceItemResponse[];
  totalCost: number;
  status: string;
  miceWarning: boolean;
  createdAt: string;
}

export interface TourRequestListItem {
  id: string;
  tourName: string;
  departureDate: string;
  personInCharge?: string;
  tourType: string;
  guestCount: number;
  totalCost: number;
  status: string;
  miceWarning: boolean;
  serviceCount: number;
  createdAt: string;
}
