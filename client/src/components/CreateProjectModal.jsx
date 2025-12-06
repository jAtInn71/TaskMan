import { useState } from 'react';
import { projectAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const CreateProjectModal = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    key: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Auto-generate key from name
    if (name === 'name') {
      const key = value
        .toUpperCase()
        .replace(/[^A-Z]/g, '')
        .substring(0, 10);
      setFormData((prev) => ({ ...prev, key }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await projectAPI.createProject(formData);
      onCreated(response.data.data);
      toast.success('Project created successfully');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create project';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="card max-w-md w-full p-4 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-4">Create New Project</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Name *
            </label>
            <input
              type="text"
              name="name"
              required
              className="input"
              placeholder="E-Commerce Platform"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Key *
            </label>
            <input
              type="text"
              name="key"
              required
              className="input"
              placeholder="ECOM"
              maxLength={10}
              value={formData.key}
              onChange={handleChange}
            />
            <p className="mt-1 text-xs text-gray-500">
              2-10 uppercase letters (auto-generated from name)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              className="input"
              rows="3"
              placeholder="Brief description of the project..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary w-full sm:w-auto"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary w-full sm:w-auto"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
