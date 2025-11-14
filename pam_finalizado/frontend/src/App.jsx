import React, { useEffect, useRef, useState } from 'react';

// Note: interactive Google Maps JavaScript API still requires a browser key to render the map.
// You may provide it in frontend/.env as VITE_GOOGLE_MAPS_API_KEY (but that makes the key visible in bundle).
// This project keeps geocode and directions behind a backend proxy.
const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || null;

function loadGoogleMaps(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) return resolve(window.google.maps);
    const script = document.createElement('script');
    // If apiKey is null, load without key (will likely fail). Prefer setting the VITE key or allow map-less mode.
    const keyParam = apiKey ? `?key=${apiKey}&libraries=places` : '?libraries=places';
    script.src = `https://maps.googleapis.com/maps/api/js${keyParam}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.maps) resolve(window.google.maps);
      else reject(new Error('Google Maps failed to load'));
    };
    script.onerror = (e) => reject(new Error('Google Maps script error'));
    document.head.appendChild(script);
  });
}

export default function App() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const directionsRenderer = useRef(null);
  const directionsService = useRef(null);

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Iniciando...');
  const [currentPos, setCurrentPos] = useState(null);

  useEffect(() => {
    let mounted = true;

    loadGoogleMaps(API_KEY).then(gmaps => {
      if (!mounted) return;
      const center = { lat: -23.55052, lng: -46.633308 };
      mapInstance.current = new gmaps.Map(mapRef.current, { center, zoom: 12, mapTypeControl: false });
      markerRef.current = new gmaps.Marker({ position: center, map: mapInstance.current, title: 'Local padrão' });
      directionsService.current = new gmaps.DirectionsService();
      directionsRenderer.current = new gmaps.DirectionsRenderer({ map: mapInstance.current });
      setStatus('Mapa carregado');
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
          const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setCurrentPos(p);
          mapInstance.current.setCenter(p);
          mapInstance.current.setZoom(13);
          if (markerRef.current) markerRef.current.setMap(null);
          markerRef.current = new gmaps.Marker({ position: p, map: mapInstance.current, title: 'Você' });
        }, err => {
          console.log('geolocation error', err);
        }, { enableHighAccuracy: true, maximumAge: 10000 });
      }
    }).catch(err => {
      console.error(err);
      setStatus('Erro ao carregar Google Maps: ' + err.message);
    });

    return () => { mounted = false; };
  }, []);

  // use backend proxy for geocoding
  const geocode = async (address) => {
    const resp = await fetch(`http://localhost:3001/api/geocode?address=${encodeURIComponent(address)}`);
    const data = await resp.json();
    if (data.status !== 'OK' || !data.results || data.results.length === 0) throw new Error('Local não encontrado');
    return data.results[0].geometry.location;
  };

  const handleSearch = async () => {
    if (!query) return;
    setStatus('Buscando...');
    try {
      const loc = await geocode(query);
      const p = { lat: loc.lat, lng: loc.lng };
      mapInstance.current.setCenter(p);
      mapInstance.current.setZoom(14);
      if (markerRef.current) markerRef.current.setMap(null);
      markerRef.current = new window.google.maps.Marker({ position: p, map: mapInstance.current, title: query });
      setStatus('Localizado: ' + query);
    } catch (err) {
      setStatus(err.message);
    }
  };

  const handleRoute = async () => {
    if (!query) { setStatus('Digite um destino primeiro'); return; }
    if (!currentPos) { setStatus('Localização atual não disponível'); return; }
    setStatus('Calculando rota...');
    try {
      const origin = `${currentPos.lat},${currentPos.lng}`;
      const destLoc = await geocode(query);
      const destination = `${destLoc.lat},${destLoc.lng}`;
      const resp = await fetch(`http://localhost:3001/api/directions?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`);
      const data = await resp.json();
      if (data.status !== 'OK') { setStatus('Erro ao calcular rota: ' + data.status); return; }
      // The directions API returns a JSON compatible with DirectionsRenderer.setDirections
      directionsRenderer.current.setDirections(data);
      setStatus('Rota exibida');
    } catch (err) {
      setStatus('Erro: ' + err.message);
    }
  };

  const handleMarkerCurrent = () => {
    if (!currentPos) { setStatus('Localização atual não disponível'); return; }
    mapInstance.current.setCenter(currentPos);
    mapInstance.current.setZoom(14);
    if (markerRef.current) markerRef.current.setMap(null);
    markerRef.current = new window.google.maps.Marker({ position: currentPos, map: mapInstance.current, title: 'Você' });
  };

  return (
    <div style={{height:'100%', display:'flex', flexDirection:'column'}}>
      <div className="header">
        <div className="search">
          <input type="text" placeholder="Ex: São Paulo" value={query} onChange={e => setQuery(e.target.value)} />
          <div className="controls">
            <button onClick={handleSearch}>Buscar</button>
            <button onClick={handleMarkerCurrent}>Ir para minha localização</button>
            <button onClick={handleRoute}>Rota</button>
          </div>
        </div>
      </div>
      <div id="map" ref={mapRef}></div>
      <div className="footer">{status}</div>
    </div>
  );
}
