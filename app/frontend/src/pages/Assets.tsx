import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../lib/api';
import MobileLayout from '../components/MobileLayout';
import DiscoverAssets from '../components/DiscoverAssets';
import { Plus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

const APPLIANCE_CATEGORIES = [
  'Refrigerator',
  'Dishwasher',
  'Washer',
  'Dryer',
  'Oven/Range',
  'HVAC System',
  'Water Heater',
  'Microwave',
  'Garbage Disposal',
  'Other'
];

export default function Assets() {
  const [appliances, setAppliances] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'vehicles'>('home');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [showDiscoverSection, setShowDiscoverSection] = useState(true);
  const { toast } = useToast();

  // Check if in demo mode
  const isDemoMode = localStorage.getItem('demo_user') !== null;

  const [newAppliance, setNewAppliance] = useState({
    category: '',
    brand: '',
    model: '',
    purchase_date: '',
    warranty_expiry: ''
  });

  const [newVehicle, setNewVehicle] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    vin: ''
  });

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      if (isDemoMode) {
        // Load from localStorage in demo mode
        const demoAppliances = JSON.parse(localStorage.getItem('demo_appliances') || '[]');
        const demoVehicles = JSON.parse(localStorage.getItem('demo_vehicles') || '[]');
        setAppliances(demoAppliances);
        setVehicles(demoVehicles);
        
        if (demoAppliances.length > 0 || demoVehicles.length > 0) {
          setShowDiscoverSection(false);
        }
      } else {
        // Load from backend
        const [appliancesRes, vehiclesRes] = await Promise.all([
          client.entities.appliances.query({ query: {}, limit: 100 }),
          client.entities.vehicles.query({ query: {}, limit: 100 })
        ]);
        setAppliances(appliancesRes.data.items);
        setVehicles(vehiclesRes.data.items);
        
        if (appliancesRes.data.items.length > 0 || vehiclesRes.data.items.length > 0) {
          setShowDiscoverSection(false);
        }
      }
    } catch (error) {
      console.error('Failed to load assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppliance = async () => {
    if (!newAppliance.category || !newAppliance.brand) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in category and brand',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    setAddLoading(true);
    try {
      if (isDemoMode) {
        // Save to localStorage in demo mode
        const demoHomes = JSON.parse(localStorage.getItem('demo_homes') || '[]');
        const homeId = demoHomes[0]?.id;

        if (!homeId) {
          throw new Error('No home found. Please complete onboarding first.');
        }

        const demoAppliances = JSON.parse(localStorage.getItem('demo_appliances') || '[]');
        demoAppliances.push({
          id: 'demo-appliance-' + Date.now() + '-' + Math.random(),
          home_id: homeId,
          category: newAppliance.category,
          brand: newAppliance.brand,
          model: newAppliance.model || '',
          purchase_date: newAppliance.purchase_date || null,
          warranty_expiry: newAppliance.warranty_expiry || null,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem('demo_appliances', JSON.stringify(demoAppliances));
      } else {
        // Save to backend
        const homes = await client.entities.homes.query({});
        const homeId = homes.data.items[0]?.id;

        if (!homeId) {
          throw new Error('No home found. Please complete onboarding first.');
        }

        await client.entities.appliances.create({
          data: {
            home_id: homeId,
            category: newAppliance.category,
            brand: newAppliance.brand,
            model: newAppliance.model || '',
            purchase_date: newAppliance.purchase_date || undefined,
            warranty_expiry: newAppliance.warranty_expiry || undefined,
          },
        });
      }

      toast({
        title: 'Success',
        description: 'Appliance added successfully',
        duration: 2000,
      });

      setNewAppliance({
        category: '',
        brand: '',
        model: '',
        purchase_date: '',
        warranty_expiry: ''
      });

      setAddDialogOpen(false);
      loadAssets();
    } catch (error: any) {
      const detail = error?.data?.detail || error?.response?.data?.detail || 'Failed to add appliance';
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : JSON.stringify(detail),
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setAddLoading(false);
    }
  };

  const handleAddVehicle = async () => {
    if (!newVehicle.make || !newVehicle.model) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in make and model',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    setAddLoading(true);
    try {
      if (isDemoMode) {
        // Save to localStorage in demo mode
        const demoVehicles = JSON.parse(localStorage.getItem('demo_vehicles') || '[]');
        demoVehicles.push({
          id: 'demo-vehicle-' + Date.now() + '-' + Math.random(),
          make: newVehicle.make,
          model: newVehicle.model,
          year: newVehicle.year,
          vin: newVehicle.vin,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem('demo_vehicles', JSON.stringify(demoVehicles));
      } else {
        // Save to backend
        await client.entities.vehicles.create({
          data: {
            make: newVehicle.make,
            model: newVehicle.model,
            year: newVehicle.year,
            vin: newVehicle.vin,
          },
        });
      }

      toast({
        title: 'Success',
        description: 'Vehicle added successfully',
        duration: 2000,
      });

      setNewVehicle({
        make: '',
        model: '',
        year: new Date().getFullYear(),
        vin: ''
      });

      setAddDialogOpen(false);
      loadAssets();
    } catch (error: any) {
      const detail = error?.data?.detail || error?.response?.data?.detail || 'Failed to add vehicle';
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : JSON.stringify(detail),
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setAddLoading(false);
    }
  };

  if (loading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </MobileLayout>
    );
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'HVAC': '❄️',
      'HVAC System': '❄️',
      'Water Heater': '💧',
      'Dishwasher': '🍽️',
      'Washer': '👕',
      'Dryer': '🌀',
      'Refrigerator': '🧊',
      'Solar Panels': '☀️',
      'Roofing': '🏠',
      'Oven/Range': '🔥',
      'Microwave': '📻',
      'Garbage Disposal': '🗑️'
    };
    return icons[category] || '🔧';
  };

  const hasAssets = appliances.length > 0 || vehicles.length > 0;

  return (
    <MobileLayout>
      <div className="space-y-5">
        {/* Mobile-Optimized Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Assets</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your home and vehicles</p>
        </div>

        {/* Discover Assets Section */}
        {showDiscoverSection && (
          <div className="mb-6">
            <DiscoverAssets onAddAsset={() => setAddDialogOpen(true)} />
            {hasAssets && (
              <button
                onClick={() => setShowDiscoverSection(false)}
                className="mt-4 text-sm text-gray-500 hover:text-gray-700 underline w-full text-center py-2"
              >
                Hide discovery section
              </button>
            )}
          </div>
        )}

        {!showDiscoverSection && hasAssets && (
          <button
            onClick={() => setShowDiscoverSection(true)}
            className="mb-4 text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <span>✨</span>
            <span>Discover more assets you can track</span>
          </button>
        )}

        {/* Mobile-Optimized Tabs */}
        <div className="flex gap-2 border-b border-gray-200 -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => setActiveTab('home')}
            className={`pb-3 px-3 font-semibold transition-colors text-sm flex-1 ${
              activeTab === 'home'
                ? 'text-emerald-600 border-b-2 border-emerald-600'
                : 'text-gray-600'
            }`}
          >
            🏠 Home ({appliances.length})
          </button>
          <button
            onClick={() => setActiveTab('vehicles')}
            className={`pb-3 px-3 font-semibold transition-colors text-sm flex-1 ${
              activeTab === 'vehicles'
                ? 'text-emerald-600 border-b-2 border-emerald-600'
                : 'text-gray-600'
            }`}
          >
            🚗 Vehicles ({vehicles.length})
          </button>
        </div>

        {/* Home & Appliances - Mobile Optimized */}
        {activeTab === 'home' && (
          <div className="space-y-3">
            {appliances.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-3">🏠</div>
                <p className="text-gray-500 text-sm">No appliances added yet</p>
                <Button
                  onClick={() => setAddDialogOpen(true)}
                  className="mt-4 bg-emerald-600 hover:bg-emerald-700"
                >
                  Add Your First Appliance
                </Button>
              </div>
            ) : (
              appliances.map(appliance => (
                <Link
                  key={appliance.id}
                  to={`/assets/appliance/${appliance.id}`}
                  className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow border border-gray-200 block active:scale-98"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl flex-shrink-0">{getCategoryIcon(appliance.category)}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-gray-900 mb-1">{appliance.category}</h3>
                      {appliance.brand && (
                        <p className="text-sm text-gray-600 truncate">
                          {appliance.brand} {appliance.model}
                        </p>
                      )}
                      {appliance.purchase_date && (
                        <p className="text-xs text-gray-500 mt-1">
                          Purchased: {new Date(appliance.purchase_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Vehicles - Mobile Optimized */}
        {activeTab === 'vehicles' && (
          <div className="space-y-3">
            {vehicles.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-3">🚗</div>
                <p className="text-gray-500 text-sm">No vehicles added yet</p>
                <Button
                  onClick={() => setAddDialogOpen(true)}
                  className="mt-4 bg-emerald-600 hover:bg-emerald-700"
                >
                  Add Your First Vehicle
                </Button>
              </div>
            ) : (
              vehicles.map(vehicle => (
                <Link
                  key={vehicle.id}
                  to={`/assets/vehicle/${vehicle.id}`}
                  className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow border border-gray-200 block active:scale-98"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl flex-shrink-0">🚗</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-gray-900 mb-1">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h3>
                      {vehicle.mileage && (
                        <p className="text-sm text-gray-600">
                          {vehicle.mileage.toLocaleString()} miles
                        </p>
                      )}
                      {vehicle.vin && (
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          VIN: {vehicle.vin}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>

      {/* Floating Add Button - Optimized for Mobile */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-20 right-4 h-16 w-16 rounded-xl shadow-lg bg-emerald-600 hover:bg-emerald-700 z-40 p-0 active:scale-95 transition-transform"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Add New Asset</DialogTitle>
            <DialogDescription className="text-sm">
              Add a new appliance or vehicle to track its maintenance
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="appliance" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-11">
              <TabsTrigger value="appliance" className="text-sm">
                🏠 Appliance
              </TabsTrigger>
              <TabsTrigger value="vehicle" className="text-sm">
                🚗 Vehicle
              </TabsTrigger>
            </TabsList>

            <TabsContent value="appliance" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-semibold">Category *</Label>
                <Select
                  value={newAppliance.category}
                  onValueChange={(value) => setNewAppliance({ ...newAppliance, category: value })}
                >
                  <SelectTrigger id="category" className="h-12">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {APPLIANCE_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category} className="py-3">
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand" className="text-sm font-semibold">Brand *</Label>
                <Input
                  id="brand"
                  placeholder="e.g., Samsung, LG, Whirlpool"
                  value={newAppliance.brand}
                  onChange={(e) => setNewAppliance({ ...newAppliance, brand: e.target.value })}
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model" className="text-sm font-semibold">Model Number</Label>
                <Input
                  id="model"
                  placeholder="e.g., RF28R7351SR"
                  value={newAppliance.model}
                  onChange={(e) => setNewAppliance({ ...newAppliance, model: e.target.value })}
                  className="h-12"
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="purchase_date" className="text-sm font-semibold">Purchase Date</Label>
                  <Input
                    id="purchase_date"
                    type="date"
                    value={newAppliance.purchase_date}
                    onChange={(e) => setNewAppliance({ ...newAppliance, purchase_date: e.target.value })}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="warranty_expiry" className="text-sm font-semibold">Warranty Expiry</Label>
                  <Input
                    id="warranty_expiry"
                    type="date"
                    value={newAppliance.warranty_expiry}
                    onChange={(e) => setNewAppliance({ ...newAppliance, warranty_expiry: e.target.value })}
                    className="h-12"
                  />
                </div>
              </div>

              <Button
                onClick={handleAddAppliance}
                disabled={addLoading}
                className="w-full h-12 text-base font-semibold mt-2"
              >
                {addLoading ? 'Adding...' : 'Add Appliance'}
              </Button>
            </TabsContent>

            <TabsContent value="vehicle" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="make" className="text-sm font-semibold">Make *</Label>
                  <Input
                    id="make"
                    placeholder="e.g., Toyota"
                    value={newVehicle.make}
                    onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vmodel" className="text-sm font-semibold">Model *</Label>
                  <Input
                    id="vmodel"
                    placeholder="e.g., Camry"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="year" className="text-sm font-semibold">Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={newVehicle.year}
                  onChange={(e) => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })}
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vin" className="text-sm font-semibold">VIN (Optional)</Label>
                <Input
                  id="vin"
                  placeholder="e.g., 1HGBH41JXMN109186"
                  value={newVehicle.vin}
                  onChange={(e) => setNewVehicle({ ...newVehicle, vin: e.target.value })}
                  className="h-12"
                />
              </div>

              <Button
                onClick={handleAddVehicle}
                disabled={addLoading}
                className="w-full h-12 text-base font-semibold mt-2"
              >
                {addLoading ? 'Adding...' : 'Add Vehicle'}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}