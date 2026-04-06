import React, { useState, useEffect } from 'react';
import { getStudents, deleteStudent } from '../services/api';
import { Users, Mail, UserX, ShieldAlert } from 'lucide-react';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await getStudents();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`WARNING: Are you sure you want to permanently delete ${name}?\n\nThis will instantly remove their account, pull them out of their assigned room, and delete all of their complaints. This cannot be undone.`)) {
      try {
        await deleteStudent(id);
        setStudents(students.filter(s => s._id !== id));
        alert(`${name} has been completely removed from the database.`);
      } catch (error) {
        alert('Failed to delete student.');
      }
    }
  };

  if (isLoading) return <div className="text-center p-12 text-gray-500 font-semibold">Loading student records...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="text-blue-600" /> Registered Students
        </h2>
        <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
          {students.length} Total Students
        </span>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="p-5 font-bold">Student Name</th>
              <th className="p-5 font-bold">Roll Number</th>
              <th className="p-5 font-bold">Email Address</th>
              <th className="p-5 font-bold">Registration Date</th>
              <th className="p-5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.length === 0 ? (
              <tr><td colSpan="5" className="p-12 text-center text-gray-500">No students are currently registered.</td></tr> 
            ) : (
              students.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-5 font-bold text-gray-800">{student.name}</td>
                  
                  <td className="p-5 font-mono text-sm text-blue-600 font-semibold">
                    {student.studentId || 'N/A'}
                  </td>
                  
                  <td className="p-5 text-gray-600 flex items-center gap-2"><Mail size={16} className="text-gray-400"/> {student.email}</td>
                  <td className="p-5 text-sm text-gray-500">{new Date(student.createdAt).toLocaleDateString()}</td>
                  <td className="p-5 text-right">
                    <button onClick={() => handleDelete(student._id, student.name)}
                      className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white font-semibold rounded-lg transition-colors flex items-center gap-2 ml-auto text-sm border border-red-100">
                      <UserX size={16} /> Remove User
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentManagement;