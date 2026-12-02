import { useState } from 'react';
import { Check, ExternalLink, MapPin, Pencil } from 'lucide-react';
import { getCampusDestinations, saveCampusDestination } from '../services/campusDestinationService.js';
import { getCampusScenes, saveCampusScenes } from '../services/campusSceneService.js';

export default function CampusLocationAdmin({ onToast }) {
  const [destinations, setDestinations] = useState(() => getCampusDestinations());
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [scenes, setScenes] = useState(() => getCampusScenes());

  function edit(destination) {
    setEditing(destination.id);
    const scene = scenes.find(item => item.id === destination.id);
    setForm({ ...destination, ...scene, connectedSceneIds: scene?.connectedSceneIds || [] });
  }

  function save() {
    const locationVerified = Boolean(form.locationVerified);
    const latitude = form.latitude === '' || form.latitude == null ? null : Number(form.latitude);
    const longitude = form.longitude === '' || form.longitude == null ? null : Number(form.longitude);
    if (locationVerified && (!Number.isFinite(latitude) || !Number.isFinite(longitude))) {
      onToast('Verified destinations require both coordinates');
      return;
    }
    saveCampusDestination({
      ...form,
      latitude,
      longitude,
      floor: form.floor === '' || form.floor == null ? null : Number(form.floor),
      locationVerified,
      panoramaAvailable: Boolean(form.tourUrl || form.scene),
    });
    const nextScenes = scenes.map(scene => scene.id === form.id
      ? {
          ...scene,
          name: form.name,
          building: form.building,
          floor: form.floor,
          officialTourUrl: form.tourUrl,
          panoramaReference: form.scene,
          gpsLatitude: latitude,
          gpsLongitude: longitude,
          navigationNodeId: form.navigationNodeId,
          entryPoint: form.entryPoint || null,
          exitPoints: form.exitPoints ? form.exitPoints.split(',').map(value => value.trim()).filter(Boolean) : [],
          connectedSceneIds: form.connectedSceneIds || [],
          verified: locationVerified,
        }
      : scene
    );
    saveCampusScenes(nextScenes);
    setScenes(nextScenes);
    setDestinations(getCampusDestinations());
    setEditing(null);
    setForm({});
    onToast('Destination saved');
  }

  return (
    <div>
      <div className="mb-3">
        <h2 className="font-semibold text-slate-800">Campus Tour Destinations</h2>
        <p className="text-xs text-slate-500 mt-1">Official scenes are linked to the public tour. Coordinates remain unpublished until verified.</p>
      </div>
      <div className="grid gap-2">
        {destinations.map(destination => (
          <div key={destination.id} className="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${destination.locationVerified ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
              <MapPin size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{destination.name}</p>
              <p className="text-xs text-slate-500 truncate">
                {destination.building}{destination.floor != null ? ` · Floor ${destination.floor}` : ''}
                {' · '}{destination.locationVerified ? 'Verified' : 'Pending verification'}
                {destination.panoramaAvailable ? ' · 360°' : ''}
              </p>
            </div>
            {destination.tourUrl && (
              <a href={destination.tourUrl} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-blue-600" title="Open tour scene">
                <ExternalLink size={14} />
              </a>
            )}
            <button onClick={() => edit(destination)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">
              <Pencil size={14} />
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-5 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-slate-900 mb-4">Edit {form.name}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs text-slate-500">Name<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.name || ''} onChange={e => setForm(v => ({ ...v, name:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Building<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.building || ''} onChange={e => setForm(v => ({ ...v, building:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Verified floor<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" type="number" value={form.floor ?? ''} onChange={e => setForm(v => ({ ...v, floor:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Navigation node<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.navigationNodeId || ''} onChange={e => setForm(v => ({ ...v, navigationNodeId:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Latitude<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" type="number" step="any" value={form.latitude ?? ''} onChange={e => setForm(v => ({ ...v, latitude:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Longitude<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" type="number" step="any" value={form.longitude ?? ''} onChange={e => setForm(v => ({ ...v, longitude:e.target.value }))} /></label>
              <label className="text-xs text-slate-500 sm:col-span-2">Official tour URL<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.tourUrl || ''} onChange={e => setForm(v => ({ ...v, tourUrl:e.target.value }))} /></label>
              <label className="text-xs text-slate-500 sm:col-span-2">Tour scene identifier<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.scene || ''} onChange={e => setForm(v => ({ ...v, scene:e.target.value }))} /></label>
              <label className="text-xs text-slate-500 sm:col-span-2">Approved floor plan URL<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.floorPlanUrl || ''} onChange={e => setForm(v => ({ ...v, floorPlanUrl:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Entry point<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.entryPoint || ''} onChange={e => setForm(v => ({ ...v, entryPoint:e.target.value }))} /></label>
              <label className="text-xs text-slate-500">Exit points (comma-separated)<input className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" value={form.exitPoints?.join?.(',') || form.exitPoints || ''} onChange={e => setForm(v => ({ ...v, exitPoints:e.target.value }))} /></label>
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 text-xs text-slate-500">Verified connected scenes</legend>
                <div className="max-h-32 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-slate-200 p-3">
                  {scenes.map(scene => (
                    <label key={scene.id} className="flex items-center gap-2 text-xs text-slate-700">
                      <input type="checkbox"
                        checked={(form.connectedSceneIds || []).includes(scene.id)}
                        onChange={e => setForm(v => ({
                          ...v,
                          connectedSceneIds: e.target.checked
                            ? [...(v.connectedSceneIds || []), scene.id]
                            : (v.connectedSceneIds || []).filter(id => id !== scene.id)
                        }))} />
                      {scene.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="sm:col-span-2 flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={Boolean(form.locationVerified)} onChange={e => setForm(v => ({ ...v, locationVerified:e.target.checked }))} />
                Publish only after coordinate verification
              </label>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setEditing(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600">Cancel</button>
              <button onClick={save} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium flex items-center justify-center gap-2"><Check size={14} /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
