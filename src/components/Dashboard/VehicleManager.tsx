import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../../contexts/AppContext';
import { Vehicle } from '../../types';
import {
  Car,
  Plus,
  Mic,
  MicOff,
  Edit,
  Trash2,
  Zap,
} from 'lucide-react';

const Vehicle3DPreview: React.FC<{ vehicle: Vehicle; isSelected: boolean }> = ({ vehicle, isSelected }) => {
  const meshRef = React.useRef<THREE.Group>(null);
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (meshRef.current && isSelected) {
        meshRef.current.rotation.y += 0.02;
      }
    }, 16);
    return () => clearInterval(interval);
  }, [isSelected]);

  const { width, height, length } = vehicle.size;

  return (
    <group ref={meshRef}>
      {/* Main Body */}
      <Box args={[length * 0.3, height * 0.3, width * 0.3]}>
        <meshStandardMaterial 
          color={vehicle.color} 
          metalness={0.8} 
          roughness={0.2}
        />
      </Box>
      
      {/* Windows */}
      <Box args={[length * 0.2, height * 0.15, width * 0.25]} position={[0, height * 0.08, 0]}>
        <meshStandardMaterial 
          color="#87CEEB" 
          transparent 
          opacity={0.7}
        />
      </Box>
      
      {/* Wheels */}
      {vehicle.type !== 'bike' && (
        <>
          <Cylinder args={[0.08, 0.08, 0.05]} position={[length * 0.08, -height * 0.1, width * 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.08, 0.08, 0.05]} position={[length * 0.08, -height * 0.1, -width * 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.08, 0.08, 0.05]} position={[-length * 0.08, -height * 0.1, width * 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.08, 0.08, 0.05]} position={[-length * 0.08, -height * 0.1, -width * 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
        </>
      )}
    </group>
  );
};

interface VehicleManagerProps {
  selectedVehicle: Vehicle | null;
  onVehicleSelect: (vehicle: Vehicle) => void;
  onVoiceCommand: () => void;
  isListening: boolean;
  voiceQuery: string;
}

const VehicleManager: React.FC<VehicleManagerProps> = ({
  selectedVehicle,
  onVehicleSelect,
  onVoiceCommand,
  isListening,
  voiceQuery
}) => {
  const { user, addVehicle, removeVehicle } = useApp();
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    type: 'car' as Vehicle['type'],
    model: '',
    licensePlate: '',
    color: '#FFFFFF',
    size: { width: 1.8, height: 1.4, length: 4.7 } // Default size
  });

  const handleAddVehicle = () => {
    if (newVehicle.model && newVehicle.licensePlate) {
      addVehicle(newVehicle);
      setNewVehicle({
        type: 'car',
        model: '',
        licensePlate: '',
        color: '#FFFFFF',
        size: { width: 1.8, height: 1.4, length: 4.7 }
      });
      setShowAddVehicle(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Select Your Vehicle
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Choose a vehicle to get AI recommendations
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onVoiceCommand}
            className={`p-3 rounded-xl transition-all ${isListening 
              ? 'bg-red-500 text-white shadow-lg' 
              : 'bg-teal-500 text-white hover:bg-teal-600 shadow-md'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddVehicle(true)}
            className="p-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
      
      {/* Voice Query Display */}
      <AnimatePresence>
        {voiceQuery && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-700"
          >
            <div className="flex items-center space-x-2 mb-2">
              <Mic className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                Voice Command
              </span>
            </div>
            <p className="text-sm text-teal-600 dark:text-teal-400">
              "{voiceQuery}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <AnimatePresence>
          {user?.vehicles.map((vehicle, index) => {
            return (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onVehicleSelect(vehicle)}
                className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedVehicle?.id === vehicle.id
                    ? 'border-teal-500 bg-gradient-to-r from-teal-50 to-mint-50 dark:from-teal-900/20 dark:to-mint-900/20 shadow-xl'
                    : 'border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-600 bg-white dark:bg-gray-700 hover:shadow-lg'
                }`}
              >
                <div className="flex items-center space-x-4">
                  {/* 3D Vehicle Preview */}
                  <div className="w-20 h-16 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden">
                    <Canvas camera={{ position: [2, 1, 2], fov: 50 }}>
                      <ambientLight intensity={0.6} />
                      <directionalLight position={[5, 5, 5]} intensity={0.8} />
                      <Vehicle3DPreview vehicle={vehicle} isSelected={selectedVehicle?.id === vehicle.id} />
                      <OrbitControls enableZoom={false} enablePan={false} autoRotate={selectedVehicle?.id === vehicle.id} autoRotateSpeed={2} />
                    </Canvas>
                  </div>
                  
                  <div className="text-left flex-1">
                    <p className="font-bold text-gray-900 dark:text-white text-lg">
                      {vehicle.model}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {vehicle.licensePlate}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-500 capitalize bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                        {vehicle.type}
                      </span>
                      {vehicle.type === 'car' && vehicle.model.toLowerCase().includes('tesla') && (
                        <Zap className="w-3 h-3 text-green-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Enhanced Selection Indicator */}
                {selectedVehicle?.id === vehicle.id && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-teal-500 to-mint rounded-full flex items-center justify-center shadow-lg"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-2 h-2 bg-white rounded-full"
                    />
                  </motion.div>
                )}

                {/* Animated Background for Selected Vehicle */}
                {selectedVehicle?.id === vehicle.id && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-r from-teal-500/10 to-mint/10 rounded-2xl"
                  >
                    <motion.div
                      animate={{ 
                        background: [
                          'linear-gradient(45deg, rgba(20, 184, 166, 0.1), rgba(152, 255, 152, 0.1))',
                          'linear-gradient(45deg, rgba(152, 255, 152, 0.1), rgba(20, 184, 166, 0.1))'
                        ]
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="w-full h-full rounded-2xl"
                    />
                  </motion.div>
                )}

                {/* Vehicle Stats */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                    <p className="text-gray-500 dark:text-gray-400">Length</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {vehicle.type}
                    </p>
                  </div>
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                    <p className="text-gray-500 dark:text-gray-400">Width</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {vehicle.size.width}m
                    </p>
                  </div>
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                    <p className="text-gray-500 dark:text-gray-400">Height</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {vehicle.size.height}m
                    </p>
                  </div>
                </div>

                {/* Vehicle Actions */}
                <div className="absolute top-3 right-3 flex space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Edit vehicle logic
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeVehicle(vehicle.id);
                    }}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Add Vehicle Form */}
      <AnimatePresence>
        {showAddVehicle && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-200 dark:border-gray-700 pt-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Add New Vehicle
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Vehicle Type
                </label>
                <select
                  value={newVehicle.type}
                  onChange={(e) => setNewVehicle({ ...newVehicle, type: e.target.value as Vehicle['type'] })}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                >
                  <option value="car">Car</option>
                  <option value="suv">SUV</option>
                  <option value="van">Van</option>
                  <option value="bike">Motorcycle</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Color
                </label>
                <input
                  type="color"
                  value={newVehicle.color}
                  onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                  className="w-full h-12 border border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Model
                </label>
                <input
                  type="text"
                  value={newVehicle.model}
                  onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                  placeholder="e.g., Tesla Model 3"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  License Plate
                </label>
                <input
                  type="text"
                  value={newVehicle.licensePlate}
                  onChange={(e) => setNewVehicle({ ...newVehicle, licensePlate: e.target.value.toUpperCase() })}
                  placeholder="ABC-123"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* 3D Preview */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                3D Preview
              </label>
              <div className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden">
                <Canvas camera={{ position: [3, 2, 3], fov: 50 }}>
                  <ambientLight intensity={0.6} />
                  <directionalLight position={[5, 5, 5]} intensity={0.8} />
                  <Vehicle3DPreview 
                    vehicle={{
                      ...newVehicle,
                      id: 'preview',
                      size: { width: 1.8, height: 1.4, length: 4.7 }
                    }} 
                    isSelected={true}
                  />
                  <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={2} />
                </Canvas>
              </div>
            </div>
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddVehicle}
                className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-3 rounded-xl font-medium hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Vehicle</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAddVehicle(false)}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      {!showAddVehicle && user?.vehicles.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          </motion.div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Vehicles Added
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Add your first vehicle to start booking parking slots
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddVehicle(true)}
            className="px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-medium hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg"
          >
            Add Your First Vehicle
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default VehicleManager;