import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TaskDetail } from './TaskDetail';
import { Task } from '../types';

export const TaskDetailWrapper = ({ tasks, onUpdateTask }: { tasks: Task[], onUpdateTask: (t: Task) => void }) => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const task = tasks.find(t => t.id === taskId);

  if (!task) {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Tarefa não encontrada</h2>
            <button 
                onClick={() => navigate('/')}
                className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700"
            >
                Voltar ao Início
            </button>
        </div>
    );
  }

  return (
    <TaskDetail 
      task={task} 
      allTasks={tasks} 
      onBack={() => navigate('/')} 
      onUpdateStatus={onUpdateTask} 
    />
  );
};
