import clsx from 'clsx';

const TaskCard = ({ task, isDragging }) => {
  const priorityColors = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    critical: 'badge-critical',
  };

  const completedSubtasks = task.subtasks?.filter((st) => st.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <div
      className={clsx(
        'card p-2 sm:p-3 mb-2 cursor-pointer hover:shadow-md transition-shadow',
        isDragging && 'shadow-lg ring-2 ring-primary-500'
      )}
    >
      <h4 className="font-medium text-sm sm:text-base text-gray-900 mb-2 line-clamp-2">{task.title}</h4>

      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.labels.slice(0, 2).map((label, index) => (
            <span
              key={index}
              className="inline-block px-1.5 sm:px-2 py-0.5 bg-gray-200 text-gray-700 text-xs rounded"
            >
              {label}
            </span>
          ))}
          {task.labels.length > 2 && (
            <span className="text-xs text-gray-500">+{task.labels.length - 2}</span>
          )}
        </div>
      )}

      {totalSubtasks > 0 && (
        <div className="mb-2 flex items-center text-xs text-gray-600">
          <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          {completedSubtasks}/{totalSubtasks}
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <span className={`badge ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>

        {task.assignee && (
          <div
            className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden"
            title={task.assignee.name}
          >
            {task.assignee.avatarUrl ? (
              <img
                src={task.assignee.avatarUrl}
                alt={task.assignee.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs font-medium text-gray-600">
                {task.assignee.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
