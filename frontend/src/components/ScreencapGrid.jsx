function ScreencapGrid({ screencaps }) {
  if (!screencaps || screencaps.length === 0) {
    return null;
  }

  return (
    <div className="screencaps-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
      {screencaps.map((cap, idx) => (
        <div key={idx} className="screencap-item">
          <img 
            src={cap.url || cap} 
            alt={cap.name || `Screencap ${idx + 1}`}
            className="w-full h-auto rounded-lg object-cover"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default ScreencapGrid;

