function App() {
  return (
    <div className="h-screen w-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="h-8 flex items-center px-3 select-none" data-tauri-drag-region>
        <span className="text-sm font-medium">pinNote</span>
      </div>
      <div className="flex-1 p-4">
        <p>Editor placeholder</p>
      </div>
    </div>
  );
}

export default App;
