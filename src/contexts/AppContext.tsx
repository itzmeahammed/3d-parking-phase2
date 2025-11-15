import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ParkingSlot, User, Booking, Vehicle, ParkingLot, SupportTicket } from '../types';
import toast from 'react-hot-toast';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  parkingLot: ParkingLot;
  parkingSlots: ParkingSlot[];
  setParkingSlots: (slots: ParkingSlot[]) => void;
  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
  currentBooking: Booking | null;
  setCurrentBooking: (booking: Booking | null) => void;
  selectedSlot: ParkingSlot | null;
  setSelectedSlot: (slot: ParkingSlot | null) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, phone: string) => Promise<boolean>;
  logout: () => void;
  updateSlotStatus: (slotId: string, status: ParkingSlot['status']) => void;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  removeVehicle: (vehicleId: string) => void;
  createBooking: (slotId: string, vehicleId: string, duration: number) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<boolean>;
  extendBooking: (bookingId: string, additionalHours: number) => Promise<boolean>;
  supportTickets: SupportTicket[];
  createSupportTicket: (subject: string, message: string, priority: SupportTicket['priority']) => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Enhanced mock data
const mockParkingLot: ParkingLot = {
  id: '1',
  name: 'SmartPark Central Hub',
  address: '123 Innovation Drive, Tech District, CA 94105',
  totalSlots: 150,
  availableSlots: 89,
  levels: 3,
  entryPoints: [
    { x: -15, y: 0, z: 15 },
    { x: 15, y: 0, z: 15 }
  ],
  exitPoints: [
    { x: -15, y: 0, z: -15 },
    { x: 15, y: 0, z: -15 }
  ],
  amenities: ['EV Charging', 'Security Cameras', 'Mobile App', 'Covered Parking', '24/7 Access'],
  operatingHours: { open: '00:00', close: '23:59' }
};

const generateParkingSlots = (): ParkingSlot[] => {
  const slots: ParkingSlot[] = [];
  let slotId = 1;

  for (let level = 0; level < 3; level++) {
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 5; col++) {
        const types: ParkingSlot['type'][] = ['regular', 'compact', 'large', 'disabled', 'electric'];
        const statuses: ParkingSlot['status'][] = ['available', 'occupied', 'available', 'available'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const features = [];
        if (type === 'electric') features.push('EV Charging', 'Fast Charging');
        if (type === 'disabled') features.push('Wheelchair Accessible', 'Wide Space');
        if (type === 'large') features.push('Extra Space', 'SUV Friendly');
        if (level === 0) features.push('Ground Level');
        if (Math.random() > 0.7) features.push('Covered');
        
        slots.push({
          id: `slot-${slotId}`,
          number: slotId,
          type,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          position: {
            x: (col - 2) * 3,
            y: level * 4,
            z: (row - 4.5) * 3
          },
          price: type === 'electric' ? 12 : type === 'large' ? 8 : 5 + Math.floor(Math.random() * 5),
          level: level + 1,
          zone: `Zone ${String.fromCharCode(65 + Math.floor(row / 2))}`,
          features
        });
        slotId++;
      }
    }
  }

  return slots;
};

const mockUser: User = {
  id: '1',
  name: 'ahammed  ',
  email: 'ahammed@example.com',
  phone: '+1 234 567 8900',
  role: 'user',
  avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
  vehicles: [
    {
      id: 'v1',
      type: 'car',
      model: 'Tesla Model 3',
      licensePlate: 'ABC-123',
      color: '#FFFFFF',
      size: { width: 1.8, height: 1.4, length: 4.7 }
    },
    {
      id: 'v2',
      type: 'bike',
      model: 'Honda CBR 600RR',
      licensePlate: 'BK-456',
      color: '#FF0000',
      size: { width: 0.8, height: 1.2, length: 2.1 }
    }
  ],
  bookings: [],
  preferences: {
    preferredSlotType: 'regular',
    notifications: true,
    autoExtend: false
  }
};

const generateMockBookings = (userId: string): Booking[] => [
  {
    id: 'b1',
    userId,
    slotId: 'slot-15',
    vehicleId: 'v1',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    endTime: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour from now
    status: 'active',
    totalAmount: 15,
    paymentStatus: 'paid',
    duration: 3,
    qrCode: 'QR123456'
  },
  {
    id: 'b2',
    userId,
    slotId: 'slot-42',
    vehicleId: 'v2',
    startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
    endTime: new Date(Date.now() - 22 * 60 * 60 * 1000), // Yesterday + 2 hours
    status: 'completed',
    totalAmount: 10,
    paymentStatus: 'paid',
    duration: 2
  },
  {
    id: 'b3',
    userId,
    slotId: 'slot-78',
    vehicleId: 'v1',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    status: 'upcoming',
    totalAmount: 20,
    paymentStatus: 'paid',
    duration: 4
  }
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [parkingSlots, setParkingSlots] = useState<ParkingSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [currentBooking, setCurrentBooking] = useState<Booking | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    // Initialize parking slots
    setParkingSlots(generateParkingSlots());

    // Check for system dark mode preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(prefersDark);

    // Check for existing session
    const savedUser = localStorage.getItem('smartpark_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setBookings(generateMockBookings(userData.id));
    }
  }, []);

  useEffect(() => {
    // Apply dark mode class to document
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication
    if (email === 'ahammed@example.com' && password === 'password') {
      const userData = { ...mockUser, bookings: generateMockBookings(mockUser.id) };
      setUser(userData);
      setBookings(userData.bookings);
      localStorage.setItem('smartpark_user', JSON.stringify(userData));
      toast.success('Welcome back! Successfully logged in.');
      return true;
    }
    toast.error('Invalid credentials. Please try again.');
    return false;
  };

  const signup = async (name: string, email: string, password: string, phone: string): Promise<boolean> => {
    // Mock signup
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      phone,
      role: 'user',
      vehicles: [],
      bookings: [],
      preferences: {
        preferredSlotType: 'regular',
        notifications: true,
        autoExtend: false
      }
    };
    
    setUser(newUser);
    localStorage.setItem('smartpark_user', JSON.stringify(newUser));
    toast.success('Account created successfully! Welcome to SmartPark AI.');
    return true;
  };

  const logout = () => {
    setUser(null);
    setBookings([]);
    setCurrentBooking(null);
    setSelectedSlot(null);
    localStorage.removeItem('smartpark_user');
    toast.success('Successfully logged out.');
  };

  const updateSlotStatus = (slotId: string, status: ParkingSlot['status']) => {
    setParkingSlots(prev => prev.map(slot => 
      slot.id === slotId ? { ...slot, status } : slot
    ));
  };

  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    if (!user) return;
    
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `v-${Date.now()}`,
      size: getVehicleSize(vehicleData.type)
    };
    
    const updatedUser = {
      ...user,
      vehicles: [...user.vehicles, newVehicle]
    };
    
    setUser(updatedUser);
    localStorage.setItem('smartpark_user', JSON.stringify(updatedUser));
    toast.success('Vehicle added successfully!');
  };

  const removeVehicle = (vehicleId: string) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      vehicles: user.vehicles.filter(v => v.id !== vehicleId)
    };
    
    setUser(updatedUser);
    localStorage.setItem('smartpark_user', JSON.stringify(updatedUser));
    toast.success('Vehicle removed successfully!');
  };

  const createBooking = async (slotId: string, vehicleId: string, duration: number): Promise<Booking> => {
    const slot = parkingSlots.find(s => s.id === slotId);
    if (!slot || !user) throw new Error('Invalid slot or user');

    const booking: Booking = {
      id: `booking-${Date.now()}`,
      userId: user.id,
      slotId,
      vehicleId,
      startTime: new Date(),
      endTime: new Date(Date.now() + duration * 60 * 60 * 1000),
      status: 'active',
      totalAmount: slot.price * duration,
      paymentStatus: 'paid',
      duration,
      qrCode: `QR-${Date.now()}`
    };

    setBookings(prev => [...prev, booking]);
    setCurrentBooking(booking);
    updateSlotStatus(slotId, 'reserved');
    
    toast.success('Parking slot booked successfully!');
    return booking;
  };

  const cancelBooking = async (bookingId: string): Promise<boolean> => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, status: 'cancelled', paymentStatus: 'refunded' } : b
    ));
    
    updateSlotStatus(booking.slotId, 'available');
    
    if (currentBooking?.id === bookingId) {
      setCurrentBooking(null);
    }
    
    toast.success('Booking cancelled and refund processed.');
    return true;
  };

  const extendBooking = async (bookingId: string, additionalHours: number): Promise<boolean> => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    const slot = parkingSlots.find(s => s.id === booking.slotId);
    if (!slot) return false;

    const additionalAmount = slot.price * additionalHours;
    
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? {
        ...b,
        endTime: new Date((b.endTime?.getTime() || Date.now()) + additionalHours * 60 * 60 * 1000),
        totalAmount: b.totalAmount + additionalAmount,
        duration: (b.duration || 0) + additionalHours
      } : b
    ));
    
    toast.success(`Booking extended by ${additionalHours} hours.`);
    return true;
  };

  const createSupportTicket = async (subject: string, message: string, priority: SupportTicket['priority']): Promise<boolean> => {
    if (!user) return false;

    const ticket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      userId: user.id,
      subject,
      message,
      status: 'open',
      priority,
      createdAt: new Date(),
      updatedAt: new Date(),
      responses: []
    };

    setSupportTickets(prev => [...prev, ticket]);
    toast.success('Support ticket created successfully!');
    return true;
  };

  const getVehicleSize = (type: Vehicle['type']) => {
    switch (type) {
      case 'car': return { width: 1.8, height: 1.4, length: 4.7 };
      case 'suv': return { width: 2.0, height: 1.8, length: 5.2 };
      case 'van': return { width: 2.2, height: 2.4, length: 6.0 };
      case 'bike': return { width: 0.8, height: 1.2, length: 2.1 };
      default: return { width: 1.8, height: 1.4, length: 4.7 };
    }
  };

  const value: AppContextType = {
    user,
    setUser,
    parkingLot: mockParkingLot,
    parkingSlots,
    setParkingSlots,
    bookings,
    setBookings,
    currentBooking,
    setCurrentBooking,
    selectedSlot,
    setSelectedSlot,
    isDarkMode,
    setIsDarkMode,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    updateSlotStatus,
    addVehicle,
    removeVehicle,
    createBooking,
    cancelBooking,
    extendBooking,
    supportTickets,
    createSupportTicket
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};