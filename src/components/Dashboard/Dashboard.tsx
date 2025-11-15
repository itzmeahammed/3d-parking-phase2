import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../contexts/AppContext';
import { AIRecommendationEngine } from '../../utils/aiRecommendations';
import ParkingLot3D from '../3D/ParkingLot3D';
import VehicleManager from './VehicleManager';
import BookingFlow from './BookingFlow';
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Car, 
  Zap,
  Users,
  CheckCircle,
  Mic,
  MicOff,
  Sparkles,
  Navigation,
  Timer,
  CreditCard
} from 'lucide-react';
import { ParkingSlot, Vehicle, AIRecommendation } from '../../types';

const Dashboard: React.FC = () => {
  const { 
    parkingSlots, 
    selectedSlot, 
    setSelectedSlot, 
    user,
    parkingLot,
    currentBooking,
    createBooking
  } = useApp();

  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState<string>('');
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const [animatingVehicles, setAnimatingVehicles] = useState<any[]>([]);

  // Get available slots
  const availableSlots = parkingSlots.filter(slot => slot.status === 'available');
  const occupiedCount = parkingSlots.filter(slot => slot.status === 'occupied').length;
  const reservedCount = parkingSlots.filter(slot => slot.status === 'reserved').length;
  const electricAvailable = parkingSlots.filter(s => s.type === 'electric' && s.status === 'available').length;

  useEffect(() => {
    if (selectedVehicle && availableSlots.length > 0) {
      const entryPoint = parkingLot.entryPoints[0];
      const exitPoint = parkingLot.exitPoints[0];
      
      const aiRecommendations = AIRecommendationEngine.getRecommendations(
        availableSlots,
        selectedVehicle,
        entryPoint,
        exitPoint
      );
      
      setRecommendations(aiRecommendations);
    }
  }, [selectedVehicle, availableSlots, parkingLot]);

  const handleSlotSelect = (slot: ParkingSlot) => {
    if (slot.status === 'available') {
      setSelectedSlot(slot);
    }
  };

  const handleVehicleSelect = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
  };

  const startVoiceRecognition = () => {
    setIsListening(true);
    // Mock voice recognition
    setTimeout(() => {
      const queries = [
        "Find me a parking slot near the entrance",
        "I need an electric charging spot",
        "Show me the cheapest available slots",
        "Find a large parking space for my SUV"
      ];
      const randomQuery = queries[Math.floor(Math.random() * queries.length)];
      setVoiceQuery(randomQuery);
      setIsListening(false);
      
      if (recommendations.length > 0) {
        const response = AIRecommendationEngine.generateVoiceResponse(recommendations);
        console.log('AI Response:', response);
      }
    }, 2000);
  };

  const handleBookSlot = () => {
    if (selectedSlot && selectedVehicle) {
      setShowBookingFlow(true);
    }
  };

  const handleBookingComplete = async (duration: number) => {
    if (selectedSlot && selectedVehicle) {
      // Add parking animation
      setAnimatingVehicles([{
        vehicle: selectedVehicle,
        slotId: selectedSlot.id,
        type: 'entering'
      }]);

      await createBooking(selectedSlot.id, selectedVehicle.id, duration);
      setShowBookingFlow(false);
      setSelectedSlot(null);
      
      // Remove animation after completion
      setTimeout(() => {
        setAnimatingVehicles([]);
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 bg-gradient-to-r from-white to-teal-50 dark:from-gray-800 dark:to-teal-900/20">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Welcome back, {user?.name}! 👋
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Find and book your perfect parking spot with AI assistance
                </p>
              </div>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center"
              >
                <Car className="w-10 h-10 text-white" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={MapPin}
            title="Available Slots"
            value={availableSlots.length}
            total={parkingSlots.length}
            color="teal"
            trend="+5 from yesterday"
          />
          <StatCard
            icon={Car}
            title="Occupied"
            value={occupiedCount}
            total={parkingSlots.length}
            color="gray"
            trend="Normal capacity"
          />
          <StatCard
            icon={Clock}
            title="Reserved"
            value={reservedCount}
            total={parkingSlots.length}
            color="amber"
            trend="2 expiring soon"
          />
          <StatCard
            icon={Zap}
            title="EV Charging"
            value={electricAvailable}
            total={parkingSlots.filter(s => s.type === 'electric').length}
            color="green"
            trend="Fast charging available"
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Vehicle Selection */}
            <VehicleManager
              selectedVehicle={selectedVehicle}
              onVehicleSelect={handleVehicleSelect}
              onVoiceCommand={startVoiceRecognition}
              isListening={isListening}
              voiceQuery={voiceQuery}
            />

            {/* 3D Parking Lot */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Interactive Parking Lot
                </h2>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Navigation className="w-4 h-4" />
                  <span>Real-time 3D View</span>
                </div>
              </div>
              
              <ParkingLot3D
                onSlotSelect={handleSlotSelect}
                recommendedSlots={recommendations.map(r => r.slotId)}
                animatingVehicles={animatingVehicles}
              />
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Recommendations */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6"
            >
              <div className="flex items-center space-x-2 mb-6">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-6 h-6 text-teal-500" />
                </motion.div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  AI Recommendations
                </h3>
              </div>

              {selectedVehicle ? (
                <div className="space-y-4">
                  {recommendations.slice(0, 3).map((rec, index) => (
                    <RecommendationCard
                      key={rec.slotId}
                      recommendation={rec}
                      slot={parkingSlots.find(s => s.id === rec.slotId)!}
                      rank={index + 1}
                      onClick={() => handleSlotSelect(parkingSlots.find(s => s.id === rec.slotId)!)}
                    />
                  ))}
                  
                  {recommendations.length === 0 && (
                    <div className="text-center py-8">
                      <Car className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 dark:text-gray-400">
                        No available slots match your vehicle type
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  </motion.div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Select a vehicle to get AI-powered recommendations
                  </p>
                </div>
              )}
            </motion.div>

            {/* Selected Slot Details */}
            <AnimatePresence>
              {selectedSlot && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border-2 border-teal-200 dark:border-teal-700"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      Slot Details
                    </h3>
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-3 h-3 bg-teal-500 rounded-full"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <DetailRow label="Slot Number" value={`#${selectedSlot.number}`} />
                    <DetailRow label="Type" value={selectedSlot.type} />
                    <DetailRow label="Level" value={`Level ${selectedSlot.level}`} />
                    <DetailRow label="Zone" value={selectedSlot.zone} />
                    <DetailRow 
                      label="Price" 
                      value={`$${selectedSlot.price}/hr`}
                      highlight 
                    />
                    
                    {selectedSlot.features && selectedSlot.features.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                          Features
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedSlot.features.map((feature, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs rounded-lg font-medium"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedSlot.status === 'available' && selectedVehicle && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleBookSlot}
                      className="w-full mt-6 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg flex items-center justify-center space-x-2"
                    >
                      <CreditCard className="w-5 h-5" />
                      <span>Book This Slot</span>
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Current Booking Status */}
            <AnimatePresence>
              {currentBooking && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-3xl shadow-xl p-6"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <CheckCircle className="w-6 h-6" />
                    </motion.div>
                    <h3 className="text-xl font-bold">Active Booking</h3>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-teal-100">Slot Number</span>
                      <span className="font-bold">
                        #{parkingSlots.find(s => s.id === currentBooking.slotId)?.number}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-teal-100">Started</span>
                      <span className="font-medium">
                        {currentBooking.startTime.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-teal-100">Duration</span>
                      <span className="font-medium">{currentBooking.duration}h</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-teal-100">Total Amount</span>
                      <span className="font-bold text-xl">${currentBooking.totalAmount}</span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-white/20 rounded-xl">
                    <p className="text-sm text-center">
                      QR Code: {currentBooking.qrCode}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Booking Flow Modal */}
      <BookingFlow
        isOpen={showBookingFlow}
        onClose={() => setShowBookingFlow(false)}
        slot={selectedSlot}
        vehicle={selectedVehicle}
        onComplete={handleBookingComplete}
      />
    </div>
  );
};

const StatCard: React.FC<{
  icon: any;
  title: string;
  value: number;
  total: number;
  color: string;
  trend: string;
}> = ({ icon: Icon, title, value, total, color, trend }) => {
  const percentage = (value / total) * 100;
  
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700"
    >
      <div className="flex items-center justify-between mb-4">
        <motion.div
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.5 }}
          className={`w-14 h-14 bg-${color}-100 dark:bg-${color}-900/30 rounded-2xl flex items-center justify-center shadow-lg`}
        >
          <Icon className={`w-7 h-7 text-${color}-600 dark:text-${color}-400`} />
        </motion.div>
        <div className="text-right">
          <span className="text-3xl font-bold text-gray-900 dark:text-white">
            {value}
          </span>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            of {total}
          </p>
        </div>
      </div>
      
      <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
        {title}
      </h3>
      
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className={`bg-${color}-500 h-2 rounded-full`}
        />
      </div>
      
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {trend}
      </p>
    </motion.div>
  );
};

const RecommendationCard: React.FC<{
  recommendation: AIRecommendation;
  slot: ParkingSlot;
  rank: number;
  onClick: () => void;
}> = ({ recommendation, slot, rank, onClick }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.02, x: 5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full p-4 bg-gradient-to-r from-teal-50 to-mint-50 dark:from-teal-900/20 dark:to-mint-900/20 rounded-2xl border-2 border-teal-200 dark:border-teal-700 text-left hover:border-teal-300 dark:hover:border-teal-600 transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-teal-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
            #{rank}
          </div>
          <span className="font-bold text-gray-900 dark:text-white">
            Slot {slot.number}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-lg font-bold text-teal-600 dark:text-teal-400">
            {recommendation.score}%
          </span>
          <div className="w-12 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${recommendation.score}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="h-full bg-teal-500 rounded-full"
            />
          </div>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
        {recommendation.reasons.slice(0, 2).join(' • ')}
      </p>
      
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
            <Timer className="w-3 h-3" />
            <span>{recommendation.walkingTime}min</span>
          </span>
          <span className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
            <DollarSign className="w-3 h-3" />
            <span>${slot.price}/hr</span>
          </span>
        </div>
        <span className="text-teal-600 dark:text-teal-400 font-medium">
          {slot.zone}
        </span>
      </div>
    </motion.button>
  );
};

const DetailRow: React.FC<{
  label: string;
  value: string;
  highlight?: boolean;
}> = ({ label, value, highlight = false }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
    <span className={`font-semibold ${
      highlight 
        ? 'text-teal-600 dark:text-teal-400 text-lg' 
        : 'text-gray-900 dark:text-white'
    }`}>
      {value}
    </span>
  </div>
);

export default Dashboard;