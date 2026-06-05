// @ts-nocheck

import  { useState, useEffect } from 'react';
import { locationsAPI, pathsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit3, X, Save } from 'lucide-react';

function Admin() {
  const [pois, setPois] = useState([]);
  const [paths, setPaths] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'department', latitude: '', longitude: '', description: '' });

  // eslint-disable-next-line react-hooks/immutability
  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [poisRes, pathsRes] = await Promise.all([locationsAPI.getAll(), pathsAPI.getAllEdges()]);
      setPois(poisRes.data);
      setPaths(pathsRes.data);
    // eslint-disable-next-line no-unused-vars
    } catch (err) { toast.error('Failed to load data'); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/locations/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, category: form.category, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), description: form.description, is_active: true }),
      });
      if (res.ok) { toast.success('POI added!'); setShowAdd(false); setForm({ name: '', category: 'department', latitude: '', longitude: '', description: '' }); fetchData(); }
    // eslint-disable-next-line no-unused-vars
    } catch (err) { toast.error('Failed to add POI'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this POI?')) return;
    try { await fetch(`http://localhost:8000/api/locations/${id}/`, { method: 'DELETE' }); toast.success('POI deleted'); fetchData(); }
    // eslint-disable-next-line no-unused-vars
    catch (err) { toast.error('Delete failed'); }
  };

  const handleEdit = (poi) => {
    setEditing(poi.id);
    setForm({ name: poi.name, category: poi.category, latitude: poi.latitude.toString(), longitude: poi.longitude.toString(), description: poi.description || '' });
  };

  const handleSave = async (id) => {
    try {
      await fetch(`http://localhost:8000/api/locations/${id}/`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, category: form.category, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), description: form.description }),
      });
      toast.success('POI updated'); setEditing(null); fetchData();
    // eslint-disable-next-line no-unused-vars
    } catch (err) { toast.error('Update failed'); }
  };

  const getCategoryColor = (cat) => {
    const c = { gate: '#f59e0b', hostel: '#db2777', mosque: '#7c3aed', department: '#0891b2', library: '#2563eb', admin: '#6366f1', sports: '#16a34a', cafeteria: '#ea580c', parking: '#64748b', auditorium: '#7c3aed', landmark: '#f59e0b' };
    return c[cat] || '#475569';
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div><h1 className="admin-title">Admin Dashboard</h1><p className="admin-subtitle">Manage POIs and walking paths</p></div>
          <div className="admin-stats">
            <div className="admin-stat admin-stat-pois"><div className="admin-stat-num admin-stat-num-green">{pois.length}</div><div className="admin-stat-label">POIs</div></div>
            <div className="admin-stat admin-stat-paths"><div className="admin-stat-num admin-stat-num-blue">{paths.length}</div><div className="admin-stat-label">Paths</div></div>
          </div>
        </div>

        <button onClick={() => { setShowAdd(true); setEditing(null); setForm({ name: '', category: 'department', latitude: '', longitude: '', description: '' }); }} className="admin-btn-add"><Plus size={16} /> Add POI</button>

        {(showAdd || editing) && (
          <div className="admin-form">
            <form onSubmit={editing ? (e) => { e.preventDefault(); handleSave(editing); } : handleAdd}>
              <div className="admin-form-grid">
                <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="admin-form-input" />
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="admin-form-select">
                  <option value="gate">Gate</option><option value="department">Department</option><option value="hostel">Hostel</option><option value="mosque">Mosque</option><option value="library">Library</option><option value="auditorium">Auditorium</option><option value="sports">Sports</option><option value="cafeteria">Cafeteria</option><option value="admin">Admin</option><option value="parking">Parking</option><option value="landmark">Landmark</option>
                </select>
                <input placeholder="Latitude" value={form.latitude} onChange={e => setForm({...form, latitude: e.target.value})} required type="number" step="any" className="admin-form-input" />
                <input placeholder="Longitude" value={form.longitude} onChange={e => setForm({...form, longitude: e.target.value})} required type="number" step="any" className="admin-form-input" />
              </div>
              <input placeholder="Description (optional)" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="admin-form-input" style={{ marginBottom: 16 }} />
              <div className="admin-form-actions">
                <button type="submit" className="admin-btn-save"><Save size={14} /> {editing ? 'Update' : 'Add'} POI</button>
                <button type="button" onClick={() => { setShowAdd(false); setEditing(null); }} className="admin-btn-cancel"><X size={14} /> Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-table">
          <div className="admin-table-header"><span>ID</span><span>Name</span><span>Type</span><span>Lat</span><span>Lng</span><span>Actions</span></div>
          {pois.map((poi) => (
            <div key={poi.id} className="admin-table-row">
              <span className="admin-table-id">{poi.id}</span>
              <span className="admin-table-name">{poi.name}</span>
              <span className="admin-table-type" style={{ background: getCategoryColor(poi.category) + '20', color: getCategoryColor(poi.category) }}>{poi.category}</span>
              <span className="admin-table-coords">{poi.latitude?.toFixed(5)}</span>
              <span className="admin-table-coords">{poi.longitude?.toFixed(5)}</span>
              <div className="admin-table-actions">
                <button onClick={() => handleEdit(poi)} className="admin-btn-edit"><Edit3 size={12} /> Edit</button>
                <button onClick={() => handleDelete(poi.id)} className="admin-btn-delete"><Trash2 size={12} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;