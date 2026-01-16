import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../lib/api';
import MobileLayout from '../components/MobileLayout';
import { Calendar, AlertCircle, CheckCircle, Clock, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    overdue: 0,
    upcoming: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const tasksRes = await client.entities.user_task_schedules.query({
        query: {},
        limit: 10,
        sort: '-due_date'
      });
      
      const tasksList = tasksRes.data.items;
      setTasks(tasksList);

      const now = new Date();
      const stats = {
        total: tasksList.length,
        overdue: tasksList.filter((t: any) => 
          t.status === 'pending' && new Date(t.due_date) < now
        ).length,
        upcoming: tasksList.filter((t: any) => 
          t.status === 'pending' && new Date(t.due_date) >= now
        ).length,
        completed: tasksList.filter((t: any) => t.status === 'completed').length
      };
      setStats(stats);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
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

  return (
    <MobileLayout>
      <div className="space-y-5">
        {/* Mobile-Optimized Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Your maintenance overview</p>
        </div>

        {/* Mobile-Optimized Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-red-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.overdue}</div>
            <div className="text-xs text-gray-600 mt-0.5">Overdue</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.upcoming}</div>
            <div className="text-xs text-gray-600 mt-0.5">Upcoming</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.completed}</div>
            <div className="text-xs text-gray-600 mt-0.5">Completed</div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-4 w-4 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-xs text-gray-600 mt-0.5">Total Tasks</div>
          </div>
        </div>

        {/* Recent Tasks - Mobile Optimized */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900">Recent Tasks</h2>
            <Link to="/calendar" className="text-sm text-emerald-600 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {tasks.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No tasks scheduled yet</p>
              </div>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      task.status === 'completed'
                        ? 'bg-green-100'
                        : new Date(task.due_date) < new Date()
                        ? 'bg-red-100'
                        : 'bg-blue-100'
                    }`}>
                      {task.status === 'completed' ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : new Date(task.due_date) < new Date() ? (
                        <AlertCircle className="h-5 w-5 text-red-600" />
                      ) : (
                        <Clock className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                        {task.task_name || 'Maintenance Task'}
                      </h3>
                      <p className="text-xs text-gray-600">
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </p>
                      <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : new Date(task.due_date) < new Date()
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {task.status === 'completed'
                          ? 'Completed'
                          : new Date(task.due_date) < new Date()
                          ? 'Overdue'
                          : 'Upcoming'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions - Mobile Optimized */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Quick Actions</h2>
          <div className="space-y-2">
            <Link
              to="/assets"
              className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-200 shadow-sm active:scale-98 transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <span className="text-xl">🏠</span>
                </div>
                <span className="font-semibold text-gray-900 text-sm">Manage Assets</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/calendar"
              className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-200 shadow-sm active:scale-98 transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <span className="font-semibold text-gray-900 text-sm">View Calendar</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/tasks"
              className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-200 shadow-sm active:scale-98 transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-xl">📋</span>
                </div>
                <span className="font-semibold text-gray-900 text-sm">Browse Task Library</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}