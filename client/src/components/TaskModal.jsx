import { useState, useEffect, useRef } from 'react';
import { taskAPI, userAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const TaskModal = ({ task: initialTask, onClose, onUpdate }) => {
  const [task, setTask] = useState(initialTask);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: initialTask.title,
    description: initialTask.description || '',
    assignee: initialTask.assignee?._id || '',
    priority: initialTask.priority,
    status: initialTask.status,
    labels: initialTask.labels?.join(', ') || '',
    dueDate: initialTask.dueDate ? new Date(initialTask.dueDate).toISOString().split('T')[0] : '',
    estimatedHours: initialTask.estimatedHours || '',
    actualHours: initialTask.actualHours || '',
    sharedWith: initialTask.sharedWith?.map(u => u._id) || [],
  });
  const [comment, setComment] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadTaskDetails();
    loadUsers();
  }, []);

  const loadTaskDetails = async () => {
    try {
      const response = await taskAPI.getTask(initialTask._id);
      setTask(response.data.data);
    } catch (error) {
      console.error('Failed to load task details:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data.data);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    setLoading(true);

    const updateData = {
      title: formData.title,
      description: formData.description,
      assignee: formData.assignee || null,
      priority: formData.priority,
      status: formData.status,
      labels: formData.labels ? formData.labels.split(',').map((l) => l.trim()) : [],
      dueDate: formData.dueDate || null,
      estimatedHours: formData.estimatedHours ? parseInt(formData.estimatedHours) : null,
      actualHours: formData.actualHours ? parseInt(formData.actualHours) : null,
      sharedWith: formData.sharedWith,
    };

    try {
      const response = await taskAPI.updateTask(task._id, updateData);
      setTask(response.data.data);
      onUpdate(response.data.data);
      setEditing(false);
      toast.success('Task updated successfully');
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      const response = await taskAPI.addComment(task._id, { text: comment });
      setTask({
        ...task,
        comments: [...(task.comments || []), response.data.data],
      });
      setComment('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await taskAPI.uploadAttachment(task._id, formData);
      setTask(response.data.data);
      onUpdate(response.data.data);
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskAPI.deleteTask(task._id);
      toast.success('Task deleted');
      onClose();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const priorityColors = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    critical: 'badge-critical',
  };

  const statusOptions = [
    { value: 'todo', label: 'To Do' },
    { value: 'inprogress', label: 'In Progress' },
    { value: 'review', label: 'Review' },
    { value: 'done', label: 'Done' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="card max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-start">
          {editing ? (
            <input
              type="text"
              name="title"
              className="input text-base sm:text-lg lg:text-xl font-bold flex-1 mr-2 sm:mr-4"
              value={formData.title}
              onChange={handleChange}
            />
          ) : (
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold flex-1">{task.title}</h2>
          )}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
              {editing ? (
                <textarea
                  name="description"
                  className="input"
                  rows="6"
                  value={formData.description}
                  onChange={handleChange}
                />
              ) : (
                <p className="text-gray-700 whitespace-pre-wrap">
                  {task.description || 'No description'}
                </p>
              )}
            </div>

            {/* Subtasks */}
            {task.subtasks && task.subtasks.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Subtasks</h3>
                <div className="space-y-2">
                  {task.subtasks.map((subtask, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={subtask.completed}
                        disabled={!editing}
                        className="rounded"
                      />
                      <span className={subtask.completed ? 'line-through text-gray-500' : ''}>
                        {subtask.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attachments */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-700">Attachments</h3>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingFile}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  {uploadingFile ? 'Uploading...' : '+ Add'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
              {task.attachments && task.attachments.length > 0 ? (
                <div className="space-y-2">
                  {task.attachments.map((attachment, index) => (
                    <a
                      key={index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 p-2 bg-gray-50 rounded hover:bg-gray-100"
                    >
                      <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span className="text-sm text-gray-700">{attachment.filename}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No attachments</p>
              )}
            </div>

            {/* Comments */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Comments</h3>
              
              <form onSubmit={handleAddComment} className="mb-4">
                <textarea
                  className="input"
                  rows="3"
                  placeholder="Add a comment..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary mt-2"
                  disabled={!comment.trim()}
                >
                  Add Comment
                </button>
              </form>

              <div className="space-y-4">
                {task.comments && task.comments.length > 0 ? (
                  task.comments.map((comment) => (
                    <div key={comment._id} className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                          {comment.author.avatarUrl ? (
                            <img src={comment.author.avatarUrl} alt={comment.author.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-medium text-gray-600">
                              {comment.author.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-700">{comment.text}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No comments yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {editing ? (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <select name="status" className="input" value={formData.status} onChange={handleChange}>
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Assignee</label>
                  <select name="assignee" className="input" value={formData.assignee} onChange={handleChange}>
                    <option value="">Unassigned</option>
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>{user.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Priority</label>
                  <select name="priority" className="input" value={formData.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Labels</label>
                  <input
                    type="text"
                    name="labels"
                    className="input"
                    value={formData.labels}
                    onChange={handleChange}
                    placeholder="bug, feature, enhancement"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    className="input"
                    value={formData.dueDate}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    name="estimatedHours"
                    className="input"
                    value={formData.estimatedHours}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Actual Hours</label>
                  <input
                    type="number"
                    name="actualHours"
                    className="input"
                    value={formData.actualHours}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Share With</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-300 rounded p-2">
                    {users.map((user) => (
                      <label key={user._id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.sharedWith.includes(user._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                sharedWith: [...formData.sharedWith, user._id]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                sharedWith: formData.sharedWith.filter(id => id !== user._id)
                              });
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{user.name} ({user.role})</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Status</span>
                  <span className="text-sm text-gray-900 capitalize">{task.status.replace('inprogress', 'In Progress')}</span>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Assignee</span>
                  {task.assignee ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                        {task.assignee.avatarUrl ? (
                          <img src={task.assignee.avatarUrl} alt={task.assignee.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs font-medium text-gray-600">
                            {task.assignee.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-900">{task.assignee.name}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">Unassigned</span>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Priority</span>
                  <span className={`badge ${priorityColors[task.priority]}`}>{task.priority}</span>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Labels</span>
                  {task.labels && task.labels.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {task.labels.map((label, index) => (
                        <span key={index} className="badge bg-gray-200 text-gray-700">{label}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">No labels</span>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Due Date</span>
                  {task.dueDate ? (
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className={`text-sm ${
                        new Date(task.dueDate) < new Date() && task.status !== 'done'
                          ? 'text-red-600 font-semibold'
                          : 'text-gray-900'
                      }`}>
                        {new Date(task.dueDate).toLocaleDateString()}
                        {new Date(task.dueDate) < new Date() && task.status !== 'done' && ' (Overdue)'}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">No deadline</span>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Estimated / Actual Hours</span>
                  <span className="text-sm text-gray-900">
                    {task.estimatedHours || 0}h / {task.actualHours || 0}h
                  </span>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Shared With</span>
                  {task.sharedWith && task.sharedWith.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {task.sharedWith.map((user) => (
                        <span key={user._id} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                          {user.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">Not shared</span>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-gray-700 mb-1">Reporter</span>
                  {task.reporter && (
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                        {task.reporter.avatarUrl ? (
                          <img src={task.reporter.avatarUrl} alt={task.reporter.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs font-medium text-gray-600">
                            {task.reporter.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-900">{task.reporter.name}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Actions */}
            <div className="pt-4 space-y-2">
              {editing ? (
                <>
                  <button onClick={handleSave} disabled={loading} className="btn btn-primary w-full">
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button onClick={() => setEditing(false)} className="btn btn-secondary w-full">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setEditing(true)} className="btn btn-primary w-full">
                    Edit Task
                  </button>
                  <button onClick={handleDelete} className="btn btn-danger w-full">
                    Delete Task
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
