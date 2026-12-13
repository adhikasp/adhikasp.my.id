(() => {
  const panel = document.querySelector('#kodepos');
  const digits = panel.querySelector('#digits');
  const toggle = panel.querySelector('button');
  const status = panel.querySelector('[role=status]');
  const map = L.map('postal-map', {preferCanvas:true, scrollWheelZoom:false, zoomSnap:0.25});
  const indonesia = [[-11,95],[6,141]];
  map.fitBounds(indonesia);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19,
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const regions = L.layerGroup().addTo(map);
  let pending;
  async function load() {
    pending?.abort();
    const request = pending = new AbortController();
    const level = digits.value;
    status.textContent = 'Loading…';
    regions.clearLayers();
    try {
      const response = await fetch('/kodepos/' + level + '.json', {signal:request.signal});
      if (!response.ok) throw Error(response.status);
      const rows = await response.json();
      if (request.signal.aborted) return;
      for (const [prefix,count,color,points] of rows) {
        const shape = Array.isArray(points[0])
          ? L.polygon(points,{color,weight:2,fillOpacity:0.4})
          : L.circleMarker(points,{color,radius:8,fillOpacity:0.7});
        shape.bindPopup(() => '<b>' + prefix + '</b><br>' + count.toLocaleString('en') +
          (count === 1 ? ' village' : ' villages')).addTo(regions);
      }
      status.textContent = '';
    } catch (error) {
      if (!request.signal.aborted) status.textContent = 'Map unavailable. Reload to retry.';
    }
  }
  const url = new URL(location.href);
  const initial = url.searchParams.get('zoom_level');
  digits.value = /^[1-5]$/.test(initial) ? initial : '1';
  function showLevel() {
    const label = digits.value + (digits.value === '1' ? ' digit' : ' digits');
    panel.querySelector('output').value = label;
    digits.setAttribute('aria-valuetext', label);
  }
  showLevel();
  let timer;
  digits.oninput = () => {
    showLevel();
    clearTimeout(timer);
    timer = setTimeout(load, 120);
    const next = new URL(location.href);
    next.searchParams.set('zoom_level',digits.value);
    history.replaceState(history.state,'',next);
  };
  toggle.onclick = () => {
    const overview = map.getZoom() === map.getBoundsZoom(L.latLngBounds(indonesia));
    const expanded = panel.classList.toggle('expanded');
    toggle.textContent = expanded ? 'Exit full screen' : 'Full screen';
    map.scrollWheelZoom[expanded ? 'enable' : 'disable']();
    map.invalidateSize();
    if (overview) map.fitBounds(indonesia, {animate:false});
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('expanded')) toggle.click();
  });
  new ResizeObserver(() => map.invalidateSize()).observe(map.getContainer());
  load();
})();
