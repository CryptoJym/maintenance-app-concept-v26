import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { client } from '@/lib/api';
import { Home, Plus, Trash2, HelpCircle, Refrigerator, Microwave, Wind, Droplet, Shirt, WashingMachine, Sparkles, Shield, Calendar, TrendingUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface HomeData {
  address: string;
  city: string;
  state: string;
  zip_code: string;
  home_type: string;
  year_built: number;
  square_footage: number;
}

interface ApplianceData {
  category: string;
  brand: string;
  model: string;
  purchase_date: string;
  warranty_expiry: string;
}

interface VehicleData {
  make: string;
  model: string;
  year: number;
  vin: string;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

const APPLIANCE_TYPES = [
  { name: 'Refrigerator', icon: Refrigerator, brands: ['Samsung', 'LG', 'Whirlpool', 'GE', 'Frigidaire', 'KitchenAid', 'Bosch', 'Maytag', 'Electrolux', 'Sub-Zero'] },
  { name: 'Dishwasher', icon: Droplet, brands: ['Bosch', 'KitchenAid', 'Whirlpool', 'GE', 'Samsung', 'LG', 'Miele', 'Frigidaire', 'Maytag', 'Electrolux'] },
  { name: 'Washer', icon: WashingMachine, brands: ['LG', 'Samsung', 'Whirlpool', 'Maytag', 'GE', 'Electrolux', 'Bosch', 'Speed Queen', 'Kenmore', 'Amana'] },
  { name: 'Dryer', icon: Shirt, brands: ['LG', 'Samsung', 'Whirlpool', 'Maytag', 'GE', 'Electrolux', 'Bosch', 'Speed Queen', 'Kenmore', 'Amana'] },
  { name: 'Oven/Range', icon: Microwave, brands: ['GE', 'Whirlpool', 'Samsung', 'LG', 'Frigidaire', 'Bosch', 'KitchenAid', 'Maytag', 'Viking', 'Wolf'] },
  { name: 'HVAC System', icon: Wind, brands: ['Carrier', 'Trane', 'Lennox', 'Rheem', 'Goodman', 'York', 'American Standard', 'Bryant', 'Daikin', 'Mitsubishi'] },
];

const MODEL_NUMBER_GUIDES: Record<string, string> = {
  'Refrigerator': 'Look inside the fridge on the left or right wall, near the top. You may also find it on the back of the unit or inside the door frame.',
  'Dishwasher': 'Open the door and check the top edge of the door or the side panel. Some models have it on the inside of the door frame.',
  'Washer': 'Check inside the door rim, on the back panel, or under the lid. Front-loaders often have it on the door frame.',
  'Dryer': 'Look inside the door opening, on the front panel behind the door, or on the back of the unit.',
  'Oven/Range': 'Open the oven door and look on the frame, or check the drawer beneath the oven. Some models have it on the back.',
  'HVAC System': 'Check the outdoor condenser unit on a metal plate, or look inside the indoor air handler cabinet.',
};

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentApplianceIndex, setCurrentApplianceIndex] = useState(0);
  const [brandSearchOpen, setBrandSearchOpen] = useState(false);

  // Check if in demo mode
  const isDemoMode = localStorage.getItem('demo_user') !== null;

  // Home data
  const [homeData, setHomeData] = useState<HomeData>({
    address: '',
    city: '',
    state: '',
    zip_code: '',
    home_type: 'single_family',
    year_built: new Date().getFullYear(),
    square_footage: 0,
  });

  // Appliances data - initialize with all appliance types
  const [appliances, setAppliances] = useState<(ApplianceData & { type: string })[]>(
    APPLIANCE_TYPES.map(type => ({
      type: type.name,
      category: type.name,
      brand: '',
      model: '',
      purchase_date: '',
      warranty_expiry: '',
    }))
  );

  // Vehicles data
  const [vehicles, setVehicles] = useState<VehicleData[]>([
    { make: '', model: '', year: new Date().getFullYear(), vin: '' },
  ]);

  const handleHomeSubmit = async () => {
    if (!homeData.address || !homeData.city || !homeData.state || !homeData.zip_code) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all address fields',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      const fullAddress = `${homeData.address}, ${homeData.city}, ${homeData.state} ${homeData.zip_code}`;
      
      if (isDemoMode) {
        // In demo mode, save to localStorage
        const demoHomes = JSON.parse(localStorage.getItem('demo_homes') || '[]');
        demoHomes.push({
          id: 'demo-home-' + Date.now(),
          address: fullAddress,
          home_type: homeData.home_type,
          year_built: homeData.year_built,
          square_footage: homeData.square_footage,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem('demo_homes', JSON.stringify(demoHomes));
      } else {
        // Real backend mode
        await client.entities.homes.create({
          data: {
            address: fullAddress,
            home_type: homeData.home_type,
            year_built: homeData.year_built,
            square_footage: homeData.square_footage,
          },
        });
      }

      toast({
        title: 'Success',
        description: 'Home information saved',
        duration: 2000,
      });
      setStep(2);
    } catch (error: any) {
      const detail = error?.data?.detail || error?.response?.data?.detail || 'Failed to save home information';
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : JSON.stringify(detail),
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAppliancesSubmit = async () => {
    setLoading(true);
    try {
      let homeId: string;

      if (isDemoMode) {
        // Get demo home ID
        const demoHomes = JSON.parse(localStorage.getItem('demo_homes') || '[]');
        homeId = demoHomes[0]?.id;

        if (!homeId) {
          throw new Error('No home found');
        }
      } else {
        // Get real home ID
        const homes = await client.entities.homes.query({});
        homeId = homes.data.items[0]?.id;

        if (!homeId) {
          throw new Error('No home found');
        }
      }

      // Filter out appliances that have at least brand filled
      const validAppliances = appliances.filter(a => a.brand);

      if (validAppliances.length === 0) {
        toast({
          title: 'No Appliances Added',
          description: 'You can skip this step and add appliances later',
          duration: 2000,
        });
        setStep(3);
        return;
      }

      if (isDemoMode) {
        // Save to localStorage in demo mode
        const demoAppliances = JSON.parse(localStorage.getItem('demo_appliances') || '[]');
        validAppliances.forEach(appliance => {
          demoAppliances.push({
            id: 'demo-appliance-' + Date.now() + '-' + Math.random(),
            home_id: homeId,
            category: appliance.category,
            brand: appliance.brand,
            model: appliance.model || '',
            purchase_date: appliance.purchase_date || null,
            warranty_expiry: appliance.warranty_expiry || null,
            created_at: new Date().toISOString(),
          });
        });
        localStorage.setItem('demo_appliances', JSON.stringify(demoAppliances));
      } else {
        // Save to real backend
        for (const appliance of validAppliances) {
          await client.entities.appliances.create({
            data: {
              home_id: homeId,
              category: appliance.category,
              brand: appliance.brand,
              model: appliance.model || '',
              purchase_date: appliance.purchase_date || undefined,
              warranty_expiry: appliance.warranty_expiry || undefined,
            },
          });
        }
      }

      toast({
        title: 'Success',
        description: `${validAppliances.length} appliance(s) saved`,
        duration: 2000,
      });
      setStep(3);
    } catch (error: any) {
      const detail = error?.data?.detail || error?.response?.data?.detail || 'Failed to save appliances';
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : JSON.stringify(detail),
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVehiclesSubmit = async () => {
    setLoading(true);
    try {
      const validVehicles = vehicles.filter(v => v.make && v.model);

      if (isDemoMode) {
        // Save to localStorage in demo mode
        const demoVehicles = JSON.parse(localStorage.getItem('demo_vehicles') || '[]');
        validVehicles.forEach(vehicle => {
          demoVehicles.push({
            id: 'demo-vehicle-' + Date.now() + '-' + Math.random(),
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            vin: vehicle.vin,
            created_at: new Date().toISOString(),
          });
        });
        localStorage.setItem('demo_vehicles', JSON.stringify(demoVehicles));
      } else {
        // Save to real backend
        for (const vehicle of validVehicles) {
          await client.entities.vehicles.create({
            data: {
              make: vehicle.make,
              model: vehicle.model,
              year: vehicle.year,
              vin: vehicle.vin,
            },
          });
        }
      }

      if (validVehicles.length > 0) {
        toast({
          title: 'Success',
          description: 'Vehicles saved',
          duration: 2000,
        });
      }
      
      // Call onComplete to trigger auth check and redirect
      onComplete();
    } catch (error: any) {
      const detail = error?.data?.detail || error?.response?.data?.detail || 'Failed to save vehicles';
      toast({
        title: 'Error',
        description: typeof detail === 'string' ? detail : JSON.stringify(detail),
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const addVehicle = () => {
    setVehicles([...vehicles, { make: '', model: '', year: new Date().getFullYear(), vin: '' }]);
  };

  const removeVehicle = (index: number) => {
    setVehicles(vehicles.filter((_, i) => i !== index));
  };

  const currentAppliance = appliances[currentApplianceIndex];
  const currentApplianceType = APPLIANCE_TYPES.find(t => t.name === currentAppliance?.type);
  const ApplianceIcon = currentApplianceType?.icon || Refrigerator;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Home className="h-6 w-6 text-emerald-600" />
            <CardTitle>Welcome to Upkeep</CardTitle>
            {isDemoMode && (
              <span className="ml-auto text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-medium">
                🧪 Demo Mode
              </span>
            )}
          </div>
          <CardDescription>
            {step === 0 ? 'Let\'s get started' : `Let's set up your account - Step ${step} of 3`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 0 && (
            <div className="space-y-6">
              <div className="text-center space-y-4 py-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-2xl mb-4">
                  <span className="text-emerald-600 font-bold text-4xl">U</span>
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Welcome to Upkeep!</h2>
                <p className="text-lg text-gray-600 max-w-md mx-auto">
                  Maximize the value of your investments by tracking and maintaining your home, appliances, and vehicles
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card className="p-4 bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Smart Tracking</h3>
                    <p className="text-sm text-gray-600">Track all your assets in one place</p>
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-blue-50 to-white border-blue-200">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Maintenance Reminders</h3>
                    <p className="text-sm text-gray-600">Never miss important upkeep tasks</p>
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-purple-50 to-white border-purple-200">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Shield className="h-6 w-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Warranty Protection</h3>
                    <p className="text-sm text-gray-600">Track warranties and coverage</p>
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-amber-50 to-white border-amber-200">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-amber-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Increase Value</h3>
                    <p className="text-sm text-gray-600">Extend asset life and save money</p>
                  </div>
                </Card>
              </div>

              <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                <p className="text-sm text-emerald-900 text-center">
                  <strong>Quick Setup:</strong> We'll ask you about your home, appliances, and vehicles. This takes just 3-5 minutes!
                </p>
              </div>

              <Button onClick={() => setStep(1)} className="w-full" size="lg">
                Get Started
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Tell us about your home</h3>
              
              <div className="space-y-2">
                <Label htmlFor="address">Street Address *</Label>
                <Input
                  id="address"
                  placeholder="123 Main Street"
                  value={homeData.address}
                  onChange={(e) => setHomeData({ ...homeData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="San Francisco"
                    value={homeData.city}
                    onChange={(e) => setHomeData({ ...homeData, city: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State *</Label>
                  <Select
                    value={homeData.state}
                    onValueChange={(value) => setHomeData({ ...homeData, state: value })}
                  >
                    <SelectTrigger id="state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {US_STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="zip">ZIP Code *</Label>
                <Input
                  id="zip"
                  placeholder="94102"
                  value={homeData.zip_code}
                  onChange={(e) => setHomeData({ ...homeData, zip_code: e.target.value })}
                  maxLength={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="home_type">Home Type</Label>
                <Select
                  value={homeData.home_type}
                  onValueChange={(value) => setHomeData({ ...homeData, home_type: value })}
                >
                  <SelectTrigger id="home_type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single_family">Single Family</SelectItem>
                    <SelectItem value="townhouse">Townhouse</SelectItem>
                    <SelectItem value="condo">Condo</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year_built">Year Built</Label>
                  <Input
                    id="year_built"
                    type="number"
                    value={homeData.year_built}
                    onChange={(e) => setHomeData({ ...homeData, year_built: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="square_footage">Square Footage</Label>
                  <Input
                    id="square_footage"
                    type="number"
                    value={homeData.square_footage || ''}
                    onChange={(e) => setHomeData({ ...homeData, square_footage: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(0)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleHomeSubmit} disabled={loading} className="flex-1">
                  {loading ? 'Saving...' : 'Continue'}
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center space-y-2 pb-4 border-b">
                <p className="text-emerald-600 font-medium text-lg">
                  Let's maximize the value of your investments
                </p>
                <p className="text-sm text-muted-foreground">
                  Track your appliances to extend their life and protect your home
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Add Your Appliances</h3>
                  <span className="text-sm text-muted-foreground">
                    {currentApplianceIndex + 1} of {appliances.length}
                  </span>
                </div>

                <Card className="p-6 bg-gradient-to-br from-emerald-50 to-white">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-emerald-100 rounded-lg flex items-center justify-center">
                        <ApplianceIcon className="h-8 w-8 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="text-xl font-semibold">{currentAppliance?.type}</h4>
                        <p className="text-sm text-muted-foreground">Fill in the details below</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Brand *</Label>
                        <Popover open={brandSearchOpen} onOpenChange={setBrandSearchOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between"
                            >
                              {currentAppliance?.brand || "Select or type brand..."}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                            <Command>
                              <CommandInput 
                                placeholder="Search brand..." 
                                onValueChange={(value) => {
                                  const newAppliances = [...appliances];
                                  newAppliances[currentApplianceIndex].brand = value;
                                  setAppliances(newAppliances);
                                }}
                              />
                              <CommandList>
                                <CommandEmpty>Type to add custom brand</CommandEmpty>
                                <CommandGroup>
                                  {currentApplianceType?.brands.map((brand) => (
                                    <CommandItem
                                      key={brand}
                                      value={brand}
                                      onSelect={() => {
                                        const newAppliances = [...appliances];
                                        newAppliances[currentApplianceIndex].brand = brand;
                                        setAppliances(newAppliances);
                                        setBrandSearchOpen(false);
                                      }}
                                    >
                                      {brand}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label>Model Number</Label>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-5 w-5 p-0">
                                <HelpCircle className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Where to Find Your Model Number</DialogTitle>
                                <DialogDescription className="pt-4">
                                  <div className="space-y-3">
                                    <p className="font-medium text-foreground">{currentAppliance?.type}</p>
                                    <p className="text-sm">{MODEL_NUMBER_GUIDES[currentAppliance?.type || '']}</p>
                                    <div className="bg-emerald-50 p-3 rounded-lg mt-4">
                                      <p className="text-sm font-medium text-emerald-900">Pro Tip:</p>
                                      <p className="text-sm text-emerald-800">The model number is usually on a sticker or metal plate. It may include letters and numbers like "ABC-123" or "Model: XYZ456".</p>
                                    </div>
                                  </div>
                                </DialogDescription>
                              </DialogHeader>
                            </DialogContent>
                          </Dialog>
                        </div>
                        <Input
                          placeholder="e.g., RF28R7351SR"
                          value={currentAppliance?.model || ''}
                          onChange={(e) => {
                            const newAppliances = [...appliances];
                            newAppliances[currentApplianceIndex].model = e.target.value;
                            setAppliances(newAppliances);
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Purchase Date (Optional)</Label>
                        <Input
                          type="date"
                          value={currentAppliance?.purchase_date || ''}
                          onChange={(e) => {
                            const newAppliances = [...appliances];
                            newAppliances[currentApplianceIndex].purchase_date = e.target.value;
                            setAppliances(newAppliances);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>

                <div className="flex gap-2">
                  {currentApplianceIndex > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => setCurrentApplianceIndex(currentApplianceIndex - 1)}
                      className="flex-1"
                    >
                      Previous
                    </Button>
                  )}
                  {currentApplianceIndex < appliances.length - 1 ? (
                    <Button
                      onClick={() => setCurrentApplianceIndex(currentApplianceIndex + 1)}
                      className="flex-1"
                    >
                      Next Appliance
                    </Button>
                  ) : (
                    <Button
                      onClick={() => setCurrentApplianceIndex(currentApplianceIndex + 1)}
                      className="flex-1"
                      variant="outline"
                    >
                      Skip This One
                    </Button>
                  )}
                </div>

                {currentApplianceIndex === appliances.length - 1 && (
                  <div className="flex gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                      Back
                    </Button>
                    <Button onClick={handleAppliancesSubmit} disabled={loading} className="flex-1">
                      {loading ? 'Saving...' : 'Continue to Vehicles'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Add Your Vehicles</h3>
              <p className="text-sm text-muted-foreground">Track maintenance for your cars</p>
              
              {vehicles.map((vehicle, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Vehicle {index + 1}</h4>
                      {vehicles.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVehicle(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Make</Label>
                        <Input
                          placeholder="Toyota"
                          value={vehicle.make}
                          onChange={(e) => {
                            const newVehicles = [...vehicles];
                            newVehicles[index].make = e.target.value;
                            setVehicles(newVehicles);
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Model</Label>
                        <Input
                          placeholder="Camry"
                          value={vehicle.model}
                          onChange={(e) => {
                            const newVehicles = [...vehicles];
                            newVehicles[index].model = e.target.value;
                            setVehicles(newVehicles);
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Year</Label>
                        <Input
                          type="number"
                          value={vehicle.year}
                          onChange={(e) => {
                            const newVehicles = [...vehicles];
                            newVehicles[index].year = parseInt(e.target.value);
                            setVehicles(newVehicles);
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>VIN (Optional)</Label>
                        <Input
                          placeholder="1HGBH41JXMN109186"
                          value={vehicle.vin}
                          onChange={(e) => {
                            const newVehicles = [...vehicles];
                            newVehicles[index].vin = e.target.value;
                            setVehicles(newVehicles);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

              <Button variant="outline" onClick={addVehicle} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Another Vehicle
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleVehiclesSubmit} disabled={loading} className="flex-1">
                  {loading ? 'Saving...' : 'Complete Setup'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}