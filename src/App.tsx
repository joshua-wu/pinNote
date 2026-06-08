import { Titlebar } from "./components/Titlebar";
import { Editor } from "./components/Editor";

function App() {
  return (
    <div className="h-screen w-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Titlebar />
      <Editor />
    </div>
  );
}

export default App;
