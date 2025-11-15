import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Box, Environment, Float, Sphere, Cylinder, Html, Plane } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { useApp } from '../../contexts/AppContext';
import { ParkingSlot, Vehicle } from '../../types';
import { MapPin, Zap, Users, Car as CarIcon } from 'lucide-react';

const ParkingSlot3D: React.FC<{ 
  slot: ParkingSlot; 
  onClick: () => void;
  isSelected: boolean;
  isRecommended: boolean;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
}> = ({ slot, onClick, isSelected, isRecommended, isHovered, onHover }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const textRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      if (isSelected || isRecommended) {
        meshRef.current.position.y = slot.position.y + Math.sin(state.clock.elapsedTime * 4) * 0.2;
      } else {
        meshRef.current.position.y = slot.position.y;
      }
      
      if (isHovered) {
        meshRef.current.scale.setScalar(1.08);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const getSlotColor = () => {
    if (isSelected) return '#FF6F61'; // Coral
    if (isRecommended) return '#98FF98'; // Mint Green
    if (isHovered) return '#F4D03F'; // Brighter Warm Sand
    
    switch (slot.status) {
      case 'available': return '#E2C275'; // Warm Sand
      case 'occupied': return '#1E1E1E'; // Charcoal
      case 'reserved': return '#004F4D'; // Deep Teal
      case 'maintenance': return '#FF4444'; // Red
      default: return '#E2C275';
    }
  };

  const getSlotHeight = () => {
    switch (slot.type) {
      case 'compact': return 0.1;
      case 'large': return 0.25;
      case 'disabled': return 0.2;
      case 'electric': return 0.22;
      default: return 0.15;
    }
  };

  return (
    <group position={[slot.position.x, slot.position.y, slot.position.z]}>
      <Box
        ref={meshRef}
        args={[2.8, getSlotHeight(), 2.0]}
        onClick={onClick}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
          onHover(true);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover(false);
        }}
      >
        <meshStandardMaterial 
          color={getSlotColor()} 
          transparent 
          opacity={slot.status === 'available' ? 0.85 : 0.95}
          emissive={isSelected || isRecommended || isHovered ? getSlotColor() : '#000000'}
          emissiveIntensity={isSelected || isRecommended ? 0.5 : isHovered ? 0.3 : 0}
          roughness={0.3}
          metalness={0.1}
        />
      </Box>
      
      {/* Slot Number */}
      <Text
        ref={textRef}
        position={[0, getSlotHeight() + 0.3, 0]}
        fontSize={0.5}
        color={slot.status === 'occupied' ? '#FFFFFF' : '#1E1E1E'}
        anchorX="center"
        anchorY="middle"
      >
        {slot.number}
      </Text>

      {/* Interactive Info Panel */}
      {isHovered && (
        <Html position={[0, getSlotHeight() + 1.5, 0]} center>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-4 border border-gray-200 dark:border-gray-700 min-w-48"
          >
            <div className="text-center">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                Slot #{slot.number}
              </h4>
              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <span className="font-medium text-gray-900 dark:text-white capitalize">
                    {slot.type}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Price:</span>
                  <span className="font-medium text-teal-600 dark:text-teal-400">
                    ${slot.price}/hr
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Zone:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {slot.zone}
                  </span>
                </div>
              </div>
              {slot.features && slot.features.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                  <div className="flex flex-wrap gap-1">
                    {slot.features.slice(0, 2).map((feature, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs rounded-full"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </Html>
      )}
      {/* Type Indicators */}
      {slot.type === 'electric' && (
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
          <Sphere args={[0.1]} position={[0, getSlotHeight() + 0.6, 0]}>
            <meshStandardMaterial color="#98FF98" emissive="#98FF98" emissiveIntensity={0.5} />
          </Sphere>
        </Float>
      )}

      {slot.type === 'disabled' && (
        <Cylinder args={[0.15, 0.15, 0.05]} position={[0, getSlotHeight() + 0.5, 0]}>
          <meshStandardMaterial color="#004F4D" />
        </Cylinder>
      )}

      {slot.type === 'large' && (
        <Box args={[3.2, 0.05, 2.4]} position={[0, getSlotHeight() + 0.01, 0]}>
          <meshStandardMaterial color="#FFD700" transparent opacity={0.3} />
        </Box>
      )}

      {/* Selection Glow Effect */}
      {(isSelected || isRecommended) && (
        <>
          <Cylinder args={[1.8, 1.8, 0.02]} position={[0, getSlotHeight() + 0.02, 0]}>
            <meshStandardMaterial 
              color={isSelected ? '#FF6F61' : '#98FF98'} 
              transparent 
              opacity={0.6}
              emissive={isSelected ? '#FF6F61' : '#98FF98'}
              emissiveIntensity={0.4}
            />
          </Cylinder>
          
          {/* Animated Ring Effect */}
          <Float speed={3} rotationIntensity={0} floatIntensity={0.3}>
            <Cylinder args={[2.2, 2.2, 0.01]} position={[0, getSlotHeight() + 0.1, 0]}>
              <meshStandardMaterial 
                color={isSelected ? '#FF6F61' : '#98FF98'} 
                transparent 
                opacity={0.3}
                emissive={isSelected ? '#FF6F61' : '#98FF98'}
                emissiveIntensity={0.6}
              />
            </Cylinder>
          </Float>
        </>
      )}
    </group>
  );
};

const Vehicle3D: React.FC<{ 
  vehicle: Vehicle;
  position: [number, number, number];
  isAnimating?: boolean;
  animationType?: 'entering' | 'exiting' | 'parking';
}> = ({ vehicle, position, isAnimating = false, animationType = 'parking' }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      if (isAnimating) {
        setAnimationProgress(prev => Math.min(prev + delta * 0.5, 1));
        
        switch (animationType) {
          case 'entering':
            meshRef.current.position.z = THREE.MathUtils.lerp(-20, position[2], animationProgress);
            break;
          case 'exiting':
            meshRef.current.position.z = THREE.MathUtils.lerp(position[2], 20, animationProgress);
            break;
          case 'parking':
            meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
            meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.02;
            break;
        }
      } else {
        meshRef.current.position.set(...position);
        meshRef.current.rotation.y += Math.sin(state.clock.elapsedTime * 0.5) * 0.01;
      }
    }
  });

  const { width, height, length } = vehicle.size;

  return (
    <group ref={meshRef} position={position}>
      {/* Main Body */}
      <Box args={[length, height, width]}>
        <meshStandardMaterial 
          color={vehicle.color} 
          metalness={0.8} 
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </Box>
      
      {/* Windows */}
      <Box args={[length * 0.7, height * 0.4, width * 0.9]} position={[0, height * 0.25, 0]}>
        <meshStandardMaterial 
          color="#87CEEB" 
          transparent 
          opacity={0.7}
          metalness={0.9}
          roughness={0.1}
        />
      </Box>
      
      {/* Wheels */}
      {vehicle.type !== 'bike' && (
        <>
          <Cylinder args={[0.3, 0.3, 0.2]} position={[length * 0.3, -height * 0.3, width * 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.3, 0.3, 0.2]} position={[length * 0.3, -height * 0.3, -width * 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.3, 0.3, 0.2]} position={[-length * 0.3, -height * 0.3, width * 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.3, 0.3, 0.2]} position={[-length * 0.3, -height * 0.3, -width * 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
        </>
      )}

      {/* Bike Wheels */}
      {vehicle.type === 'bike' && (
        <>
          <Cylinder args={[0.4, 0.4, 0.1]} position={[length * 0.3, -height * 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
          <Cylinder args={[0.4, 0.4, 0.1]} position={[-length * 0.3, -height * 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color="#1E1E1E" />
          </Cylinder>
        </>
      )}

      {/* Headlights */}
      <Sphere args={[0.12]} position={[length * 0.45, height * 0.1, width * 0.3]}>
        <meshStandardMaterial 
          color="#FFFFCC" 
          emissive="#FFFFCC" 
          emissiveIntensity={0.8}
          transparent
          opacity={0.9}
        />
      </Sphere>
      <Sphere args={[0.12]} position={[length * 0.45, height * 0.1, -width * 0.3]}>
        <meshStandardMaterial 
          color="#FFFFCC" 
          emissive="#FFFFCC" 
          emissiveIntensity={0.8}
          transparent
          opacity={0.9}
        />
      </Sphere>

      {/* License Plate */}
      <Box args={[0.6, 0.2, 0.05]} position={[-length * 0.4, -height * 0.2, 0]}>
        <meshStandardMaterial color="#FFFFFF" />
      </Box>
      <Text
        position={[-length * 0.4, -height * 0.2, 0.03]}
        fontSize={0.08}
        color="#000000"
        anchorX="center"
        anchorY="middle"
      >
        {vehicle.licensePlate}
      </Text>
    </group>
  );
};

const ParkingLotFloor: React.FC = () => {
  return (
    <group>
      {/* Main Floor */}
      <Box args={[50, 0.2, 50]} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#2C2C2C" roughness={0.8} />
      </Box>
      
      {/* Lane Markings */}
      {Array.from({ length: 12 }, (_, i) => (
        <Box 
          key={`lane-${i}`}
          args={[0.15, 0.05, 50]} 
          position={[(-18 + i * 3.2), 0.02, 0]}
        >
          <meshStandardMaterial 
            color="#FFFF00" 
            emissive="#FFFF00" 
            emissiveIntensity={0.3}
          />
        </Box>
      ))}

      {/* Parking Space Lines */}
      {Array.from({ length: 20 }, (_, i) => (
        <Box 
          key={`space-${i}`}
          args={[50, 0.05, 0.1]} 
          position={[0, 0.02, (-24 + i * 2.5)]}
        >
          <meshStandardMaterial 
            color="#FFFFFF" 
            emissive="#FFFFFF" 
            emissiveIntensity={0.2}
          />
        </Box>
      ))}

      {/* Entry/Exit Arrows */}
      <Text
        position={[0, 0.1, 20]}
        fontSize={1.5}
        color="#98FF98"
        anchorX="center"
        anchorY="middle"
      >
        ENTRY
      </Text>
      
      <Text
        position={[0, 0.1, -20]}
        fontSize={1.5}
        color="#FF6F61"
        anchorX="center"
        anchorY="middle"
      >
        EXIT
      </Text>

      {/* Directional Arrows */}
      <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
        <Box args={[2, 0.1, 0.5]} position={[0, 0.05, 18]}>
          <meshStandardMaterial 
            color="#98FF98" 
            emissive="#98FF98" 
            emissiveIntensity={0.3}
          />
        </Box>
      </Float>
      
      <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
        <Box args={[2, 0.1, 0.5]} position={[0, 0.05, -18]}>
          <meshStandardMaterial 
            color="#FF6F61" 
            emissive="#FF6F61" 
            emissiveIntensity={0.3}
          />
        </Box>
      </Float>
    </group>
  );
};

const CameraController: React.FC<{ selectedSlot: ParkingSlot | null }> = ({ selectedSlot }) => {
  const { camera } = useThree();
  
  useFrame(() => {
    if (selectedSlot) {
      const targetPosition = new THREE.Vector3(
        selectedSlot.position.x + 5,
        selectedSlot.position.y + 8,
        selectedSlot.position.z + 5
      );
      camera.position.lerp(targetPosition, 0.02);
      camera.lookAt(selectedSlot.position.x, selectedSlot.position.y, selectedSlot.position.z);
    }
  });

  return null;
};

const ParkingLot3D: React.FC<{
  onSlotSelect: (slot: ParkingSlot) => void;
  recommendedSlots: string[];
  animatingVehicles?: { vehicle: Vehicle; slotId: string; type: 'entering' | 'exiting' }[];
}> = ({ onSlotSelect, recommendedSlots, animatingVehicles = [] }) => {
  const { parkingSlots, selectedSlot, user } = useApp();
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);

  const occupiedSlots = useMemo(() => 
    parkingSlots.filter(slot => slot.status === 'occupied')
  , [parkingSlots]);

  const availableSlots = useMemo(() => 
    parkingSlots.filter(slot => slot.status === 'available')
  , [parkingSlots]);

  return (
    <div className="relative w-full h-[600px] bg-gradient-to-b from-teal-100 via-amber-50 to-mint-50 dark:from-gray-800 dark:via-teal-900/20 dark:to-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
      <Canvas
        camera={{ 
          position: [0, 35, 35], 
          fov: 60,
          near: 0.1,
          far: 1000 
        }}
        shadows
      >
        <Environment preset="sunset" />
        <ambientLight intensity={0.7} />
        <directionalLight 
          position={[20, 20, 10]} 
          intensity={1.5}
          castShadow
          shadow-mapSize-width={4096}
          shadow-mapSize-height={4096}
          shadow-camera-far={50}
          shadow-camera-left={-25}
          shadow-camera-right={25}
          shadow-camera-top={25}
          shadow-camera-bottom={-25}
        />
        
        <ParkingLotFloor />
        <CameraController selectedSlot={selectedSlot} />
        
        {/* Parking Slots */}
        {parkingSlots.map((slot) => (
          <ParkingSlot3D
            key={slot.id}
            slot={slot}
            onClick={() => onSlotSelect(slot)}
            isSelected={selectedSlot?.id === slot.id}
            isRecommended={recommendedSlots.includes(slot.id)}
            isHovered={hoveredSlot === slot.id}
            onHover={(hovered) => setHoveredSlot(hovered ? slot.id : null)}
          />
        ))}
        
        {/* Vehicles in occupied slots */}
        {occupiedSlots.map((slot, index) => {
          const vehicleTypes: Vehicle['type'][] = ['car', 'suv', 'bike', 'van'];
          const colors = ['#FF0000', '#0000FF', '#00FF00', '#FFFF00', '#FF00FF', '#00FFFF'];
          
          const mockVehicle: Vehicle = {
            id: `mock-${slot.id}`,
            type: vehicleTypes[index % vehicleTypes.length],
            model: 'Parked Vehicle',
            licensePlate: `PK-${slot.number}`,
            color: colors[index % colors.length],
            size: { width: 1.8, height: 1.4, length: 4.7 }
          };

          return (
            <Vehicle3D
              key={`vehicle-${slot.id}`}
              vehicle={mockVehicle}
              position={[slot.position.x, slot.position.y + 0.8, slot.position.z]}
            />
          );
        })}

        {/* Animating Vehicles */}
        {animatingVehicles.map((animVehicle, index) => {
          const slot = parkingSlots.find(s => s.id === animVehicle.slotId);
          if (!slot) return null;

          return (
            <Vehicle3D
              key={`anim-vehicle-${index}`}
              vehicle={animVehicle.vehicle}
              position={[slot.position.x, slot.position.y + 0.8, slot.position.z]}
              isAnimating={true}
              animationType={animVehicle.type}
            />
          );
        })}
        
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxDistance={80}
          minDistance={15}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 6}
          autoRotate={false}
          autoRotateSpeed={0.3}
        />
      </Canvas>
      
      {/* 3D Controls Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="absolute bottom-4 left-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
          🖱️ Drag to rotate • 🔍 Scroll to zoom • 🖱️ Right-click to pan
        </p>
      </motion.div>

      {/* Slot Legend */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        className="absolute top-4 right-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
          Slot Status
        </h4>
        <div className="space-y-2">
          <LegendItem color="#E2C275" label="Available" />
          <LegendItem color="#1E1E1E" label="Occupied" />
          <LegendItem color="#004F4D" label="Reserved" />
          <LegendItem color="#98FF98" label="Recommended" />
          <LegendItem color="#FF6F61" label="Selected" />
        </div>
      </motion.div>

      {/* Stats Overlay */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="absolute top-4 left-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-green-500 rounded-full"
            />
            <span className="text-sm font-semibold text-gray-900 dark:text-white">Live Stats</span>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Available:</span>
              <span className="font-bold text-green-600 dark:text-green-400">
                {availableSlots.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Occupied:</span>
              <span className="font-bold text-red-600 dark:text-red-400">
                {occupiedSlots.length}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(occupiedSlots.length / (availableSlots.length + occupiedSlots.length)) * 100}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="bg-gradient-to-r from-red-500 to-amber-500 h-2 rounded-full"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Real-time Updates Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-4 right-4 bg-green-500 text-white px-3 py-2 rounded-full text-xs font-medium shadow-lg"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center space-x-1"
        >
          <div className="w-2 h-2 bg-white rounded-full" />
          <span>Live Updates</span>
        </motion.div>
      </motion.div>
    </div>
  );
};

const LegendItem: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <motion.div
    whileHover={{ scale: 1.05, x: 2 }}
    className="flex items-center space-x-3 cursor-pointer"
  >
    <div 
      className="w-4 h-4 rounded-full shadow-md border border-gray-300 dark:border-gray-600" 
      style={{ backgroundColor: color }}
    />
    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </span>
  </motion.div>
);

export default ParkingLot3D;