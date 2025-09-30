import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    
    // Form states
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');

    // Fetch tasks
    const fetchTasks = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/tasks`);
            setTasks(response.data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Add/Update task
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const taskData = {
            title,
            description,
            priority,
            dueDate: dueDate || null
        };

        try {
            if (editingTask) {
                await axios.put(`${import.meta.env.VITE_API_URL}/tasks/${editingTask._id}`, taskData);
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/tasks`, taskData);
            }
            
            resetForm();
            fetchTasks();
        } catch (error) {
            console.error('Error saving task:', error);
        }
    };

    // Delete task
    const deleteTask = async (taskId) => {
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/tasks/${taskId}`);
            fetchTasks();
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    // Toggle task completion
    const toggleTask = async (task) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/tasks/${task._id}`, {
                ...task,
                completed: !task.completed
            });
            fetchTasks();
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    // Edit task
    const editTask = (task) => {
        setEditingTask(task);
        setTitle(task.title);
        setDescription(task.description);
        setPriority(task.priority);
        setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
        setShowAddForm(true);
    };

    // Reset form
    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
        setEditingTask(null);
        setShowAddForm(false);
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                                Student Task Manager
                            </h1>
                            <p className="text-gray-600">Welcome back, {user?.name}!</p>
                        </div>
                        <button
                            onClick={logout}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Add Task Button */}
                <div className="mb-8">
                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition duration-200 flex items-center"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add New Task
                    </button>
                </div>

                {/* Add/Edit Task Form */}
                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                        <h2 className="text-lg font-semibold mb-4">
                            {editingTask ? 'Edit Task' : 'Add New Task'}
                        </h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Task Title
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter task title"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Priority
                                    </label>
                                    <select
                                        value={priority}
                                        onChange={(e) => setPriority(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter task description (optional)"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Due Date (Optional)
                                </label>
                                <input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-200"
                                >
                                    {editingTask ? 'Update Task' : 'Add Task'}
                                </button>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition duration-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Tasks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tasks.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p className="text-gray-500 text-lg">No tasks yet. Create your first task!</p>
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <div
                                key={task._id}
                                className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${
                                    task.completed ? 'border-green-400' : 'border-blue-400'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className={`font-semibold text-lg ${
                                        task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                                    }`}>
                                        {task.title}
                                    </h3>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </span>
                                </div>
                                
                                {task.description && (
                                    <p className={`text-gray-600 mb-3 ${task.completed ? 'line-through' : ''}`}>
                                        {task.description}
                                    </p>
                                )}
                                
                                {task.dueDate && (
                                    <p className="text-sm text-gray-500 mb-4">
                                        Due: {new Date(task.dueDate).toLocaleDateString()}
                                    </p>
                                )}
                                
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => toggleTask(task)}
                                        className={`px-3 py-1 rounded text-sm font-medium transition duration-200 ${
                                            task.completed
                                                ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
                                                : 'bg-green-100 hover:bg-green-200 text-green-800'
                                        }`}
                                    >
                                        {task.completed ? 'Mark Pending' : 'Mark Complete'}
                                    </button>
                                    <button
                                        onClick={() => editTask(task)}
                                        className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded text-sm font-medium transition duration-200"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => deleteTask(task._id)}
                                        className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 rounded text-sm font-medium transition duration-200"
                                    >
                                        Delete
                                    </button>
                                </div>
                                
                                <div className="mt-3 text-xs text-gray-400">
                                    Created: {new Date(task.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
