import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../../contexts/AppContext';
import { Booking, ParkingSlot } from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  Car,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Search,
  QrCode,
  Timer,
  MoreVertical,
  Trash2,
  Zap
} from 'lucide-react';

const getStatusIcon = (status: Booking['status']) => {
  switch (status) {
    case 'active': return CheckCircle;
    case 'completed': return CheckCircle;
    case 'upcoming': return Clock;
    case 'cancelled': return XCircle;
    default: return AlertCircle;
  }
};

const getStatusColor = (status: Booking['status']) => {
  switch (status) {
    case 'active': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
    case 'completed': return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
    case 'upcoming': return 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30';
    case 'cancelled': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
    default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/30';
  }
};

const BookingStatus3D: React.FC<{ status: Booking['status'] }> = ({ status }) => {
  const meshRef = React.useRef<THREE.Group>(null);
  
  React.useEffect(() => {
    const animate = () => {
      if (meshRef.current) {
        meshRef.current.rotation.y += 0.01;
      }
    };
    
    const interval = setInterval(animate, 16);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'active': return '#10B981';
      case 'completed': return '#3B82F6';
      case 'upcoming': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <group ref={meshRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
        <Box args={[1, 0.2, 0.6]}>
          <meshStandardMaterial 
            color={getStatusColor()} 
            emissive={getStatusColor()}
            emissiveIntensity={0.3}
          />
        </Box>
      </Float>
      <Text
        position={[0, 0.3, 0]}
        fontSize={0.2}
        color="#FFFFFF"
        anchorX="center"
        anchorY="middle"
      >
        {status.toUpperCase()}
      </Text>
    </group>
  );
};

const Bookings: React.FC = () => {
  const { 
    user, 
    bookings, 
    parkingSlots, 
    cancelBooking, 
    extendBooking,
    currentBooking 
  } = useApp();
  
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'upcoming' | 'cancelled'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [extendHours, setExtendHours] = useState(1);

  const filteredBookings = bookings.filter(booking => {
    const matchesFilter = filter === 'all' || booking.status === filter;
    const slot = parkingSlots.find(s => s.id === booking.slotId);
    const matchesSearch = searchTerm === '' || 
      slot?.number.toString().includes(searchTerm) ||
      booking.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const handleExtendBooking = async () => {
    if (selectedBooking) {
      await extendBooking(selectedBooking.id, extendHours);
      setShowExtendModal(false);
      setSelectedBooking(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    await cancelBooking(bookingId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  My Bookings
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Manage your parking reservations and history
                </p>
              </div>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center"
              >
                <Calendar className="w-10 h-10 text-white" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Current Active Booking */}
        <AnimatePresence>
          {currentBooking && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8"
            >
              <ActiveBookingCard booking={currentBooking} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 sm:space-x-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex space-x-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'upcoming', label: 'Upcoming' },
                { key: 'completed', label: 'Completed' },
                { key: 'cancelled', label: 'Cancelled' }
              ].map((filterOption) => (
                <motion.button
                  key={filterOption.key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilter(filterOption.key as any)}
                  className={`px-4 py-2 rounded-xl font-medium transition-all ${
                    filter === filterOption.key
                      ? 'bg-teal-500 text-white shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {filterOption.label}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Bookings List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <AnimatePresence>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking, index) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  slot={parkingSlots.find(s => s.id === booking.slotId)}
                  vehicle={user?.vehicles.find(v => v.id === booking.vehicleId)}
                  index={index}
                  onExtend={() => {
                    setSelectedBooking(booking);
                    setShowExtendModal(true);
                  }}
                  onCancel={() => handleCancelBooking(booking.id)}
                />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Calendar className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No bookings found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {filter === 'all' 
                    ? "You haven't made any bookings yet" 
                    : `No ${filter} bookings found`}
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-medium hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg"
                >
                  Book a Parking Slot
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Extend Booking Modal */}
      <AnimatePresence>
        {showExtendModal && selectedBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowExtendModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Extend Booking
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Additional Hours
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((hours) => (
                      <motion.button
                        key={hours}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setExtendHours(hours)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          extendHours === hours
                            ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400'
                            : 'border-gray-200 dark:border-gray-600'
                        }`}
                      >
                        <Timer className="w-4 h-4 mx-auto mb-1" />
                        <p className="text-sm font-medium">{hours}h</p>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">
                      Additional Cost
                    </span>
                    <span className="font-bold text-teal-600 dark:text-teal-400">
                      ${(parkingSlots.find(s => s.id === selectedBooking.slotId)?.price || 0) * extendHours}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleExtendBooking}
                    className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-3 rounded-xl font-medium hover:from-teal-600 hover:to-teal-700 transition-all"
                  >
                    Extend Booking
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowExtendModal(false)}
                    className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ActiveBookingCard: React.FC<{ booking: Booking }> = ({ booking }) => {
  const { parkingSlots, user } = useApp();
  const slot = parkingSlots.find(s => s.id === booking.slotId);
  const vehicle = user?.vehicles.find(v => v.id === booking.vehicleId);

  if (!slot || !vehicle) return null;

  const timeRemaining = booking.endTime ? 
    Math.max(0, Math.floor((booking.endTime.getTime() - Date.now()) / (1000 * 60))) : 0;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-gradient-to-br from-teal-500 via-teal-600 to-deep-teal text-white rounded-3xl shadow-2xl p-8 relative overflow-hidden"
    >
      {/* Animated Background Pattern */}
      <motion.div
        animate={{ 
          background: [
            'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            'radial-gradient(circle at 80% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)'
          ]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute inset-0"
      />
      
      <div className="relative z-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-sm shadow-xl"
          >
            <Car className="w-10 h-10" />
          </motion.div>
          <div>
            <h2 className="text-3xl font-bold mb-1">Active Parking</h2>
            <p className="text-teal-100 text-lg">Currently parked in slot #{slot.number}</p>
            <div className="flex items-center space-x-2 mt-1">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-2 h-2 bg-green-400 rounded-full"
              />
              <span className="text-teal-200 text-sm">Live Status</span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-4xl font-bold"
          >
            {Math.floor(timeRemaining / 60)}h {timeRemaining % 60}m
          </motion.div>
          <p className="text-teal-100 text-lg">Time remaining</p>
          <div className="w-24 h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
            <motion.div
              animate={{ width: `${(timeRemaining / (booking.duration! * 60)) * 100}%` }}
              className={`h-2 rounded-full ${
                timeRemaining < 30 ? 'bg-red-400' : 
                timeRemaining < 60 ? 'bg-amber-400' : 'bg-green-400'
              }`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/15 rounded-2xl p-5 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <div className="flex items-center space-x-3 mb-2">
            <MapPin className="w-6 h-6" />
            <span className="font-semibold text-lg">Location</span>
          </div>
          <p className="text-teal-100 text-lg font-medium">{slot.zone}, Level {slot.level}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/15 rounded-2xl p-5 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <div className="flex items-center space-x-3 mb-2">
            <Car className="w-6 h-6" />
            <span className="font-semibold text-lg">Vehicle</span>
          </div>
          <p className="text-teal-100 text-lg font-medium">{vehicle.model}</p>
          <p className="text-teal-200">{vehicle.licensePlate}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/15 rounded-2xl p-5 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <div className="flex items-center space-x-3 mb-2">
            <QrCode className="w-6 h-6" />
            <span className="font-semibold text-lg">QR Code</span>
          </div>
          <p className="text-teal-100 font-mono">{booking.qrCode}</p>
        </motion.div>
      </div>

      <div className="mt-6 flex space-x-4">
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(255, 255, 255, 0.3)" }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 bg-white/20 text-white py-4 rounded-2xl font-semibold hover:bg-white/30 transition-all backdrop-blur-sm border border-white/30 shadow-lg flex items-center justify-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Extend Parking</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(239, 68, 68, 0.3)" }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 bg-coral hover:bg-red-600 text-white py-4 rounded-2xl font-semibold transition-all shadow-lg flex items-center justify-center space-x-2"
        >
          <XCircle className="w-5 h-5" />
          <span>End Parking</span>
        </motion.button>
      </div>
      </div>
    </motion.div>
  );
};

const BookingCard: React.FC<{
  booking: Booking;
  slot: ParkingSlot | undefined;
  vehicle: any;
  index: number;
  onExtend: () => void;
  onCancel: () => void;
}> = ({ booking, slot, vehicle, index, onExtend, onCancel }) => {
  const [showActions, setShowActions] = useState(false);
  
  if (!slot || !vehicle) return null;

  const StatusIcon = getStatusIcon(booking.status);
  const statusColor = getStatusColor(booking.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 relative overflow-hidden"
    >
      {/* Animated Background */}
      <motion.div
        animate={{ 
          background: [
            'linear-gradient(45deg, rgba(20, 184, 166, 0.02), rgba(226, 194, 117, 0.02))',
            'linear-gradient(45deg, rgba(226, 194, 117, 0.02), rgba(20, 184, 166, 0.02))'
          ]
        }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute inset-0"
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {/* 3D Vehicle Preview */}
            <div className="w-20 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl overflow-hidden shadow-lg">
              <Canvas camera={{ position: [2, 1, 2], fov: 50 }}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[5, 5, 5]} intensity={0.8} />
                <Box args={[0.8, 0.3, 0.5]}>
                  <meshStandardMaterial color={vehicle.color} metalness={0.8} roughness={0.2} />
                </Box>
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={2} />
              </Canvas>
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Slot #{slot.number}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 font-medium">
                {vehicle.model} • {vehicle.licensePlate}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                  {slot.zone}
                </span>
                {slot.features?.includes('EV Charging') && (
                  <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
                    <Zap className="w-3 h-3" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* 3D Status Indicator */}
            <div className="w-16 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
              <Canvas camera={{ position: [0, 1, 2], fov: 50 }}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[5, 5, 5]} intensity={0.8} />
                <BookingStatus3D status={booking.status} />
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1} />
              </Canvas>
            </div>
            
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${statusColor}`}>
              <StatusIcon className="w-5 h-5" />
              <span className="text-sm font-bold capitalize">{booking.status}</span>
            </div>
            
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowActions(!showActions)}
                className="p-3 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
              >
                <MoreVertical className="w-5 h-5" />
              </motion.button>

              <AnimatePresence>
                {showActions && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-600 overflow-hidden z-20"
                  >
                    {booking.status === 'active' && (
                      <button
                        onClick={onExtend}
                        className="w-full flex items-center px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                      >
                        <Plus className="w-4 h-4 mr-3" />
                        Extend Booking
                      </button>
                    )}
                    {(booking.status === 'active' || booking.status === 'upcoming') && (
                      <button
                        onClick={onCancel}
                        className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 mr-3" />
                        Cancel Booking
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <InfoItem
            icon={Calendar}
            label="Date"
            value={booking.startTime.toLocaleDateString()}
          />
          <InfoItem
            icon={Clock}
            label="Time"
            value={booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          />
          <InfoItem
            icon={Timer}
            label="Duration"
            value={`${booking.duration}h`}
          />
          <InfoItem
            icon={DollarSign}
            label="Amount"
            value={`$${booking.totalAmount}`}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              {slot.zone} • Level {slot.level}
            </span>
            {slot.features?.includes('EV Charging') && (
              <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">EV Charging</span>
              </div>
            )}
          </div>
          
          <div className={`px-3 py-1 rounded-full text-sm font-bold ${
            booking.paymentStatus === 'paid' 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
              : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
          }`}>
            {booking.paymentStatus}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const InfoItem: React.FC<{
  icon: any;
  label: string;
  value: string;
}> = ({ icon: Icon, label, value }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600"
  >
    <Icon className="w-6 h-6 text-teal-500 mx-auto mb-2" />
    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{label}</p>
    <p className="font-bold text-gray-900 dark:text-white text-lg">{value}</p>
  </motion.div>
);

export default Bookings;