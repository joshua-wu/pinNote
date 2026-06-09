import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { useAppStore } from "../stores/appStore";
import "../styles/editor.css";

const lowlight = createLowlight(common);

interface EditorProps {
  onEditorReady?: (editor: any) => void;
}

export function Editor({ onEditorReady }: EditorProps) {
  const setContent = useAppStore((s) => s.setContent);
  const fontSize = useAppStore((s) => s.fontSize);
  const lineSpacing = useAppStore((s) => s.lineSpacing);
  const isInternalUpdate = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing...",
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({
        autolink: true,
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: null,
        },
      }),
      Image,
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: "",
    onUpdate: ({ editor }) => {
      isInternalUpdate.current = true;
      setContent(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "outline-none min-h-full",
      },
      handleClick: (_view, _pos, event) => {
        if (event.metaKey || event.ctrlKey) {
          const link = (event.target as HTMLElement).closest("a");
          if (link) {
            const href = link.getAttribute("href");
            if (href) {
              window.open(href, "_blank");
              return true;
            }
          }
        }
        return false;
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
        if (editor.getHTML() === state.content) return;
        editor.commands.setContent(state.content);
      }
    });
    return unsub;
  }, [editor]);

  return (
    <div className="flex-1 overflow-y-auto">
      <EditorContent
        editor={editor}
        className="h-full"
        style={{
          fontSize: `${fontSize}px`,
          lineHeight: `${lineSpacing}`,
        }}
      />
    </div>
  );
}
