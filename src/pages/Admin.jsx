import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, DoorOpen, GitBranch, Upload, Trash2, Edit3, Plus, Check, LogOut } from 'lucide-react';
import { buildings, rooms } from '../data/campusData.js';
import { nodes } from '../data/graphData.js';
import { logout } from '../services/authService.js';
import CampusLocationAdmin from '../components/CampusLocationAdmin.jsx';
import { MapPin } from 'lucide-react';

const TABS = [
  { id: 'buildings', label: 'Buildings', icon: Building2 },
  { id: 'rooms', label: 'Rooms', icon: DoorOpen },
  { id: 'nodes', label: 'Nav Nodes', icon: GitBranch },
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'tour', label: 'Tour Destinations', icon: MapPin },
];

function Toast({ msg }) {
  return msg ? (
    <div className="fixed top-4 right-4 z-50 bg-green-600 text-white text-sm px-4 py-2 rounded-xl shadow-lg flex items-center gap-2">
      <Check size={14} /> {msg}
    </div>
  ) : null;
}

export default function Admin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('buildings');
  const [toast, setToast] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function handleSave() {
    showToast('Saved to local storage (demo mode)');
    setShowForm(false);
    setForm({});
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toast msg={toast} />

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/map')} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={18} className="text-gray-600" />
        </button>
        <div>
          <h1 className="font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-xs text-gray-500">AccessPath – Sri Eshwar College</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-1">
            <p className="text-xs text-amber-700 font-medium">Demo Mode</p>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 mb-4 overflow-x-auto">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${tab === t.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Buildings tab */}
        {tab === 'buildings' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800">Campus Buildings</h2>
              <button onClick={() => { setShowForm(true); setForm({ type: 'building' }); }} className="flex items-center gap-1.5 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors">
                <Plus size={14} /> Add Building
              </button>
            </div>
            <div className="grid gap-2">
              {buildings.map(b => (
                <div key={b.id} className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Building2 size={16} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                    <p className="text-xs text-gray-500">{b.category} · {b.floors ? `${b.floors} floors` : 'Ground level'}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => showToast('Edit mode – demo only')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                      <Edit3 size={14} />
                    </button>
                    <button onClick={() => showToast('Delete – demo only')} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rooms tab */}
        {tab === 'rooms' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800">Rooms & Facilities</h2>
              <button onClick={() => { setShowForm(true); setForm({ type: 'room' }); }} className="flex items-center gap-1.5 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors">
                <Plus size={14} /> Add Room
              </button>
            </div>
            <div className="grid gap-2">
              {rooms.map(r => {
                const bld = buildings.find(b => b.id === r.buildingId);
                return (
                  <div key={r.id} className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
                    <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                      <DoorOpen size={16} className="text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">{r.name}</p>
                      <p className="text-xs text-gray-500">{bld?.name} · {r.floor === 0 ? 'Ground Floor' : `Floor ${r.floor}`} · {r.roomNo}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => showToast('Edit mode – demo only')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => showToast('Delete – demo only')} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Nav Nodes tab */}
        {tab === 'nodes' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800">Navigation Nodes</h2>
              <button onClick={() => showToast('Add node – demo only')} className="flex items-center gap-1.5 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-xl hover:bg-blue-700 transition-colors">
                <Plus size={14} /> Add Node
              </button>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="grid grid-cols-4 gap-2 px-4 py-2 bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-500">
                <span>Node ID</span><span>Name</span><span>Type</span><span>Floor</span>
              </div>
              {Object.values(nodes).slice(0, 20).map(n => (
                <div key={n.id} className="grid grid-cols-4 gap-2 px-4 py-2 border-b border-gray-50 text-xs text-gray-700">
                  <span className="font-mono truncate">{n.id}</span>
                  <span className="truncate">{n.name}</span>
                  <span>{n.type}</span>
                  <span>{n.floor ?? '–'}</span>
                </div>
              ))}
              <div className="px-4 py-3 text-xs text-gray-500 text-center">
                Navigation graph managed in <code className="bg-gray-100 px-1 rounded">src/data/graphData.js</code>
              </div>
            </div>
          </div>
        )}

        {tab === 'tour' && (
          <CampusLocationAdmin onToast={showToast} />
        )}

        {/* Upload tab */}
        {tab === 'upload' && (
          <div className="grid gap-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2"><Upload size={16} className="text-blue-600" /> Upload Floor Plan</h3>
              <p className="text-xs text-gray-500 mb-3">Upload architectural PDF or image for a building floor plan.</p>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-300 transition-colors cursor-pointer" onClick={() => showToast('Upload feature – demo only')}>
                <Upload size={24} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Click to upload PDF or image</p>
                <p className="text-xs text-gray-400 mt-1">PDF, PNG, JPG up to 50MB</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2"><Upload size={16} className="text-purple-600" /> Upload Campus Video</h3>
              <p className="text-xs text-gray-500 mb-3">Upload walkthrough videos for route preview.</p>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-purple-300 transition-colors cursor-pointer" onClick={() => showToast('Upload feature – demo only')}>
                <Upload size={24} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">Click to upload video</p>
                <p className="text-xs text-gray-400 mt-1">MP4, MOV up to 500MB</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-sm text-amber-800 font-medium mb-1">Demo Mode Notice</p>
              <p className="text-xs text-amber-700">File uploads are simulated in this prototype. Connect the Node.js + Express backend with MySQL to enable persistent storage.</p>
            </div>
          </div>
        )}

        {/* Add form modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5">
              <h3 className="font-bold text-gray-900 mb-4">Add {form.type === 'building' ? 'Building' : 'Room'}</h3>
              <div className="flex flex-col gap-3">
                <input className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-400" placeholder="Name" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                <input className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-400" placeholder="Category" value={form.category || ''} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                {form.type === 'room' && (
                  <>
                    <input className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-400" placeholder="Room Number" value={form.roomNo || ''} onChange={e => setForm(f => ({ ...f, roomNo: e.target.value }))} />
                    <input className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-400" placeholder="Floor (0 = Ground)" type="number" value={form.floor || ''} onChange={e => setForm(f => ({ ...f, floor: e.target.value }))} />
                  </>
                )}
                <textarea className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-400 resize-none" placeholder="Description" rows={2} value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setShowForm(false); setForm({}); }} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                <button onClick={handleSave} className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
