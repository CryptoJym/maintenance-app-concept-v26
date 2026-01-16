import { useEffect, useState } from 'react';
import MobileLayout from '../components/MobileLayout';
import { client } from '../lib/api';
import { Search, Wrench, Phone, Mail, MapPin, Star, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function ServiceProviders() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      const providersRes = await client.entities.service_providers.query({
        query: {},
        limit: 100
      });
      setProviders(providersRes.data.items);
    } catch (error) {
      console.error('Failed to load providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProviders = providers.filter(provider =>
    provider.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    provider.service_type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="space-y-5">
        {/* Mobile-Optimized Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Service Providers</h1>
          <p className="text-sm text-gray-600 mt-1">Find trusted professionals</p>
        </div>

        {/* Mobile-Optimized Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search providers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 text-base"
          />
        </div>

        {/* Provider List - Mobile Optimized */}
        <div className="space-y-3">
          {filteredProviders.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
              <Wrench className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-500">
                {searchQuery ? 'No providers found' : 'No providers available'}
              </p>
            </div>
          ) : (
            filteredProviders.map((provider) => (
              <div
                key={provider.id}
                className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Wrench className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 text-base mb-1 line-clamp-1">
                      {provider.name}
                    </h3>
                    {provider.service_type && (
                      <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {provider.service_type}
                      </span>
                    )}
                  </div>
                  {provider.rating && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-semibold text-gray-900">{provider.rating}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  {provider.phone && (
                    <a
                      href={`tel:${provider.phone}`}
                      className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 active:scale-98 transition-transform"
                    >
                      <Phone className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{provider.phone}</span>
                    </a>
                  )}
                  {provider.email && (
                    <a
                      href={`mailto:${provider.email}`}
                      className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 active:scale-98 transition-transform"
                    >
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{provider.email}</span>
                    </a>
                  )}
                  {provider.address && (
                    <div className="flex items-start gap-2 text-gray-600">
                      <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{provider.address}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </MobileLayout>
  );
}