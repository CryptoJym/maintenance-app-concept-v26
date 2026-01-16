import { useEffect, useState } from 'react';
import MobileLayout from '../components/MobileLayout';
import { client } from '../lib/api';
import { Calendar as CalendarIcon, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Calendar() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const tasksRes = await client.entities.user_task_schedules.query({
        query: {},
        limit: 100,
        sort: '-due_date'
      });
      setTasks(tasksRes.data.items);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const groupTasksByDate = (tasks: any[]) => {
    const groups: Record<string, any[]> = {};
    tasks.forEach(task => {
      const date = new Date(task.due_date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(task);
    });
    return groups;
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

  const groupedTasks = groupTasksByDate(filteredTasks);

  return (
    <MobileLayout>
      <div className="space-y-5">
        {/* Mobile-Optimized Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-sm text-gray-600 mt-1">Your maintenance schedule</p>
        </div>

        {/* Mobile-Optimized Filter Buttons */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          <Button
            onClick={() => setFilter('all')}
            variant={filter === 'all' ? 'default' : 'outline'}
            className={`flex-shrink-0 h-10 px-4 text-sm font-semibold ${
              filter === 'all' ? 'bg-emerald-600 hover:bg-emerald-700' : ''
            }`}
          >
            All ({tasks.length})
          </Button>
          <Button
            onClick={() => setFilter('pending')}
            variant={filter === 'pending' ? 'default' : 'outline'}
            className={`flex-shrink-0 h-10 px-4 text-sm font-semibold ${
              filter === 'pending' ? 'bg-emerald-600 hover:bg-emerald-700' : ''
            }`}
          >
            Pending ({tasks.filter(t => t.status === 'pending').length})
          </Button>
          <Button
            onClick={() => setFilter('completed')}
            variant={filter === 'completed' ? 'default' : 'outline'}
            className={`flex-shrink-0 h-10 px-4 text-sm font-semibold ${
              filter === 'completed' ? 'bg-emerald-600 hover:bg-emerald-700' : ''
            }`}
          >
            Completed ({tasks.filter(t => t.status === 'completed').length})
          </Button>
        </div>

        {/* Tasks Grouped by Date - Mobile Optimized */}
        <div className="space-y-6">
          {Object.keys(groupedTasks).length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
              <CalendarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-500">No tasks scheduled</p>
            </div>
          ) : (
            Object.entries(groupedTasks).map(([date, dateTasks]) => (
              <div key={date}>
                <div className="flex items-center gap-2 mb-3">
                  <CalendarIcon className="h-4 w-4 text-emerald-600" />
                  <h2 className="text-sm font-bold text-gray-900">{date}</h2>
                  <span className="text-xs text-gray-500">({dateTasks.length})</span>
                </div>
                <div className="space-y-3">
                  {dateTasks.map((task) => {
                    const isOverdue = task.status === 'pending' && new Date(task.due_date) < new Date();
                    return (
                      <div
                        key={task.id}
                        className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            task.status === 'completed'
                              ? 'bg-green-100'
                              : isOverdue
                              ? 'bg-red-100'
                              : 'bg-blue-100'
                          }`}>
                            {task.status === 'completed' ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : isOverdue ? (
                              <AlertCircle className="h-5 w-5 text-red-600" />
                            ) : (
                              <Clock className="h-5 w-5 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                              {task.task_name || 'Maintenance Task'}
                            </h3>
                            {task.notes && (
                              <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                {task.notes}
                              </p>
                            )}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                task.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : isOverdue
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {task.status === 'completed'
                                  ? 'Completed'
                                  : isOverdue
                                  ? 'Overdue'
                                  : 'Upcoming'}
                              </span>
                              {task.priority && (
                                <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                  {task.priority}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </MobileLayout>
  );
}