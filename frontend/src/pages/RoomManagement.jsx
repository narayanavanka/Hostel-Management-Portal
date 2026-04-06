import React, { useState, useEffect } from 'react';
import { getRooms, createRoom, allocateRoom, deleteRoom, removeStudentFromRoom } from '../services/api';
import { Building, Users, Plus, Trash2, UserPlus, UserMinus } from 'lucide-react';

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [newRoom, setNewRoom] = useState({ roomNumber: '', capacity: 2 });
  const [allocation, setAllocation] = useState({ roomId: '', studentId: '' }); // studentId is the Student's Name

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const { data } = await getRooms();
      setRooms(data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      await createRoom(newRoom);
      setNewRoom({ roomNumber: '', capacity: 2 });
      fetchRooms();
    } catch (error) {
      alert('Failed to create room. It might already exist!');
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    try {
      await allocateRoom(allocation);
      setAllocation({ roomId: '', studentId: '' });
      fetchRooms(); // Refresh to show new occupant
      alert('Student assigned successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to allocate room.');
    }
  };

  const handleDeleteRoom = async (id) => {
    if (window.confirm("Are you sure you want to delete this room? This will unassign any students currently in it.")) {
      try {
        await deleteRoom(id);
        setRooms(rooms.filter(r => r._id !== id));
      } catch (error) {
        alert('Failed to delete room.');
      }
    }
  };

  const handleRemoveStudent = async (roomId, occupantString) => {
    if (window.confirm(`Are you sure you want to remove ${occupantString} from this room?`)) {
      try {
        await removeStudentFromRoom(roomId, { occupant: occupantString });
        fetchRooms(); // Refresh the list to show them gone!
      } catch (error) {
        console.error('Error removing student:', error);
        alert('Failed to remove student from the room.');
      }
    }
  };

  return (
    <div className="p-6">

      {/* TOP CONTROLS: Add Room & Allocate Student */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

        {/* Create Room Form */}
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Plus className="text-blue-600" size={20} /> Add New Room
          </h3>
          <form onSubmit={handleCreateRoom} className="flex flex-col sm:flex-row gap-3">
            <input type="text" placeholder="Room No. (e.g. 101)" required
              className="flex-1 p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              value={newRoom.roomNumber} onChange={e => setNewRoom({ ...newRoom, roomNumber: e.target.value })} />
            <input type="number" min="1" max="6" placeholder="Capacity" required
              className="w-24 p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              value={newRoom.capacity} onChange={e => setNewRoom({ ...newRoom, capacity: e.target.value })} />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors">
              Add
            </button>
          </form>
        </div>

        {/* Allocate Student Form */}
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <UserPlus className="text-green-600" size={20} /> Assign Student to Room
          </h3>
          <form onSubmit={handleAllocate} className="flex flex-col sm:flex-row gap-3">
            <select required className="flex-1 p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-500 bg-white"
              value={allocation.roomId} onChange={e => setAllocation({ ...allocation, roomId: e.target.value })}>
              <option value="">Select Room</option>
              {rooms.map(room => (
                <option key={room._id} value={room._id}>Room {room.roomNumber} ({room.occupants.length}/{room.capacity})</option>
              ))}
            </select>
            <input type="text" placeholder="Enter Student Roll No." required
              className="flex-1 p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-green-500 font-mono"
              value={allocation.studentId} onChange={e => setAllocation({ ...allocation, studentId: e.target.value })} />
            <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors">
              Assign
            </button>
          </form>
        </div>
      </div>

      {/* ROOMS GRID DIRECTORY */}
      <h3 className="text-xl font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2">Hostel Directory</h3>

      {rooms.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No rooms created yet. Use the form above to add your first room!</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div key={room._id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group">

              {/* Delete Room Button (Shows on hover) */}
              <button onClick={() => handleDeleteRoom(room._id)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                <Trash2 size={18} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-lg"><Building size={24} /></div>
                <div>
                  <h4 className="text-xl font-extrabold text-gray-800">Room {room.roomNumber}</h4>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${room.occupants.length >= room.capacity ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {room.occupants.length} / {room.capacity} Full
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-50">
                <h5 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2"><Users size={14} /> Current Occupants:</h5>
                {room.occupants.length > 0 ? (
                  <ul className="space-y-2">
                    {room.occupants.map((student, index) => (
                      <li key={index} className="flex justify-between items-center text-sm text-gray-800 bg-gray-50 px-3 py-2 rounded-md border border-gray-100">
                        <span className="font-medium">{student}</span>

                        <button
                          onClick={() => handleRemoveStudent(room._id, student)}
                          className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                          title="Remove from room"
                        >
                          <UserMinus size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400 italic bg-gray-50 p-3 rounded-md border border-dashed border-gray-200 text-center">Room is currently empty</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomManagement;