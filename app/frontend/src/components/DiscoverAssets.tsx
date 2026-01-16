import { useState } from 'react';
import { X, Lightbulb, Home, Wrench, Leaf, Zap, Car, Droplet, Wind, Sun, Shield, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface AssetCategory {
  icon: React.ReactNode;
  title: string;
  description: string;
  examples: string[];
  benefit: string;
  color: string;
  bgColor: string;
}

const assetCategories: AssetCategory[] = [
  {
    icon: <Home className="h-7 w-7" />,
    title: 'Major Appliances',
    description: 'Track your essential home appliances',
    examples: ['Refrigerator', 'Dishwasher', 'Washer & Dryer', 'Oven/Range', 'Microwave'],
    benefit: 'Never miss warranty expiration dates and schedule preventive maintenance',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50'
  },
  {
    icon: <Wind className="h-7 w-7" />,
    title: 'HVAC & Climate',
    description: 'Maintain comfortable indoor climate',
    examples: ['Central AC', 'Furnace', 'Heat Pump', 'Humidifier', 'Air Purifier'],
    benefit: 'Extend system lifespan and reduce energy costs with regular filter changes',
    color: 'text-cyan-700',
    bgColor: 'bg-cyan-50'
  },
  {
    icon: <Droplet className="h-7 w-7" />,
    title: 'Plumbing & Water',
    description: 'Keep your water systems running smoothly',
    examples: ['Water Heater', 'Sump Pump', 'Well Pump', 'Water Softener', 'Septic System'],
    benefit: 'Prevent costly water damage and ensure clean, safe water supply',
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50'
  },
  {
    icon: <Zap className="h-7 w-7" />,
    title: 'Smart Home & Electronics',
    description: 'Manage your connected devices',
    examples: ['Smart Thermostat', 'Security System', 'Doorbell Camera', 'Smart Locks', 'Home Network'],
    benefit: 'Track warranties and firmware updates for your smart home ecosystem',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50'
  },
  {
    icon: <Car className="h-7 w-7" />,
    title: 'Vehicles',
    description: 'Maintain all your vehicles',
    examples: ['Cars', 'Motorcycles', 'RVs', 'Boats', 'ATVs'],
    benefit: 'Track mileage, oil changes, and service schedules to maximize vehicle life',
    color: 'text-red-700',
    bgColor: 'bg-red-50'
  },
  {
    icon: <Leaf className="h-7 w-7" />,
    title: 'Outdoor & Lawn',
    description: 'Care for your outdoor equipment',
    examples: ['Lawn Mower', 'Snow Blower', 'Leaf Blower', 'Pressure Washer', 'Grill'],
    benefit: 'Keep seasonal equipment ready when you need it most',
    color: 'text-green-700',
    bgColor: 'bg-green-50'
  },
  {
    icon: <Sun className="h-7 w-7" />,
    title: 'Energy & Sustainability',
    description: 'Monitor your green investments',
    examples: ['Solar Panels', 'Battery Storage', 'EV Charger', 'Generator', 'Wind Turbine'],
    benefit: 'Maximize ROI and track performance of renewable energy systems',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-50'
  },
  {
    icon: <Shield className="h-7 w-7" />,
    title: 'Safety & Security',
    description: 'Protect your home and family',
    examples: ['Smoke Detectors', 'CO Detectors', 'Fire Extinguisher', 'Radon Detector', 'Backup Generator'],
    benefit: 'Stay compliant with safety regulations and ensure family protection',
    color: 'text-orange-700',
    bgColor: 'bg-orange-50'
  },
  {
    icon: <Wrench className="h-7 w-7" />,
    title: 'Home Systems',
    description: 'Track major home infrastructure',
    examples: ['Roof', 'Gutters', 'Foundation', 'Deck/Patio', 'Driveway'],
    benefit: 'Plan for major expenses and catch issues before they become costly',
    color: 'text-gray-700',
    bgColor: 'bg-gray-50'
  }
];

interface DiscoverAssetsProps {
  onAddAsset: () => void;
}

export default function DiscoverAssets({ onAddAsset }: DiscoverAssetsProps) {
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | null>(null);

  return (
    <>
      {/* Mobile-Optimized Discovery Section */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 border-2 border-emerald-200 shadow-sm">
        <div className="flex items-start gap-3 mb-5">
          <div className="bg-emerald-600 rounded-full p-2.5 flex-shrink-0">
            <Lightbulb className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 mb-1.5">
              Discover What You Can Track
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Upkeep helps you manage everything in your home and garage. Tap any category to explore!
            </p>
          </div>
        </div>

        {/* Mobile-First: Vertical Stack with Larger Touch Targets */}
        <div className="space-y-3 mb-5">
          {assetCategories.map((category, index) => (
            <button
              key={index}
              onClick={() => setSelectedCategory(category)}
              className={`${category.bgColor} rounded-xl p-4 border-2 border-gray-200 hover:shadow-md transition-all text-left w-full active:scale-98`}
            >
              <div className="flex items-center gap-3">
                <div className={`${category.color} flex-shrink-0`}>
                  {category.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold text-base mb-0.5 ${category.color}`}>
                    {category.title}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-1">
                    {category.description}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>

        {/* Mobile CTA */}
        <Button
          onClick={onAddAsset}
          size="lg"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12 text-base font-semibold"
        >
          Discover More Assets
        </Button>
      </div>

      {/* Mobile-Optimized Category Detail Modal */}
      <Dialog open={selectedCategory !== null} onOpenChange={() => setSelectedCategory(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl pr-8">
              <span className={selectedCategory?.color}>
                {selectedCategory?.icon}
              </span>
              <span className="line-clamp-2">{selectedCategory?.title}</span>
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed pt-1">
              {selectedCategory?.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Why Track This - Mobile Optimized */}
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1.5 text-sm">Why Track This?</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{selectedCategory?.benefit}</p>
                </div>
              </div>
            </div>

            {/* Examples - Mobile Optimized */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 text-sm">What You Can Add:</h4>
              <div className="space-y-2">
                {selectedCategory?.examples.map((example, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-gray-50 rounded-lg p-3.5 border border-gray-200"
                  >
                    <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0"></div>
                    <span className="text-sm font-medium text-gray-700">{example}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile CTA Buttons */}
            <div className="space-y-2.5 pt-2">
              <Button
                onClick={() => {
                  setSelectedCategory(null);
                  onAddAsset();
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-base font-semibold"
              >
                Add This Type of Asset
              </Button>
              <Button
                onClick={() => setSelectedCategory(null)}
                variant="outline"
                className="w-full h-12 text-base font-semibold"
              >
                Browse More Categories
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}