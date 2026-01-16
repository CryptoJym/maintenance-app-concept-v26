import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { client } from '../lib/api';
import Layout from '../components/Layout';
import { useToast } from '../hooks/use-toast';

export default function AssetDetail() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [asset, setAsset] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  useEffect(() => {
    loadAssetDetails();
  }, [type, id]);

  const loadAssetDetails = async () => {
    try {
      if (type === 'appliance') {
        const response = await client.entities.appliances.get({ id: parseInt(id!) });
        setAsset(response.data);
      } else if (type === 'vehicle') {
        const response = await client.entities.vehicles.get({ id: parseInt(id!) });
        setAsset(response.data);
      }

      // Load related tasks
      const tasksResponse = await client.entities.user_task_schedules.query({
        query: { asset_type: type, asset_id: parseInt(id!) },
        limit: 50
      });
      setTasks(tasksResponse.data.items);
    } catch (error) {
      console.error('Failed to load asset:', error);
      toast({
        title: 'Error',
        description: 'Failed to load asset details',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (docType: 'warranty' | 'manual', file: File) => {
    setUploadingDoc(true);
    try {
      // Get upload URL
      const objectKey = `${type}/${id}/${docType}_${file.name}`;
      const uploadUrlResponse = await client.apiCall.invoke({
        url: '/api/v1/storage/upload-url',
        method: 'POST',
        data: {
          bucket_name: 'upkeep-documents',
          object_key: objectKey
        }
      });

      // Upload file
      await fetch(uploadUrlResponse.data.upload_url, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type
        }
      });

      // Update asset with document key
      const updateData = docType === 'warranty' 
        ? { warranty_document_key: objectKey }
        : { manual_document_key: objectKey };

      if (type === 'appliance') {
        await client.entities.appliances.update({
          id: parseInt(id!),
          data: updateData
        });
      }

      toast({
        title: 'Success',
        description: `${docType === 'warranty' ? 'Warranty' : 'Manual'} uploaded successfully`
      });

      loadAssetDetails();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.data?.detail || error?.response?.data?.detail || error.message || 'Failed to upload document',
        variant: 'destructive'
      });
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDownloadDocument = async (docKey: string, docType: string) => {
    try {
      const downloadUrlResponse = await client.apiCall.invoke({
        url: '/api/v1/storage/download-url',
        method: 'POST',
        data: {
          bucket_name: 'upkeep-documents',
          object_key: docKey
        }
      });

      window.open(downloadUrlResponse.data.download_url, '_blank');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.data?.detail || error?.response?.data?.detail || error.message || 'Failed to download document',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </Layout>
    );
  }

  if (!asset) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-500">Asset not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate('/assets')}
              className="text-emerald-600 hover:text-emerald-700 font-medium mb-2 flex items-center"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Assets
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {type === 'appliance' ? asset.category : `${asset.year} ${asset.make} ${asset.model}`}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Asset Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
              <div className="grid grid-cols-2 gap-4">
                {type === 'appliance' ? (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Category</p>
                      <p className="font-medium text-gray-900">{asset.category}</p>
                    </div>
                    {asset.brand && (
                      <div>
                        <p className="text-sm text-gray-600">Brand</p>
                        <p className="font-medium text-gray-900">{asset.brand}</p>
                      </div>
                    )}
                    {asset.model && (
                      <div>
                        <p className="text-sm text-gray-600">Model</p>
                        <p className="font-medium text-gray-900">{asset.model}</p>
                      </div>
                    )}
                    {asset.purchase_date && (
                      <div>
                        <p className="text-sm text-gray-600">Purchase Date</p>
                        <p className="font-medium text-gray-900">
                          {new Date(asset.purchase_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {asset.warranty_expiry && (
                      <div>
                        <p className="text-sm text-gray-600">Warranty Expiry</p>
                        <p className="font-medium text-gray-900">
                          {new Date(asset.warranty_expiry).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Make</p>
                      <p className="font-medium text-gray-900">{asset.make}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Model</p>
                      <p className="font-medium text-gray-900">{asset.model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Year</p>
                      <p className="font-medium text-gray-900">{asset.year}</p>
                    </div>
                    {asset.mileage && (
                      <div>
                        <p className="text-sm text-gray-600">Mileage</p>
                        <p className="font-medium text-gray-900">{asset.mileage.toLocaleString()} miles</p>
                      </div>
                    )}
                    {asset.vin && (
                      <div className="col-span-2">
                        <p className="text-sm text-gray-600">VIN</p>
                        <p className="font-medium text-gray-900">{asset.vin}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Documents */}
            {type === 'appliance' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Documents</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <p className="font-medium text-gray-900">Warranty Document</p>
                        <p className="text-sm text-gray-500">
                          {asset.warranty_document_key ? 'Uploaded' : 'Not uploaded'}
                        </p>
                      </div>
                    </div>
                    {asset.warranty_document_key ? (
                      <button
                        onClick={() => handleDownloadDocument(asset.warranty_document_key, 'warranty')}
                        className="px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      >
                        Download
                      </button>
                    ) : (
                      <label className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer transition-colors">
                        Upload
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload('warranty', file);
                          }}
                          disabled={uploadingDoc}
                        />
                      </label>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <div>
                        <p className="font-medium text-gray-900">User Manual</p>
                        <p className="text-sm text-gray-500">
                          {asset.manual_document_key ? 'Uploaded' : 'Not uploaded'}
                        </p>
                      </div>
                    </div>
                    {asset.manual_document_key ? (
                      <button
                        onClick={() => handleDownloadDocument(asset.manual_document_key, 'manual')}
                        className="px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      >
                        Download
                      </button>
                    ) : (
                      <label className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer transition-colors">
                        Upload
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload('manual', file);
                          }}
                          disabled={uploadingDoc}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Maintenance History */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Maintenance History</h2>
              {tasks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No maintenance tasks yet</p>
              ) : (
                <div className="space-y-3">
                  {tasks.map(task => (
                    <div key={task.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Task #{task.maintenance_task_id}</p>
                          <p className="text-sm text-gray-600">
                            Due: {new Date(task.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          task.completed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {task.completed ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-left">
                  Schedule Maintenance
                </button>
                <button className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-left">
                  View Service Providers
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 mb-3">💡 Maintenance Tip</h3>
              <p className="text-sm text-gray-700">
                Regular maintenance can extend the life of your {type === 'appliance' ? 'appliance' : 'vehicle'} by 30-50% and prevent costly repairs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}