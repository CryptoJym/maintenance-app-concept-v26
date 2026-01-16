import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import MobileLayout from '../components/MobileLayout';

interface CalendarConnection {
  id: string;
  provider: 'google' | 'apple' | 'outlook';
  email: string;
  connected_at: string;
}

export default function CalendarIntegration() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [connections, setConnections] = useState<CalendarConnection[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = () => {
    // Load from localStorage for now
    const saved = localStorage.getItem('calendar_connections');
    if (saved) {
      setConnections(JSON.parse(saved));
    }
  };

  const handleConnect = async (provider: 'google' | 'apple' | 'outlook') => {
    setLoading(true);
    
    try {
      // Simulate OAuth flow - in production, this would redirect to OAuth provider
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newConnection: CalendarConnection = {
        id: Date.now().toString(),
        provider,
        email: `user@${provider}.com`,
        connected_at: new Date().toISOString()
      };
      
      const updatedConnections = [...connections, newConnection];
      setConnections(updatedConnections);
      localStorage.setItem('calendar_connections', JSON.stringify(updatedConnections));
      
      toast({
        title: 'Calendar Connected',
        description: `Successfully connected your ${provider.charAt(0).toUpperCase() + provider.slice(1)} calendar.`,
      });
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect calendar. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = (id: string) => {
    const updatedConnections = connections.filter(c => c.id !== id);
    setConnections(updatedConnections);
    localStorage.setItem('calendar_connections', JSON.stringify(updatedConnections));
    
    toast({
      title: 'Calendar Disconnected',
      description: 'Calendar has been disconnected successfully.',
    });
  };

  const calendarProviders = [
    {
      id: 'google',
      name: 'Google Calendar',
      icon: '📅',
      color: 'bg-blue-500',
      description: 'Sync with your Google Calendar'
    },
    {
      id: 'apple',
      name: 'Apple Calendar',
      icon: '🍎',
      color: 'bg-gray-800',
      description: 'Sync with iCloud Calendar'
    },
    {
      id: 'outlook',
      name: 'Outlook Calendar',
      icon: '📧',
      color: 'bg-blue-600',
      description: 'Sync with Microsoft Outlook'
    }
  ];

  const isConnected = (provider: string) => {
    return connections.some(c => c.provider === provider);
  };

  const getConnection = (provider: string) => {
    return connections.find(c => c.provider === provider);
  };

  return (
    <MobileLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/settings')}
            className="touch-manipulation"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Calendar Integration</h1>
            <p className="text-sm text-gray-600">Connect your calendars to sync maintenance tasks</p>
          </div>
        </div>

        {/* Info Card */}
        <Card className="p-4 mb-6 bg-emerald-50 border-emerald-200">
          <div className="flex gap-3">
            <Calendar className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-emerald-900 mb-1">Why Connect Your Calendar?</h3>
              <ul className="text-sm text-emerald-800 space-y-1">
                <li>• Automatically sync maintenance tasks to your calendar</li>
                <li>• Get reminders on your preferred calendar app</li>
                <li>• View all your tasks alongside other events</li>
                <li>• Never miss important maintenance deadlines</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Calendar Providers */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Available Calendars</h2>
          
          {calendarProviders.map((provider) => {
            const connected = isConnected(provider.id);
            const connection = getConnection(provider.id);
            
            return (
              <Card key={provider.id} className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 ${provider.color} rounded-xl flex items-center justify-center text-2xl flex-shrink-0`}>
                    {provider.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                      {connected && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                          <Check className="h-3 w-3" />
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{provider.description}</p>
                    
                    {connected && connection && (
                      <p className="text-xs text-gray-500 mb-3">
                        Connected as {connection.email}
                      </p>
                    )}
                    
                    <div className="flex gap-2">
                      {!connected ? (
                        <Button
                          onClick={() => handleConnect(provider.id as any)}
                          disabled={loading}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white touch-manipulation"
                          size="sm"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleDisconnect(connection!.id)}
                          variant="outline"
                          className="touch-manipulation"
                          size="sm"
                        >
                          Disconnect
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Sync Settings */}
        {connections.length > 0 && (
          <Card className="p-4 mt-6">
            <h3 className="font-semibold text-gray-900 mb-3">Sync Settings</h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Sync upcoming tasks</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Sync completed tasks</span>
                <input
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Two-way sync (update from calendar)</span>
                <input
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
              </label>
            </div>
          </Card>
        )}
      </div>
    </MobileLayout>
  );
}