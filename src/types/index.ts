export interface ParkingSlot {
  id: string;
  number: number;
  type: 'regular' | 'compact' | 'large' | 'disabled' | 'electric';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  position: { x: number; y: number; z: number };
  price: number;
  level: number;
  zone: string;
  features?: string[];
}

export interface Vehicle {
  id: string;
  type: 'car' | 'suv' | 'bike' | 'van';
  model: string;
  licensePlate: string;
  color: string;
  size: { width: number; height: number; length: number };
}

export interface Booking {
  id: string;
  userId: string;
  slotId: string;
  vehicleId: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'completed' | 'cancelled' | 'upcoming';
  totalAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  duration?: number; // in hours
  qrCode?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicles: Vehicle[];
  bookings: Booking[];
  role: 'user' | 'admin';
  avatar?: string;
  preferences: {
    preferredSlotType: ParkingSlot['type'];
    notifications: boolean;
    autoExtend: boolean;
  };
}

export interface AIRecommendation {
  slotId: string;
  score: number;
  reasons: string[];
  distanceToEntry: number;
  distanceToExit: number;
  walkingTime: number;
  priceScore: number;
  availabilityScore: number;
}

export interface ParkingLot {
  id: string;
  name: string;
  address: string;
  totalSlots: number;
  availableSlots: number;
  levels: number;
  entryPoints: { x: number; y: number; z: number }[];
  exitPoints: { x: number; y: number; z: number }[];
  amenities: string[];
  operatingHours: { open: string; close: string };
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  message: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  updatedAt: Date;
  responses: SupportResponse[];
}

export interface SupportResponse {
  id: string;
  message: string;
  isAdmin: boolean;
  createdAt: Date;
}

export type ActiveView = 'dashboard' | 'bookings' | 'analytics' | 'support';