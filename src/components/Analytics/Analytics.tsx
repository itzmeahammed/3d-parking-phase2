import React from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../../contexts/AppContext';
import { AIRecommendationEngine } from '../../utils/aiRecommendations';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  Clock,
  DollarSign,
  Users,
  Car,
  Zap,
  MapPin,
  AlertCircle
} from 'lucide-react';

const Analytics3DVisualization: React.FC<{ data: any[] }> = ({ data }) => {
  const meshRefs = React.useRef<THREE.Mesh[]>([]);
  
  React.useEffect(() => {
    const animate = () => {
      meshRefs.current.forEach((mesh, index) => {
        if (mesh) {
          const height = (data[index]?.occupancy || 0) / 100 * 3;
          mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, height, 0.05);
          mesh.position.y = height / 2;
        }
      });
    };
    
    const interval = setInterval(animate, 16);
    return () => clearInterval(interval);
  }, [data]);

  return (
    <>
      {data.slice(0, 12).map((item, index) => (
        <group key={index} position={[(index - 6) * 1.5, 0, 0]}>
          <Box 
            ref={(ref) => {
              if (ref) meshRefs.current[index] = ref;
            }}
            args={[0.8, 1, 0.8]}
            position={[0, 0.5, 0]}
          >
            <meshStandardMaterial 
              color={item.occupancy > 80 ? "#FF6F61" : item.occupancy > 60 ? "#E2C275" : "#98FF98"}
              emissive={item.occupancy > 80 ? "#FF6F61" : item.occupancy > 60 ? "#E2C275" : "#98FF98"}
              emissiveIntensity={0.2}
            />
          </Box>
          <Text
            position={[0, -0.5, 0]}
            fontSize={0.3}
            color="#004F4D"
            anchorX="center"
            anchorY="middle"
          >
            {item.hour}:00
          </Text>
        </group>
      ))}
      
      {/* Base Platform */}
      <Box args={[20, 0.2, 3]} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#1E1E1E" opacity={0.8} transparent />
      </Box>
    </>
  );
};

const Analytics: React.FC = () => {
  const { parkingSlots } = useApp();

  // Generate analytics data
  const peakHours = AIRecommendationEngine.predictPeakHours();
  
  const slotTypeDistribution = [
    { name: 'Regular', value: parkingSlots.filter(s => s.type === 'regular').length, color: '#E2C275' },
    { name: 'Compact', value: parkingSlots.filter(s => s.type === 'compact').length, color: '#004F4D' },
    { name: 'Large', value: parkingSlots.filter(s => s.type === 'large').length, color: '#98FF98' },
    { name: 'Electric', value: parkingSlots.filter(s => s.type === 'electric').length, color: '#FF6F61' },
    { name: 'Disabled', value: parkingSlots.filter(s => s.type === 'disabled').length, color: '#1E1E1E' }
  ];

  const weeklyRevenue = [
    { day: 'Mon', revenue: 1250, bookings: 45 },
    { day: 'Tue', revenue: 1380, bookings: 52 },
    { day: 'Wed', revenue: 1120, bookings: 38 },
    { day: 'Thu', revenue: 1450, bookings: 55 },
    { day: 'Fri', revenue: 1680, bookings: 68 },
    { day: 'Sat', revenue: 2100, bookings: 78 },
    { day: 'Sun', revenue: 1890, bookings: 71 }
  ];

  const zoneOccupancy = [
    { zone: 'Zone A', occupied: 85, total: 100, percentage: 85 },
    { zone: 'Zone B', occupied: 62, total: 80, percentage: 77.5 },
    { zone: 'Zone C', occupied: 45, total: 70, percentage: 64.3 },
    { zone: 'Zone D', occupied: 38, total: 60, percentage: 63.3 },
    { zone: 'Zone E', occupied: 28, total: 50, percentage: 56 }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI-powered insights and predictive analytics for smart parking management
          </p>
        </motion.div>

        {/* KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <KPICard
            icon={DollarSign}
            title="Weekly Revenue"
            value="$11,070"
            change="+12.5%"
            changeType="positive"
            color="green"
          />
          <KPICard
            icon={Users}
            title="Total Bookings"
            value="407"
            change="+8.2%"
            changeType="positive"
            color="blue"
          />
          <KPICard
            icon={Clock}
            title="Avg. Duration"
            value="2.3 hrs"
            change="-5.1%"
            changeType="negative"
            color="amber"
          />
          <KPICard
            icon={TrendingUp}
            title="Occupancy Rate"
            value="74.2%"
            change="+3.8%"
            changeType="positive"
            color="teal"
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Peak Hours Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Peak Hours Prediction
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>AI Predicted</span>
              </div>
            </div>
            
            {/* 3D Visualization */}
            <div className="h-64 mb-6 bg-gradient-to-b from-teal-50 to-amber-50 dark:from-teal-900/10 dark:to-amber-900/5 rounded-2xl overflow-hidden">
              <Canvas camera={{ position: [0, 8, 12], fov: 60 }}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                <Analytics3DVisualization data={peakHours.filter((_, i) => i % 2 === 0)} />
                <OrbitControls 
                  enableZoom={true} 
                  enablePan={false} 
                  autoRotate 
                  autoRotateSpeed={0.5}
                  maxDistance={20}
                  minDistance={8}
                />
              </Canvas>
            </div>
            
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={peakHours.filter((_, i) => i % 2 === 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis 
                  dataKey="hour" 
                  stroke="#6B7280"
                  tickFormatter={(value) => `${value}:00`}
                />
                <YAxis stroke="#6B7280" tickFormatter={(value) => `${value}%`} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '0.75rem',
                    color: '#F9FAFB'
                  }}
                  formatter={(value: number) => [`${value.toFixed(1)}%`, 'Occupancy']}
                  labelFormatter={(value) => `Time: ${value}:00`}
                />
                <Line 
                  type="monotone" 
                  dataKey="occupancy" 
                  stroke="#14B8A6" 
                  strokeWidth={3}
                  dot={{ fill: '#14B8A6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#14B8A6', strokeWidth: 2, fill: '#ffffff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Weekly Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Weekly Performance
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <DollarSign className="w-4 h-4" />
                <span>Revenue & Bookings</span>
              </div>
            </div>
            
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="day" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '0.75rem',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="revenue" fill="#E2C275" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Slot Type Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Slot Distribution
              </h3>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              >
                <Car className="w-6 h-6 text-teal-500" />
              </motion.div>
            </div>
            
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={slotTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {slotTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '0.75rem',
                    color: '#F9FAFB'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-1 gap-2 mt-4">
              {slotTypeDistribution.map((item, index) => (
                <motion.div 
                  key={index} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded-full shadow-sm" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {item.value}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Zone Occupancy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Zone Occupancy Status
              </h3>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <MapPin className="w-6 h-6 text-teal-500" />
              </motion.div>
            </div>
            
            <div className="space-y-4">
              {zoneOccupancy.map((zone, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-gray-900 dark:text-white text-lg">
                      {zone.zone}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {zone.occupied}/{zone.total}
                      </span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {zone.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${zone.percentage}%` }}
                      transition={{ duration: 1.5, delay: 0.8 + index * 0.2 }}
                      className={`h-3 rounded-full relative ${
                        zone.percentage >= 80 ? 'bg-red-500' :
                        zone.percentage >= 60 ? 'bg-amber-500' :
                        'bg-green-500'
                      }`}
                    >
                      <motion.div
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      />
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* AI Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="mt-6 p-6 bg-gradient-to-r from-teal-50 to-mint-50 dark:from-teal-900/20 dark:to-mint-900/20 rounded-2xl border border-teal-200 dark:border-teal-700"
            >
              <div className="flex items-start space-x-3">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="w-10 h-10 bg-gradient-to-r from-teal-500 to-mint rounded-full flex items-center justify-center flex-shrink-0 shadow-lg"
                >
                  <TrendingUp className="w-5 h-5 text-white" />
                </motion.div>
                <div>
                  <h4 className="font-bold text-teal-800 dark:text-teal-200 mb-2 text-lg">
                    AI Insight
                  </h4>
                  <p className="text-teal-600 dark:text-teal-300 leading-relaxed">
                    Zone A is approaching capacity. Consider dynamic pricing to redistribute traffic to Zones D and E, which have 40% available capacity.
                  </p>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="mt-3 flex items-center space-x-2"
                  >
                    <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                    <span className="text-sm text-teal-600 dark:text-teal-400 font-medium">
                      Real-time AI Analysis
                    </span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const KPICard: React.FC<{
  icon: any;
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  color: string;
}> = ({ icon: Icon, title, value, change, changeType, color }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 relative overflow-hidden"
    >
      {/* Animated Background */}
      <motion.div
        animate={{ 
          background: [
            `linear-gradient(45deg, rgba(20, 184, 166, 0.05), rgba(226, 194, 117, 0.05))`,
            `linear-gradient(45deg, rgba(226, 194, 117, 0.05), rgba(20, 184, 166, 0.05))`
          ]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute inset-0"
      />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
            className={`w-14 h-14 bg-${color}-100 dark:bg-${color}-900/30 rounded-2xl flex items-center justify-center shadow-lg`}
          >
            <Icon className={`w-7 h-7 text-${color}-600 dark:text-${color}-400`} />
          </motion.div>
          <div className={`flex items-center space-x-1 text-sm ${
            changeType === 'positive' 
              ? 'text-green-600 dark:text-green-400' 
              : 'text-red-600 dark:text-red-400'
          }`}>
            <TrendingUp className={`w-4 h-4 ${changeType === 'negative' ? 'rotate-180' : ''}`} />
            <span>{change}</span>
          </div>
        </div>
        
        <div>
          <motion.h3
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-3xl font-bold text-gray-900 dark:text-white mb-1"
          >
            {value}
          </motion.h3>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Analytics;