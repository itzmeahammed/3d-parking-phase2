import React, { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Sphere, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';
import {
  Car,
  Sparkles,
  Shield,
  Zap,
  Brain,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Star,
  ArrowRight,
  Play,
  CheckCircle
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

const FloatingCar: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.5;
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={position}>
      <Box args={[2, 0.8, 1]}>
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </Box>
      <Box args={[1.4, 0.3, 0.9]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color="#87CEEB" transparent opacity={0.7} />
      </Box>
      {/* Wheels */}
      <Sphere args={[0.2]} position={[0.6, -0.3, 0.4]}>
        <meshStandardMaterial color="#1E1E1E" />
      </Sphere>
      <Sphere args={[0.2]} position={[0.6, -0.3, -0.4]}>
        <meshStandardMaterial color="#1E1E1E" />
      </Sphere>
      <Sphere args={[0.2]} position={[-0.6, -0.3, 0.4]}>
        <meshStandardMaterial color="#1E1E1E" />
      </Sphere>
      <Sphere args={[0.2]} position={[-0.6, -0.3, -0.4]}>
        <meshStandardMaterial color="#1E1E1E" />
      </Sphere>
    </group>
  );
};

const Hero3D: React.FC = () => {
  return (
    <Canvas camera={{ position: [0, 5, 10], fov: 60 }}>
      <Environment preset="sunset" />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <FloatingCar position={[-3, 0, 0]} color="#E2C275" />
      </Float>
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.3}>
        <FloatingCar position={[3, 0, -2]} color="#004F4D" />
      </Float>
      <Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.4}>
        <FloatingCar position={[0, 0, 2]} color="#98FF98" />
      </Float>
      
      <Text
        position={[0, 3, 0]}
        fontSize={1.5}
        color="#004F4D"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        SmartPark AI
      </Text>
      
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1} />
    </Canvas>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Recommendations",
      description: "Smart algorithms find the perfect parking spot based on your vehicle type, preferences, and real-time availability.",
      color: "teal"
    },
    {
      icon: Car,
      title: "3D Interactive Visualization",
      description: "Navigate through our realistic 3D parking lot with smooth animations and real-time slot updates.",
      color: "amber"
    },
    {
      icon: Zap,
      title: "Instant Booking",
      description: "Book your parking spot in seconds with our streamlined booking flow and secure payment processing.",
      color: "green"
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with 99.9% uptime ensures your bookings and payments are always protected.",
      color: "blue"
    }
  ];

  const stats = [
    { value: "50K+", label: "Happy Users", icon: Users },
    { value: "99.9%", label: "Uptime", icon: CheckCircle },
    { value: "2.5s", label: "Avg Booking Time", icon: Clock },
    { value: "4.9★", label: "User Rating", icon: Star }
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-gray-50 via-teal-50/30 to-amber-50/20 dark:from-gray-900 dark:via-teal-900/10 dark:to-amber-900/5">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <motion.div
          style={{ y }}
          className="absolute inset-0 opacity-30"
        >
          <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 dark:bg-teal-800 rounded-full mix-blend-multiply filter blur-xl animate-float" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-amber-200 dark:bg-amber-800 rounded-full mix-blend-multiply filter blur-xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-mint-200 dark:bg-mint-800 rounded-full mix-blend-multiply filter blur-xl animate-float" style={{ animationDelay: '4s' }} />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center px-4 py-2 bg-teal-100 dark:bg-teal-900/30 rounded-full text-teal-700 dark:text-teal-300 text-sm font-medium mb-6"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered Parking Revolution
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
              >
                Smart
                <span className="bg-gradient-to-r from-teal-600 to-amber-500 bg-clip-text text-transparent">
                  Park
                </span>
                <br />
                <span className="text-4xl lg:text-5xl">AI System</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed"
              >
                Experience the future of parking with our AI-powered 3D visualization system. 
                Find, book, and manage parking spots with intelligent recommendations and 
                seamless user experience.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              >
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(20, 184, 166, 0.3)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onGetStarted}
                  className="px-8 py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-2xl font-semibold text-lg shadow-xl hover:from-teal-600 hover:to-teal-700 transition-all flex items-center justify-center space-x-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl font-semibold text-lg shadow-xl border border-gray-200 dark:border-gray-700 hover:shadow-2xl transition-all flex items-center justify-center space-x-2"
                >
                  <Play className="w-5 h-5" />
                  <span>Watch Demo</span>
                </motion.button>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center mx-auto mb-2">
                      <stat.icon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Content - 3D Scene */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative h-96 lg:h-[500px]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-teal-400/20 to-amber-400/20 rounded-3xl backdrop-blur-sm" />
              <Hero3D />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Revolutionary Features
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Discover how our AI-powered system transforms the parking experience with 
              cutting-edge technology and intuitive design.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className={`p-8 bg-gradient-to-br from-${feature.color}-50 to-${feature.color}-100 dark:from-${feature.color}-900/20 dark:to-${feature.color}-800/10 rounded-3xl shadow-xl border border-${feature.color}-200 dark:border-${feature.color}-700`}
              >
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className={`w-16 h-16 bg-${feature.color}-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg`}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </motion.div>
                
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-teal-50 to-amber-50 dark:from-teal-900/10 dark:to-amber-900/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Simple, intelligent, and efficient - parking made easy in just three steps.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Choose Your Vehicle",
                description: "Select from your registered vehicles or add a new one. Our AI understands different vehicle types and requirements.",
                icon: Car,
                color: "teal"
              },
              {
                step: "02",
                title: "AI Finds Perfect Spot",
                description: "Our intelligent system analyzes distance, pricing, vehicle compatibility, and your preferences to recommend optimal slots.",
                icon: Brain,
                color: "amber"
              },
              {
                step: "03",
                title: "Book & Park",
                description: "Confirm your booking with secure payment, receive your QR code, and enjoy guided navigation to your spot.",
                icon: CheckCircle,
                color: "green"
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ scale: 1.05, y: -10 }}
                className="relative text-center"
              >
                <div className={`w-24 h-24 bg-gradient-to-r from-${step.color}-500 to-${step.color}-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl`}>
                  <step.icon className="w-12 h-12 text-white" />
                </div>
                
                <div className={`absolute -top-4 -right-4 w-12 h-12 bg-${step.color}-100 dark:bg-${step.color}-900/30 rounded-full flex items-center justify-center`}>
                  <span className={`text-lg font-bold text-${step.color}-600 dark:text-${step.color}-400`}>
                    {step.step}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {step.description}
                </p>

                {index < 2 && (
                  <motion.div
                    animate={{ x: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="hidden md:block absolute top-12 -right-8 text-gray-400"
                  >
                    <ArrowRight className="w-8 h-8" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-deep-teal text-white relative overflow-hidden">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-80 h-80 border border-white/10 rounded-full"
        />
        <motion.div
          animate={{ rotate: [360, 0] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-20 -left-20 w-60 h-60 border border-white/5 rounded-full"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl lg:text-6xl font-bold mb-6">
              Ready to Experience
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-mint bg-clip-text text-transparent">
                Smart Parking?
              </span>
            </h2>
            
            <p className="text-xl text-teal-100 mb-8 leading-relaxed">
              Join thousands of users who have revolutionized their parking experience 
              with our AI-powered platform.
            </p>

            <motion.button
              whileHover={{ 
                scale: 1.05, 
                boxShadow: "0 25px 50px rgba(255, 255, 255, 0.3)" 
              }}
              whileTap={{ scale: 0.95 }}
              onClick={onGetStarted}
              className="px-12 py-5 bg-white text-teal-600 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-3xl transition-all flex items-center justify-center space-x-3 mx-auto"
            >
              <span>Start Your Journey</span>
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="w-6 h-6" />
              </motion.div>
            </motion.button>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-6 text-teal-200 text-sm"
            >
              No credit card required • Free trial available • Cancel anytime
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center">
                <Car className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">SmartPark AI</h3>
            </div>
            <p className="text-gray-400 mb-6">
              Intelligent parking solutions for the modern world
            </p>
            <div className="flex justify-center space-x-8 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Contact Us</a>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-gray-500 text-sm">
                © 2025 SmartPark AI. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;