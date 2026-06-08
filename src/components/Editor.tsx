import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { Markdown } from "tiptap-markdown";
import { common, createLowlight } from "lowlight";
import { useAppStore } from "../stores/appStore";
import "../styles/editor.css";

const lowlight = createLowlight(common);

interface EditorProps {
  onEditorReady?: (editor: any) => void;
}

export function Editor({ onEditorReady }: EditorProps) {
  const setContent = useAppStore((s) => s.setContent);
  const isInternalUpdate = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing...",
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({
        autolink: true,
        openOnClick: false,
      }),
      Image,
      CodeBlockLowlight.configure({ lowlight }),
      Markdown,
    ],
    content: "",
    onUpdate: ({ editor }) => {
      isInternalUpdate.current = true;
      const markdown = editor.storage.markdown.getMarkdown();
      setContent(markdown);
    },
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert max-w-none outline-none min-h-full p-4",
      },
    },
  });

  useEffect(() => {
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);

  useEffect(() => {
    if (!editor) return;
    const unsub = useAppStore.subscribe((state, prev) => {
      if (state.content !== prev.content) {
        if (isInternalUpdate.current) {
          isInternalUpdate.current = false;
          return;
        }
        editor.commands.setContent(state.content);
      }
    });
    return unsub;
  }, [editor]);

  return (
    <div className="flex-1 overflow-y-auto">
      <EditorContent editor={editor} className="h-full" />
    </div>
  );
}
