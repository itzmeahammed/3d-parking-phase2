import { ParkingSlot, Vehicle, AIRecommendation } from '../types';

export class AIRecommendationEngine {
  private static calculateDistance(
    point1: { x: number; y: number; z: number },
    point2: { x: number; y: number; z: number }
  ): number {
    return Math.sqrt(
      Math.pow(point1.x - point2.x, 2) +
      Math.pow(point1.y - point2.y, 2) +
      Math.pow(point1.z - point2.z, 2)
    );
  }

  static getRecommendations(
    availableSlots: ParkingSlot[],
    vehicle: Vehicle,
    entryPoint: { x: number; y: number; z: number },
    exitPoint: { x: number; y: number; z: number }
  ): AIRecommendation[] {
    const recommendations: AIRecommendation[] = [];

    for (const slot of availableSlots) {
      if (slot.status !== 'available') continue;

      const distanceToEntry = this.calculateDistance(slot.position, entryPoint);
      const distanceToExit = this.calculateDistance(slot.position, exitPoint);
      const averageDistance = (distanceToEntry + distanceToExit) / 2;

      let score = 100;
      const reasons: string[] = [];

      // Distance scoring (closer is better)
      const distanceScore = Math.max(0, 50 - averageDistance * 2);
      score += distanceScore;
      if (distanceScore > 30) {
        reasons.push('Close to entry/exit points');
      }

      // Vehicle type compatibility
      const vehicleSlotCompatibility = this.getVehicleSlotCompatibility(vehicle, slot);
      score += vehicleSlotCompatibility.score;
      if (vehicleSlotCompatibility.reasons.length > 0) {
        reasons.push(...vehicleSlotCompatibility.reasons);
      }

      // Level preference (lower levels are generally preferred)
      const levelBonus = Math.max(0, 20 - (slot.level - 1) * 5);
      score += levelBonus;
      if (slot.level === 1) {
        reasons.push('Ground level parking');
      }

      // Price consideration
      if (slot.price <= 8) {
        score += 10;
        reasons.push('Affordable pricing');
      }

      // Zone preference
      if (slot.zone === 'Zone A' || slot.zone === 'Zone B') {
        score += 5;
        reasons.push('Premium zone location');
      }

      // Electric vehicle charging
      if (slot.type === 'electric' && vehicle.type === 'car') {
        score += 25;
        reasons.push('Electric charging available');
      }

      recommendations.push({
        slotId: slot.id,
        score: Math.round(score),
        reasons,
        distanceToEntry: Math.round(distanceToEntry * 10) / 10,
        distanceToExit: Math.round(distanceToExit * 10) / 10,
        walkingTime: Math.round(averageDistance * 0.5) // Rough estimation in minutes
      });
    }

    // Sort by score (highest first)
    return recommendations.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  private static getVehicleSlotCompatibility(
    vehicle: Vehicle,
    slot: ParkingSlot
  ): { score: number; reasons: string[] } {
    const reasons: string[] = [];
    let score = 0;

    switch (vehicle.type) {
      case 'bike':
        if (slot.type === 'compact') {
          score += 20;
          reasons.push('Perfect size for motorcycle');
        } else if (slot.type === 'regular') {
          score += 10;
          reasons.push('Suitable for motorcycle');
        }
        break;

      case 'car':
        if (slot.type === 'regular') {
          score += 20;
          reasons.push('Perfect fit for car');
        } else if (slot.type === 'large') {
          score += 15;
          reasons.push('Spacious parking');
        } else if (slot.type === 'compact') {
          score += 5;
          reasons.push('Compact but suitable');
        }
        break;

      case 'suv':
        if (slot.type === 'large') {
          score += 25;
          reasons.push('Ideal for SUV');
        } else if (slot.type === 'regular') {
          score += 10;
          reasons.push('Standard parking available');
        }
        break;

      case 'van':
        if (slot.type === 'large') {
          score += 30;
          reasons.push('Large space for van');
        } else if (slot.type === 'regular') {
          score += 5;
          reasons.push('May be tight for van');
        }
        break;
    }

    return { score, reasons };
  }

  static predictPeakHours(): { hour: number; occupancy: number }[] {
    // Mock predictive analytics
    const hours = Array.from({ length: 24 }, (_, i) => i);
    return hours.map(hour => ({
      hour,
      occupancy: this.getPredictedOccupancy(hour)
    }));
  }

  private static getPredictedOccupancy(hour: number): number {
    // Business hours simulation
    if (hour >= 8 && hour <= 10) return 85 + Math.random() * 10; // Morning rush
    if (hour >= 12 && hour <= 14) return 75 + Math.random() * 15; // Lunch time
    if (hour >= 17 && hour <= 19) return 90 + Math.random() * 10; // Evening rush
    if (hour >= 20 || hour <= 6) return 20 + Math.random() * 20; // Night/early morning
    return 50 + Math.random() * 30; // Regular hours
  }

  static generateVoiceResponse(recommendations: AIRecommendation[]): string {
    if (recommendations.length === 0) {
      return "I'm sorry, but there are no available parking slots at the moment. Please try again later.";
    }

    const best = recommendations[0];
    const slot = best.slotId.split('-')[1];
    
    return `I found the perfect spot for you! Slot ${slot} is available with a ${best.score}% match score. ${best.reasons.slice(0, 2).join(' and ')}. It's about ${best.walkingTime} minutes walk from the entrance. Would you like me to book it for you?`;
  }
}