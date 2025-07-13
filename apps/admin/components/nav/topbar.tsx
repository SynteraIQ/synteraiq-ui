export const TopBar = () => {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b">
      <div>
        <span className="text-sm text-gray-600">Account:</span>{" "}
        <strong className="text-gray-900">GMR</strong> /{" "}
        <span className="text-sm text-gray-600">Org:</span>{" "}
        <strong className="text-gray-900">Airports</strong>
      </div>
      <div className="text-sm text-gray-600">Welcome, Admin</div>
    </header>
  );
};