import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { ParkingSlot, Vehicle } from '../../types';
import {
  X,
  DollarSign,
  CreditCard,
  MapPin,
  Car,
  CheckCircle,
  Calendar,
  Timer,
  Zap,
  Shield
} from 'lucide-react';

const BookingAnimation3D: React.FC<{ 
  vehicle: Vehicle; 
  slot: ParkingSlot; 
  isAnimating: boolean 
}> = ({ vehicle, slot, isAnimating }) => {
  const vehicleRef = React.useRef<THREE.Group>(null);
  const slotRef = React.useRef<THREE.Group>(null);
  
  React.useEffect(() => {
    if (isAnimating && vehicleRef.current) {
      const startPos = { x: -10, y: 2, z: 0 };
      const endPos = { x: 0, y: 1, z: 0 };
      
      const animate = () => {
        if (vehicleRef.current) {
          const progress = (Date.now() % 4000) / 4000;
          const x = THREE.MathUtils.lerp(startPos.x, endPos.x, progress);
          const y = THREE.MathUtils.lerp(startPos.y, endPos.y, progress);
          const z = THREE.MathUtils.lerp(startPos.z, endPos.z, progress);
          
          vehicleRef.current.position.set(x, y, z);
          vehicleRef.current.rotation.y = progress * Math.PI * 0.2;
        }
      };
      
      const interval = setInterval(animate, 16);
      return () => clearInterval(interval);
    }
  }, [isAnimating]);

  return (
    <>
      {/* Parking Slot */}
      <group ref={slotRef}>
        <Box args={[3, 0.1, 2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#E2C275" />
        </Box>
        <Text
          position={[0, 0.2, 0]}
          fontSize={0.5}
          color="#1E1E1E"
          anchorX="center"
          anchorY="middle"
        >
          #{slot.number}
        </Text>
      </group>

      {/* Vehicle */}
      <group ref={vehicleRef} position={[-10, 2, 0]}>
        <Box args={[2, 0.8, 1]}>
          <meshStandardMaterial color={vehicle.color} metalness={0.8} roughness={0.2} />
        </Box>
        <Box args={[1.4, 0.3, 0.9]} position={[0, 0.4, 0]}>
          <meshStandardMaterial color="#87CEEB" transparent opacity={0.7} />
        </Box>
        {/* Wheels */}
        <Cylinder args={[0.15, 0.15, 0.1]} position={[0.6, -0.3, 0.4]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#1E1E1E" />
        </Cylinder>
        <Cylinder args={[0.15, 0.15, 0.1]} position={[0.6, -0.3, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#1E1E1E" />
        </Cylinder>
        <Cylinder args={[0.15, 0.15, 0.1]} position={[-0.6, -0.3, 0.4]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#1E1E1E" />
        </Cylinder>
        <Cylinder args={[0.15, 0.15, 0.1]} position={[-0.6, -0.3, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#1E1E1E" />
        </Cylinder>
      </group>

      {/* Parking Path */}
      {isAnimating && (
        <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
          <Box args={[0.2, 0.05, 8]} position={[-5, 0.1, 0]}>
            <meshStandardMaterial 
              color="#98FF98" 
              emissive="#98FF98" 
              emissiveIntensity={0.3}
              transparent 
              opacity={0.7}
            />
          </Box>
        </Float>
      )}
    </>
  );
};

interface BookingFlowProps {
  isOpen: boolean;
  onClose: () => void;
  slot: ParkingSlot | null;
  vehicle: Vehicle | null;
  onComplete: (duration: number) => void;
}

const BookingFlow: React.FC<BookingFlowProps> = ({
  isOpen,
  onClose,
  slot,
  vehicle,
  onComplete
}) => {
  const [step, setStep] = useState(1);
  const [duration, setDuration] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showParkingAnimation, setShowParkingAnimation] = useState(false);

  const totalAmount = slot ? slot.price * duration : 0;

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleConfirmBooking = async () => {
    setIsProcessing(true);
    setShowParkingAnimation(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setShowConfetti(true);
    setTimeout(() => {
      onComplete(duration);
      setStep(1);
      setShowConfetti(false);
      setIsProcessing(false);
      setShowParkingAnimation(false);
    }, 3000);
  };

  if (!isOpen || !slot || !vehicle) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          {/* 3D Parking Animation Overlay */}
          <AnimatePresence>
            {showParkingAnimation && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-gradient-to-br from-teal-500/90 to-deep-teal/90 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="text-center text-white">
                  <div className="w-full h-64 mb-6">
                    <Canvas camera={{ position: [8, 6, 8], fov: 60 }}>
                      <ambientLight intensity={0.6} />
                      <directionalLight position={[10, 10, 5]} intensity={1} />
                      <BookingAnimation3D 
                        vehicle={vehicle} 
                        slot={slot} 
                        isAnimating={true}
                      />
                      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1} />
                    </Canvas>
                  </div>
                  <motion.h3
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-2xl font-bold mb-2"
                  >
                    Parking Your Vehicle...
                  </motion.h3>
                  <p className="text-teal-100">
                    Please wait while we guide your {vehicle.model} to slot #{slot.number}
                  </p>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full mx-auto mt-4"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="bg-gradient-to-r from-teal-500 to-teal-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Car className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Book Parking Slot</h2>
                  <p className="text-teal-100">Step {step} of 3</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 w-full bg-white/20 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(step / 3) * 100}%` }}
                className="bg-white h-2 rounded-full"
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Booking Details
                  </h3>

                  {/* Slot Information */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-6">
                    <div className="grid grid-cols-2 gap-4">
                      <DetailItem
                        icon={MapPin}
                        label="Slot Number"
                        value={`#${slot.number}`}
                      />
                      <DetailItem
                        icon={Car}
                        label="Type"
                        value={slot.type.charAt(0).toUpperCase() + slot.type.slice(1)}
                      />
                      <DetailItem
                        icon={Calendar}
                        label="Level"
                        value={`Level ${slot.level}`}
                      />
                      <DetailItem
                        icon={DollarSign}
                        label="Price"
                        value={`$${slot.price}/hr`}
                      />
                    </div>
                  </div>

                  {/* Vehicle Information */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        Selected Vehicle
                      </h4>
                      <div className="w-12 h-8 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden">
                        <Canvas camera={{ position: [2, 1, 2], fov: 50 }}>
                          <ambientLight intensity={0.6} />
                          <directionalLight position={[5, 5, 5]} intensity={0.8} />
                          <Box args={[0.8, 0.3, 0.5]}>
                            <meshStandardMaterial color={vehicle.color} />
                          </Box>
                          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={4} />
                        </Canvas>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {vehicle.model}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          {vehicle.licensePlate}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm text-gray-500 capitalize bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                            {vehicle.type}
                          </span>
                          {vehicle.type === 'car' && vehicle.model.toLowerCase().includes('tesla') && (
                            <Zap className="w-4 h-4 text-green-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Duration Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Parking Duration
                    </label>
                    <div className="grid grid-cols-4 gap-3">
                      {[1, 2, 4, 8].map((hours) => (
                        <motion.button
                          key={hours}
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setDuration(hours)}
                          className={`p-4 rounded-xl border-2 transition-all relative overflow-hidden ${
                            duration === hours
                              ? 'border-teal-500 bg-gradient-to-r from-teal-50 to-mint-50 dark:from-teal-900/20 dark:to-mint-900/20 text-teal-600 dark:text-teal-400 shadow-lg'
                              : 'border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-600'
                          }`}
                        >
                          {duration === hours && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-1 right-1 w-3 h-3 bg-teal-500 rounded-full"
                            />
                          )}
                          <Timer className="w-5 h-5 mx-auto mb-1" />
                          <p className="text-sm font-medium">{hours}h</p>
                          <p className="text-xs text-gray-500">
                            ${slot.price * hours}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Payment Method
                  </h3>

                  {/* Payment Options */}
                  <div className="space-y-4">
                    <PaymentOption
                      id="card"
                      icon={CreditCard}
                      title="Credit/Debit Card"
                      description="Secure payment with your card"
                      selected={paymentMethod === 'card'}
                      onSelect={() => setPaymentMethod('card')}
                    />
                    <PaymentOption
                      id="digital"
                      icon={Zap}
                      title="Digital Wallet"
                      description="Pay with Apple Pay or Google Pay"
                      selected={paymentMethod === 'digital'}
                      onSelect={() => setPaymentMethod('digital')}
                    />
                  </div>

                  {/* Order Summary */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        Order Summary
                      </h4>
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="w-6 h-6 text-teal-500"
                      >
                        <DollarSign className="w-6 h-6" />
                      </motion.div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Slot #{slot.number} × {duration}h
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          ${slot.price * duration}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Service Fee
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          $2.00
                        </span>
                      </div>
                      <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                        <div className="flex justify-between">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            Total Amount
                          </span>
                          <span className="font-bold text-xl text-teal-600 dark:text-teal-400">
                            ${totalAmount + 2}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Confirm Booking
                  </h3>

                  {/* Final Review */}
                  <div className="bg-gradient-to-r from-teal-50 to-mint-50 dark:from-teal-900/20 dark:to-mint-900/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                          Parking Details
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p className="text-gray-600 dark:text-gray-400">
                            Slot: <span className="font-medium text-gray-900 dark:text-white">#{slot.number}</span>
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">
                            Duration: <span className="font-medium text-gray-900 dark:text-white">{duration} hours</span>
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">
                            Zone: <span className="font-medium text-gray-900 dark:text-white">{slot.zone}</span>
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                          Vehicle Details
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p className="text-gray-600 dark:text-gray-400">
                            Model: <span className="font-medium text-gray-900 dark:text-white">{vehicle.model}</span>
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">
                            Plate: <span className="font-medium text-gray-900 dark:text-white">{vehicle.licensePlate}</span>
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">
                            Type: <span className="font-medium text-gray-900 dark:text-white capitalize">{vehicle.type}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-teal-200 dark:border-teal-600">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          Total Amount
                        </span>
                        <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                          ${totalAmount + 2}
                        </span>
                      </div>
                      
                      {/* Booking Timeline */}
                      <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4">
                        <h5 className="font-medium text-gray-900 dark:text-white mb-3">Booking Timeline</h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            <span className="text-gray-600 dark:text-gray-400">
                              Start: {new Date().toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-amber-500 rounded-full" />
                            <span className="text-gray-600 dark:text-gray-400">
                              End: {new Date(Date.now() + duration * 60 * 60 * 1000).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-700">
                    <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Your payment is secured with 256-bit SSL encryption
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={step === 1 ? onClose : handleBack}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {step === 1 ? 'Cancel' : 'Back'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={step === 3 ? handleConfirmBooking : handleNext}
                disabled={isProcessing}
                className="px-8 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-semibold hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <div className="flex items-center space-x-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    <span>Processing...</span>
                  </div>
                ) : step === 3 ? (
                  'Confirm Booking'
                ) : (
                  'Next'
                )}
              </motion.button>
            </div>
          </div>

          {/* Confetti Animation */}
          <AnimatePresence>
            {showConfetti && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-500/90 to-teal-500/90 backdrop-blur-sm"
              >
                <div className="text-center text-white">
                  {/* Confetti Particles */}
                  {Array.from({ length: 20 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ 
                        opacity: 0, 
                        scale: 0,
                        x: 0,
                        y: 0
                      }}
                      animate={{ 
                        opacity: [0, 1, 0],
                        scale: [0, 1, 0],
                        x: Math.random() * 400 - 200,
                        y: Math.random() * 400 - 200,
                        rotate: Math.random() * 360
                      }}
                      transition={{ 
                        duration: 2,
                        delay: Math.random() * 0.5,
                        repeat: Infinity
                      }}
                      className="absolute w-4 h-4 bg-amber-300 rounded-full"
                      style={{
                        left: '50%',
                        top: '50%'
                      }}
                    />
                  ))}
                  
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className="relative z-10"
                  >
                    <motion.div
                      animate={{ 
                        rotate: [0, 360],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm"
                    >
                      <CheckCircle className="w-12 h-12" />
                    </motion.div>
                    <motion.h3
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-3xl font-bold mb-3"
                    >
                      Booking Confirmed! 🎉
                    </motion.h3>
                    <p className="text-teal-100 text-lg">
                      Your parking slot has been reserved successfully
                    </p>
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="mt-4 text-6xl"
                    >
                      🚗
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DetailItem: React.FC<{
  icon: any;
  label: string;
  value: string;
}> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center space-x-3">
    <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900/30 rounded-lg flex items-center justify-center">
      <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
    </div>
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="font-medium text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);

const PaymentOption: React.FC<{
  id: string;
  icon: any;
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ icon: Icon, title, description, selected, onSelect }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onSelect}
    className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
      selected
        ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
        : 'border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-600'
    }`}
  >
    <div className="flex items-center space-x-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
        selected ? 'bg-teal-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
      }`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center"
        >
          <CheckCircle className="w-4 h-4 text-white" />
        </motion.div>
      )}
    </div>
  </motion.button>
);

export default BookingFlow;