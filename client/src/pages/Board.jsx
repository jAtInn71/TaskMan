import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { projectAPI, taskAPI } from '../services/api';
import socketService from '../services/socket';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import TaskModal from '../components/TaskModal';
import CreateTaskModal from '../components/CreateTaskModal';
import TaskCard from '../components/TaskCard';

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: 'bg-gray-100' },
  { id: 'inprogress', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'review', title: 'Review', color: 'bg-yellow-100' },
  { id: 'done', title: 'Done', color: 'bg-green-100' },
];

const Board = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    assignee: '',
    priority: '',
  });

  useEffect(() => {
    if (projectId) {
      console.log('Loading project:', projectId);
      loadProjectAndTasks();
    }
  }, [projectId]);

  // Setup WebSocket listeners
  useEffect(() => {
    if (!projectId) return;

    socketService.joinProject(projectId);

    const handleTaskCreated = (task) => {
      setTasks((prev) => [...prev, task]);
      toast.success('New task created');
    };

    const handleTaskUpdated = (task) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? task : t))
      );
    };

    const handleTaskMoved = (task) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? task : t))
      );
    };

    const handleTaskDeleted = ({ id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
      if (selectedTask?._id === id) {
        setSelectedTask(null);
      }
      toast.success('Task deleted');
    };

    socketService.on('task:created', handleTaskCreated);
    socketService.on('task:updated', handleTaskUpdated);
    socketService.on('task:moved', handleTaskMoved);
    socketService.on('task:deleted', handleTaskDeleted);

    return () => {
      socketService.off('task:created', handleTaskCreated);
      socketService.off('task:updated', handleTaskUpdated);
      socketService.off('task:moved', handleTaskMoved);
      socketService.off('task:deleted', handleTaskDeleted);
      socketService.leaveProject(projectId);
    };
  }, [projectId, selectedTask]);

  const loadProjectAndTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching tasks for project:', projectId);
      
      // Load tasks first (works even without project details)
      const tasksRes = await taskAPI.getTasks(projectId, { limit: 500 });
      console.log('Tasks loaded:', tasksRes.data.data.length);
      setTasks(tasksRes.data.data);

      // Try to load project details (may fail with 403)
      try {
        const projectRes = await projectAPI.getProject(projectId);
        console.log('Project loaded:', projectRes.data.data);
        setProject(projectRes.data.data);
      } catch (projectError) {
        console.log('Could not load project details:', projectError.response?.status);
        // Set minimal project data
        setProject({
          _id: projectId,
          name: 'Project Board',
          key: 'PROJ',
          description: ''
        });
      }
    } catch (error) {
      console.error('Error loading board:', error);
      setError(error.response?.data?.message || 'Failed to load board');
      toast.error('Failed to load board');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside the list
    if (!destination) return;

    // Dropped in same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const taskId = draggableId;
    const newStatus = destination.droppableId;

    // Optimistic update
    const tasksCopy = [...tasks];
    const taskIndex = tasks.findIndex((t) => t._id === taskId);
    const task = tasks[taskIndex];
    const oldStatus = task.status;

    // Update task status
    task.status = newStatus;
    setTasks([...tasks]);

    // Calculate new order
    const tasksInColumn = tasks.filter((t) => t.status === newStatus && t._id !== taskId);
    const newOrder = destination.index;

    try {
      await taskAPI.updateTask(taskId, {
        status: newStatus,
        order: newOrder,
      });
    } catch (error) {
      // Rollback on error
      task.status = oldStatus;
      setTasks(tasksCopy);
      toast.error('Failed to update task');
      console.error(error);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
    );
    setSelectedTask(updatedTask);
  };

  const handleTaskCreated = (newTask) => {
    setTasks([...tasks, newTask]);
    setShowCreateModal(false);
    toast.success('Task created successfully');
  };

  const getFilteredTasks = (status) => {
    let filtered = tasks.filter((task) => task.status === status);

    if (filters.search) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          task.description?.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.assignee) {
      filtered = filtered.filter((task) => task.assignee?._id === filters.assignee);
    }

    if (filters.priority) {
      filtered = filtered.filter((task) => task.priority === filters.priority);
    }

    return filtered.sort((a, b) => a.order - b.order);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading board...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load board</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button onClick={loadProjectAndTasks} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Project not found</h3>
            <p className="text-gray-600">The project you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 w-full sm:w-auto">
              <div className="flex items-center flex-wrap gap-2 sm:space-x-3">
                <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs sm:text-sm font-semibold rounded">
                  {project.key}
                </span>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{project.name}</h1>
              </div>
              {project.description && (
                <p className="mt-2 text-sm sm:text-base text-gray-600">{project.description}</p>
              )}
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary w-full sm:w-auto whitespace-nowrap"
            >
              + New Task
            </button>
          </div>

          {/* Filters */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <input
              type="text"
              placeholder="Search tasks..."
              className="input w-full sm:max-w-xs"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
            <select
              className="input w-full sm:max-w-xs"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Board */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {COLUMNS.map((column) => {
              const columnTasks = getFilteredTasks(column.id);

              return (
                <div key={column.id} className="flex flex-col">
                  <div className={`${column.color} rounded-t-lg px-3 sm:px-4 py-2 sm:py-3`}>
                    <h3 className="font-semibold text-sm sm:text-base text-gray-900 flex items-center justify-between">
                      <span>{column.title}</span>
                      <span className="text-xs sm:text-sm font-normal text-gray-600">
                        {columnTasks.length}
                      </span>
                    </h3>
                  </div>

                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 bg-gray-100 rounded-b-lg p-2 min-h-[150px] sm:min-h-[200px] ${
                          snapshot.isDraggingOver ? 'bg-primary-50' : ''
                        }`}
                      >
                        {columnTasks.map((task, index) => (
                          <Draggable key={task._id} draggableId={task._id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => handleTaskClick(task)}
                              >
                                <TaskCard task={task} isDragging={snapshot.isDragging} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </div>

      {/* Modals */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdated}
        />
      )}

      {showCreateModal && (
        <CreateTaskModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onCreated={handleTaskCreated}
        />
      )}
    </div>
  );
};

export default Board;
