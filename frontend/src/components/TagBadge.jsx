function TagBadge({ tag, onClick, removable = false }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-sm ${
        removable
          ? 'bg-red-600 text-white cursor-pointer hover:bg-red-700'
          : 'bg-gray-700 text-gray-300'
      }`}
      onClick={onClick}
    >
      {tag.name || tag}
      {removable && <span className="ml-2">×</span>}
    </span>
  );
}

export default TagBadge;

